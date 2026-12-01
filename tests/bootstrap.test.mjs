import test from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, copyFileSync, mkdtempSync, writeFileSync, readFileSync, symlinkSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { detectProjectFacts } from '../src/project-facts.ts';
import { bashLaunchCommand, findOpencode, npmShimTarget, opencodeVersionSignal, powerShellLaunchCommand } from '../src/bootstrap.ts';

const win32 = process.platform === 'win32';

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'bootstrap-'));
  t.after(() => rmSync(dir, {recursive:true, force:true}));
  return dir;
}
test('faits sourcés sur cibles vides, inconnues, React et Spring', t => {
  const dir = fixture(t);
  const facts = () => detectProjectFacts(dir);
  assert.equal(facts().projectType, 'new');
  writeFileSync(join(dir,'legacy.bin'),'');
  assert.equal(facts().projectType,'unknown');
  writeFileSync(join(dir,'package.json'),JSON.stringify({dependencies:{react:'^18',vite:'5'},scripts:{preinstall:'exit 99'}}));
  assert.deepEqual(facts().technologies.find(x=>x.id==='react'),{id:'react',source:'package.json',declaredVersion:'^18'});
  assert.ok(facts().technologies.some(x=>x.id==='vite'));
  mkdirSync(join(dir,'src/main/java'),{recursive:true});
  writeFileSync(join(dir,'pom.xml'),'<project><parent><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-parent</artifactId></parent></project>');
  assert.ok(['java','maven','spring-boot'].every(id=>facts().technologies.some(x=>x.id===id)));
  writeFileSync(join(dir,'package.json'),'{');
  assert.ok(facts().warnings.length);
  // Entrée marqueur non régulière : lien symbolique sous POSIX ; sous Windows,
  // un lien symbolique de fichier exige un privilège — un répertoire déclenche
  // le même refus fondé sur le type (project-facts : marker.isFile()).
  if (process.platform === 'win32') mkdirSync(join(dir,'build.gradle'));
  else symlinkSync('/dev/null',join(dir,'build.gradle'));
  assert.throws(facts);
});
test('bootstrap explicite, répétable et contexte personnel conservé au retrait', t => {
  const dir=fixture(t);
  const run=(op,input)=>spawnSync(process.execPath,['src/cli.ts',op,'--target',dir],{input,encoding:'utf8'});
  assert.match(run('bootstrap').stdout,/ai-kit init/);
  assert.equal(run('init','oui\n').status,0);
  mkdirSync(join(dir,'docs'));
  const path=join(dir,'docs/ai-project-context.md');
  writeFileSync(path,'Correction humaine');
  const first=run('bootstrap');
  assert.equal(first.status,0);
  assert.match(first.stdout,/project-bootstrap/);
  assert.equal(run('bootstrap').stdout,first.stdout);
  assert.equal(run('uninstall','oui\n').status,0);
  assert.equal(readFileSync(path,'utf8'),'Correction humaine');
});
test('Gradle Kotlin, Angular, TypeScript et valeurs privées', t => {
  const dir = fixture(t);
  writeFileSync(join(dir,'build.gradle.kts'), 'plugins { id("org.springframework.boot") version "3.4.0" }');
  writeFileSync(join(dir,'package.json'),JSON.stringify({dependencies:{'@angular/core':'^18','react':'git+https://private.example'}}));
  writeFileSync(join(dir,'tsconfig.json'),'{}');
  writeFileSync(join(dir,'pom.xml'),'not xml');
  const facts=detectProjectFacts(dir);
  assert.ok(['gradle','spring-boot','angular','typescript'].every(id=>facts.technologies.some(x=>x.id===id)));
  assert.equal(facts.technologies.find(x=>x.id==='react').declaredVersion,undefined);
  assert.ok(!facts.technologies.some(x=>x.id==='maven'));
  assert.ok(facts.warnings.includes('pom.xml sans déclaration de projet reconnue.'));
  assert.equal(facts.technologies.find(x=>x.id==='spring-boot').declaredVersion,'3.4.0');
});
test('préserve un skill personnel homonyme et refuse un Core divergent', t => {
  const dir = fixture(t);
  const run = (op,input) => spawnSync(process.execPath,['src/cli.ts',op,'--target',dir],{input,encoding:'utf8'});
  assert.equal(run('init','oui\n').status,0);
  const personal = join(dir,'.agents/skills/project-bootstrap');
  mkdirSync(personal,{recursive:true});
  writeFileSync(join(personal,'SKILL.md'),'personnel');
  assert.equal(run('bootstrap').status,1);
  assert.equal(readFileSync(join(personal,'SKILL.md'),'utf8'),'personnel');
  writeFileSync(join(dir,'AGENTS.md'),'instructions personnelles');
  assert.match(run('bootstrap').stdout,/divergent/);
});
test('bootstrap en lecture seule sur installation historique du lot 01', t => {
  const dir = fixture(t);
  mkdirSync(join(dir,'.ai-starter-kit'));
  for (const [source,dest] of [['AGENTS.md','AGENTS.md'],['manifest.json','.ai-starter-kit/manifest.json']]) {
    writeFileSync(join(dir,dest),readFileSync(join('tests/fixtures/lot01',source)),{mode:0o600});
  }
  const result = spawnSync(process.execPath,['src/cli.ts','bootstrap','--target',dir],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr + result.stdout);
  assert.deepEqual(readFileSync(join(dir,'.ai-starter-kit/manifest.json')),readFileSync('tests/fixtures/lot01/manifest.json'));
});

// Sous POSIX, la détection d'OpenCode répond d'abord au sondage --version,
// puis le lancement natif et la commande manuelle imprimée par le kit
// transmettent les mêmes arguments, le même environnement et les mêmes
// signaux.
test('lancement natif et commande manuelle transmettent les mêmes arguments et environnement',
  {skip: process.platform === 'win32' && 'lanceur natif et commande manuelle POSIX'}, t => {
  const root = fixture(t);
  const dir = join(root, "projet d'essai $(false)");
  mkdirSync(dir);
  const env = {...process.env, PATH: root, OPENCODE_CONFIG_CONTENT: ''};
  const cli = (...args) => spawnSync(process.execPath, ['src/cli.ts', ...args, '--target', dir],
    {env, input:'oui\n', encoding:'utf8'});
  assert.equal(cli('init').status, 0);
  writeFileSync(join(dir,'package.json'), '{"dependencies":{"vite":"5"}}');
  writeFileSync(join(dir,'vite.config.ts'), '');
  const script = "import {runBootstrap} from './src/bootstrap.ts'; process.exitCode=runBootstrap(process.argv[1], true)";
  const direct = (overrides = {}) => spawnSync(process.execPath,['--input-type=module','-e',script,dir],
    {env:{...env,...overrides}, encoding:'utf8'});
  assert.equal(direct().status, 127);
  const binary = join(root,'opencode');
  const echo = "console.log(JSON.stringify([process.argv.slice(2),process.cwd(),process.env.PATH,process.env.OPENCODE_CONFIG_CONTENT]));process.exit(42)";
  writeFileSync(binary, '#!' + process.execPath +
    "\nif (process.argv[2] === '--version') { console.log('opencode v2.4.2'); process.exit(0); }\n" + echo, {mode:0o700});
  assert.equal(direct({OPENCODE_CONFIG_CONTENT:'personal'}).status, 1);
  const result = direct();
  assert.equal(result.status, 42, result.stderr);
  const recorded = JSON.parse(result.stdout.trim().split('\n').at(-1));
  const [args,cwd,path,config] = recorded;
  assert.equal(cwd,dir);
  assert.equal(path,root);
  assert.equal(args.length,3);
  assert.deepEqual(args.slice(0,2),['--standalone','--prompt']);
  assert.match(args[2],/vite[^\n]*package.json[^\n]*vite.config.ts/);
  assert.match(args[2],/Si l’appel échoue,.*sans proposer de contexte ni écrire.*ai-kit bootstrap depuis le projet.*commande affichée/);
  assert.equal(args[2].match(/^- vite /gm)?.length,1);
  assert.ok(readFileSync(join(JSON.parse(config).skills[0],'project-bootstrap/SKILL.md'),'utf8').includes('name: project-bootstrap'));
  const preparation = cli('bootstrap').stdout;
  const manual = spawnSync('/bin/sh',['-c',preparation.slice(preparation.indexOf('cd '))],{env, encoding:'utf8'});
  assert.equal(manual.status,42,manual.stderr);
  assert.deepEqual(JSON.parse(manual.stdout),recorded);
  writeFileSync(binary, "#!/bin/sh\n[ \"$1\" = --version ] && { echo 'opencode v2.4.2'; exit 0; }\nkill -TERM \"$$\"\n");
  assert.equal(direct().status,143);
  chmodSync(binary,0o600);
  const refused = direct();
  assert.equal(refused.status,127);
  assert.match(refused.stderr,/Ouverture impossible/);
});

// ——— W3.4 : résolution d'OpenCode et commandes de lancement ———

test('findOpencode : absent du PATH, exécutable autonome, binaire local au projet', t => {
  const bin = fixture(t);
  const project = fixture(t);
  const env = {...process.env, PATH: bin};
  const exe = win32 ? 'opencode.exe' : 'opencode';

  // Absent du PATH.
  assert.equal(findOpencode(env), null);

  // Exécutable autonome dans un répertoire du PATH avec espaces.
  const spaced = join(bin, 'outils perso');
  mkdirSync(spaced);
  const standalone = join(spaced, exe);
  if (win32) {
    // Sous Windows, un faux exécutable autonome n'est pas réalisable sans
    // compilateur : la résolution du nom seul est couverte par le shim, la
    // transmission par le test POSIX de lancement natif.
    writeFileSync(standalone, 'not an executable');
    assert.equal(findOpencode(env), null);
  } else {
    writeFileSync(standalone, '#!' + process.execPath +
      "\nif (process.argv[2] === '--version') { console.log('opencode v2.4.2'); process.exit(0); }", {mode: 0o700});
    const found = findOpencode(env);
    assert.equal(found.command, standalone);
    assert.equal(found.version, '2.4.2');
  }

  // Binaire au nom d'opencode dans le projet hôte : jamais considéré.
  writeFileSync(join(project, exe), 'pirate');
  const both = {...env, PATH: project + (win32 ? ';' : ':') + bin};
  const resolved = findOpencode(both);
  assert.notEqual(resolved?.command, join(project, exe));
  assert.equal(findOpencode({...env, PATH: project}), null);
});

if (win32) test('shim npm : cible résolue pour un shim reconnu, refus pour un shim inconnu', t => {
  const bin = fixture(t);
  const shim = join(bin, 'opencode.cmd');

  // Shim inconnu (délégation non reconnue) : ignoré.
  writeFileSync(shim, '@ECHO off\r\nnode "%dp0%\\index.js" %*\r\n');
  assert.equal(npmShimTarget(shim), null);

  // Shim reconnu : cible .exe unique résolue, même avec retours chariot.
  writeFileSync(shim, '@ECHO off\r\n"%dp0%\\cible.exe" %*\r\n');
  assert.equal(npmShimTarget(shim), join(bin, 'cible.exe'));
  writeFileSync(shim, '"%dp0%\\opencode.exe" %*\r\n');
  assert.equal(npmShimTarget(shim), join(bin, 'opencode.exe'));

  // Fichier illisible ou vide : aucune résolution.
  writeFileSync(shim, '');
  assert.equal(npmShimTarget(shim), null);
});

test('opencodeVersionSignal : signal distinct entre disponibilité et compatibilité', t => {
  assert.equal(opencodeVersionSignal('2.4.2', '2.4.2'), null);
  assert.equal(opencodeVersionSignal('2.4.2', null), null);
  assert.match(opencodeVersionSignal('2.4.1', '2.4.2'), /2\.4\.1.*2\.4\.2/);
  assert.match(opencodeVersionSignal(null, '2.4.2'), /indéterminée.*2\.4\.2/);
});

test('commande manuelle bash : cd conditionnel, guillemements et chemins spéciaux', t => {
  const config = 'CONFIG';
  const prompt = "prompt avec 'apostrophe'";
  assert.equal(bashLaunchCommand(process.cwd(), config, prompt),
    "OPENCODE_CONFIG_CONTENT='CONFIG' opencode --standalone --prompt 'prompt avec '\\''apostrophe'\\'''");
  assert.match(bashLaunchCommand('C:\\cible', config, prompt), /^cd 'C:\\cible' && /);
});

test('commande manuelle PowerShell : exécutable résolu, cd conditionnel et restauration du contexte', t => {
  const command = powerShellLaunchCommand('C:\\outils\\opencode.exe', process.cwd(), 'CONF', 'prompt');
  assert.doesNotMatch(command, /Set-Location/);
  assert.match(command, /& 'C:\\outils\\opencode\.exe' --standalone --prompt 'prompt'/);
  assert.match(command, /finally.*Remove-Item Env:OPENCODE_CONFIG_CONTENT/);
  assert.match(command, /\$env:OPENCODE_CONFIG_CONTENT = \$previous/);
  const elsewhere = powerShellLaunchCommand('opencode.exe', 'C:\\autre cible', "C'quoi", 'x');
  assert.match(elsewhere, /Set-Location -LiteralPath 'C:\\autre cible'/);
  assert.match(elsewhere, /'C''quoi'/);
});

test('commande manuelle imprimée : variantes selon la plateforme et signal de version', t => {
  const dir = fixture(t);
  const init = spawnSync(process.execPath, ['src/cli.ts', 'init', '--target', dir],
    {input: 'oui\n', encoding: 'utf8', timeout: 15000});
  assert.equal(init.status, 0, init.stderr + init.stdout);
  const bootstrap = spawnSync(process.execPath, ['src/cli.ts', 'bootstrap', '--target', dir],
    {env: {...process.env, PATH: join(tmpdir(), 'bootstrap-inexistant-w34')}, encoding: 'utf8', timeout: 15000});
  assert.equal(bootstrap.status, 0, bootstrap.stderr + bootstrap.stdout);
  if (win32) {
    assert.match(bootstrap.stdout, /Variante PowerShell/);
    assert.match(bootstrap.stdout, /Variante Git Bash/);
    assert.match(bootstrap.stdout, /OPENCODE_CONFIG_CONTENT/);
    assert.match(bootstrap.stdout, /finally/);
  } else {
    assert.doesNotMatch(bootstrap.stdout, /PowerShell/);
    assert.match(bootstrap.stdout, /OPENCODE_CONFIG_CONTENT='.*' opencode --standalone --prompt '/);
  }
  assert.doesNotMatch(bootstrap.stdout, /détecté/);
});

if (win32) test('lancement Windows sans OpenCode : refus 127 et consigne explicite', t => {
  const root = fixture(t);
  const dir = join(root, 'projet');
  mkdirSync(dir);
  const env = {...process.env, PATH: join(tmpdir(), 'bootstrap-inexistant-w34')};
  const init = spawnSync(process.execPath, ['src/cli.ts', 'init', '--target', dir],
    {input: 'oui\n', encoding: 'utf8', timeout: 15000});
  assert.equal(init.status, 0, init.stderr + init.stdout);
  const script = "import {runBootstrap} from './src/bootstrap.ts'; process.exitCode=runBootstrap(process.argv[1], true)";
  const direct = spawnSync(process.execPath, ['--input-type=module', '-e', script, dir],
    {env, encoding: 'utf8', timeout: 15000});
  assert.equal(direct.status, 127, direct.stdout + direct.stderr);
  assert.match(direct.stderr, /opencode introuvable dans le PATH/);
  assert.match(direct.stderr, /Pour reprendre : ai-kit bootstrap/);
});
