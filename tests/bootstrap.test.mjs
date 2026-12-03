import test from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, copyFileSync, mkdtempSync, writeFileSync, readFileSync, statSync, symlinkSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { detectProjectFacts } from '../src/project-facts.ts';
import { findOpencode, npmShimTarget, opencodeVersionSignal, resumeCommand } from '../src/bootstrap.ts';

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
  const run=(op,input)=>spawnSync(process.execPath,['src/cli.ts',op,'--target',dir],{input,encoding:'utf8',env:{...process.env,PATH:'',OPENCODE_CONFIG_CONTENT:''}});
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
  const run = (op,input) => spawnSync(process.execPath,['src/cli.ts',op,'--target',dir],{input,encoding:'utf8',env:{...process.env,PATH:'',OPENCODE_CONFIG_CONTENT:''}});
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
  const result = spawnSync(process.execPath,['src/cli.ts','bootstrap','--target',dir],{encoding:'utf8',env:{...process.env,PATH:'',OPENCODE_CONFIG_CONTENT:''}});
  assert.equal(result.status,0,result.stderr + result.stdout);
  assert.deepEqual(readFileSync(join(dir,'.ai-starter-kit/manifest.json')),readFileSync('tests/fixtures/lot01/manifest.json'));
});

// Le processus témoin enregistre les arguments et le répertoire effectivement reçus.
test('lancement natif et commande manuelle transmettent les mêmes arguments et environnement',
  {skip: process.platform === 'win32' && 'lanceur natif et commande manuelle POSIX'}, t => {
  const root = fixture(t);
  const dir = join(root, "projet d'essai été % ! & (test) $(false)");
  mkdirSync(dir);
  const env = {...process.env, PATH: root, OPENCODE_CONFIG_CONTENT: ''};
  const cli = (...args) => spawnSync(process.execPath, ['src/cli.ts', ...args, '--target', dir],
    {env, input:'oui\n', encoding:'utf8'});
  assert.equal(cli('init').status, 0);
  writeFileSync(join(dir,'package.json'), '{"dependencies":{"vite":"5"}}');
  writeFileSync(join(dir,'vite.config.ts'), '');
  const direct = (overrides = {}) => spawnSync(process.execPath, ['src/cli.ts', 'bootstrap', '--target', dir, '--launch'],
    {env:{...env,...overrides}, encoding:'utf8'});
  assert.equal(direct().status, 127);
  const binary = join(root,'opencode');
  const echo = "console.log(JSON.stringify([process.argv.slice(2),process.cwd(),process.env.PATH,process.env.OPENCODE_CONFIG_CONTENT]));process.exit(42)";
  const calls = join(root, 'appels');
  writeFileSync(binary, '#!' + process.execPath + "\nrequire('node:fs').appendFileSync(" + JSON.stringify(calls) +
    ",JSON.stringify(process.argv.slice(2))+'\\n');\nif (process.argv[2] === '--version') { console.log('opencode v2.4.2'); process.exit(0); }\n" + echo, {mode:0o700});
  assert.equal(cli('bootstrap').status, 0);
  assert.throws(() => readFileSync(calls), {code:'ENOENT'});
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
  writeFileSync(join(root, 'ai-kit'), '#!/bin/sh\nexec "$W4_NODE" "$W4_CLI" "$@"\n', {mode:0o700});
  const printed = preparation.trimEnd().split('\n').at(-1);
  assert.match(printed, /^ai-kit bootstrap --launch --target /);
  const manual = spawnSync('/bin/bash', ['-c', printed], {env:{...env, W4_NODE: process.execPath, W4_CLI: resolve('src/cli.ts')}, encoding:'utf8'});
  assert.equal(manual.status,42,manual.stderr);
  assert.deepEqual(JSON.parse(manual.stdout.trimEnd().split('\n').at(-1)),recorded);
  writeFileSync(binary, "#!/bin/sh\n[ \"$1\" = --version ] && { echo 'opencode v2.4.2'; exit 0; }\nkill -TERM \"$$\"\n");
  assert.equal(direct().status,143);
  chmodSync(binary,0o600);
  const refused = direct();
  assert.equal(refused.status,127);
  assert.match(refused.stderr,/Ouverture impossible/);
});

// ——— W3.4 : résolution d'OpenCode et commandes de lancement ———

test('résolution passive, PATH absolu et exclusion du projet même via un alias', t => {
  const root = fixture(t);
  const project = fixture(t);
  const bin = join(root, 'outils perso');
  mkdirSync(bin);
  const name = win32 ? 'opencode.exe' : 'opencode';
  const standalone = join(bin, name);
  copyFileSync(process.execPath, standalone);
  chmodSync(standalone, 0o700);
  copyFileSync(standalone, join(project, name));
  const resolve = PATH => findOpencode({PATH}, project)?.command ?? null;
  assert.equal(resolve(root), null);
  assert.equal(resolve(relative(process.cwd(), bin)), null);
  if (win32) {
    const invalid = join(root, name);
    writeFileSync(invalid, 'fichier ordinaire');
    assert.equal(resolve(root), null);
  }
  assert.equal(resolve(bin), standalone);
  for (const dir of ['', '.', './outils', project, join(root, 'absent')]) assert.equal(resolve(dir), null);
  const alias = join(root, 'alias');
  symlinkSync(project, alias, win32 ? 'junction' : 'dir');
  assert.equal(resolve(alias), null);
  assert.equal(resolve([project, bin].join(win32 ? ';' : ':')), standalone);
});

test('shim npm natif @opencode/cli, format complet et destination imposée', t => {
  const bin = fixture(t);
  const shim = join(bin, 'opencode.cmd');
  const parts = ['node_modules', '@opencode', 'cli', 'bin'];
  mkdirSync(join(bin, ...parts), {recursive: true});
  const exe = join(bin, ...parts, 'opencode.exe');
  copyFileSync(process.execPath, exe);
  // Sortie de cmd-shim pour un bin sans shebang (npm livré avec Node 22.20).
  const head = '@ECHO off\r\nGOTO start\r\n:find_dp0\r\nSET dp0=%~dp0\r\nEXIT /b\r\n:start\r\nSETLOCAL\r\nCALL :find_dp0\r\n';
  const tail = '"%dp0%\\node_modules\\@opencode\\cli\\bin\\opencode.exe"   %*\r\n';
  writeFileSync(shim, head + tail);
  assert.equal(npmShimTarget(shim), exe);
  for (const content of [tail, head + 'rem autre\r\n' + tail, head + tail.replace('bin', '..'),
    head + tail.replace('opencode.exe', 'autre.exe'), '']) {
    writeFileSync(shim, content);
    assert.equal(npmShimTarget(shim), null);
  }
});

test('opencodeVersionSignal : signal distinct entre disponibilité et compatibilité', t => {
  assert.equal(opencodeVersionSignal('2.4.2', '2.4.2'), null);
  assert.equal(opencodeVersionSignal('2.4.2', null), null);
  assert.match(opencodeVersionSignal('2.4.1', '2.4.2'), /2\.4\.1.*2\.4\.2/);
  assert.match(opencodeVersionSignal(null, '2.4.2'), /indéterminée.*2\.4\.2/);
});

test('reprise depuis la cible courante et affichage des chemins avec contrôles', () => {
  for (const shell of ['bash', 'powershell']) {
    assert.equal(resumeCommand('bootstrap --launch', process.cwd(), shell), 'ai-kit bootstrap --launch');
    assert.doesNotMatch(resumeCommand('doctor', 'cible\n\x1b\u202e', shell), /[\n\x1b\u202e]/);
  }
  assert.match(resumeCommand('doctor', "d'essai", 'bash'), /--target 'd'\\''essai'/);
  assert.match(resumeCommand('doctor', "d'essai", 'powershell'), /Push-Location -LiteralPath \(\[IO\.Path\]::GetFullPath\('d''essai'\)\) -ErrorAction Stop/);
});

test('la CLI réserve --launch au bootstrap explicite', t => {
  const dir = fixture(t);
  const run = (...args) => spawnSync(process.execPath, ['src/cli.ts', ...args], {encoding:'utf8'});
  assert.match(run('--help').stdout, /bootstrap \[--target CHEMIN\] \[--launch\]/);
  for (const args of [['init', '--launch'], ['toolbox', '--launch'], ['bootstrap','--launch','--launch']])
    assert.equal(run(...args, '--target', dir).status, 2);
});

test('commande manuelle sans candidat : consigne de reprise', t => {
  const dir = fixture(t);
  const init = spawnSync(process.execPath, ['src/cli.ts', 'init', '--target', dir],
    {input: 'oui\n', encoding: 'utf8', timeout: 15000});
  assert.equal(init.status, 0, init.stderr + init.stdout);
  const bootstrap = spawnSync(process.execPath, ['src/cli.ts', 'bootstrap', '--target', dir],
    {env: {...process.env, OPENCODE_CONFIG_CONTENT:'', PATH: join(tmpdir(), 'bootstrap-inexistant-w34')}, encoding: 'utf8', timeout: 15000});
  assert.equal(bootstrap.status, 0, bootstrap.stderr + bootstrap.stdout);
  assert.match(bootstrap.stdout, /Vérifier le chemin d’OpenCode/);
  assert.doesNotMatch(bootstrap.stdout, /opencode --standalone/);
  assert.doesNotMatch(bootstrap.stdout, /détecté/);
});

test('lancement Windows sans OpenCode : refus 127 et consigne explicite',
  {skip: !win32 && 'diagnostic Windows'}, t => {
  const root = fixture(t);
  const dir = join(root, 'projet');
  mkdirSync(dir);
  const env = {...process.env, OPENCODE_CONFIG_CONTENT:'', PATH: join(tmpdir(), 'bootstrap-inexistant-w34')};
  const init = spawnSync(process.execPath, ['src/cli.ts', 'init', '--target', dir],
    {input: 'oui\n', encoding: 'utf8', timeout: 15000});
  assert.equal(init.status, 0, init.stderr + init.stdout);
  const direct = spawnSync(process.execPath, ['src/cli.ts', 'bootstrap', '--launch', '--target', dir],
    {env, encoding:'utf8', timeout:15000});
  assert.equal(direct.status, 127, direct.stdout + direct.stderr);
  assert.match(direct.stderr, /opencode introuvable dans le PATH/);
  assert.match(direct.stderr, /Pour reprendre : [\s\S]*ai-kit bootstrap --launch/);
});

test('PowerShell et lancement Windows transmettent les octets du prompt et restaurent la configuration',
  {skip: !win32 && 'nécessite Windows PowerShell et un exécutable PE'}, t => {
  const root = fixture(t);
  const target = join(root, "d’été & (projet) % ! d'essai");
  mkdirSync(target);
  const exe = join(root, 'opencode.exe');
  const log = join(root, 'arguments.txt');
  const ps = join(process.env.SystemRoot, 'System32/WindowsPowerShell/v1.0/powershell.exe');
  const env = {...process.env, PATH: root, W4_EXE: exe, W4_LOG: log, OPENCODE_CONFIG_CONTENT: ''};
  const shell = code => spawnSync(ps, ['-NoProfile', '-NonInteractive', '-EncodedCommand',
    Buffer.from(code, 'utf16le').toString('base64')], {env, encoding: 'utf8', timeout: 30000});
  const compiled = shell(`$ErrorActionPreference='Stop'
Add-Type -OutputAssembly $env:W4_EXE -OutputType ConsoleApplication -TypeDefinition @'
using System;
using System.IO;
using System.Linq;
using System.Text;
public class Probe {
  public static int Main(string[] args) {
    var values = new [] {Environment.CurrentDirectory, Environment.GetEnvironmentVariable("OPENCODE_CONFIG_CONTENT")};
    File.WriteAllLines(Environment.GetEnvironmentVariable("W4_LOG"),
      values.Concat(args).Select(s => Convert.ToBase64String(Encoding.UTF8.GetBytes(s ?? ""))).ToArray());
    return 42;
  }
}
'@`);
  assert.equal(compiled.status, 0, compiled.stderr);
  const cli = op => spawnSync(process.execPath, ['src/cli.ts', op, '--target', target], {env, input:'oui\n', encoding:'utf8'});
  assert.equal(cli('init').status, 0);
  const preview = cli('bootstrap');
  assert.equal(preview.status, 0, preview.stderr);
  assert.throws(() => readFileSync(log), {code:'ENOENT'});
  const native = spawnSync(process.execPath, ['src/cli.ts', 'bootstrap', '--launch', '--target', target],
    {env, encoding:'utf8'});
  assert.equal(native.status, 42, native.stderr);
  const values = () => readFileSync(log, 'utf8').trimEnd().split(/\r?\n/).map(x => Buffer.from(x,'base64').toString());
  const recorded = values();
  // La sonde compilée est un exécutable .NET : le runtime Windows restitue le
  // répertoire courant sous sa forme longue, même quand le CLI transmet la forme
  // courte 8.3 de TEMP. Comparer l'identité du répertoire plutôt que sa Graphie.
  const identite = p => { const st = statSync(p, {bigint: true}); return st.dev + '/' + st.ino; };
  assert.equal(identite(recorded[0]), identite(target));
  assert.ok(JSON.parse(recorded[1]).skills[0]);
  assert.deepEqual(recorded.slice(2, 4), ['--standalone', '--prompt']);
  assert.equal(recorded.length, 5);
  assert.match(recorded[4], /Si l’appel échoue/);
  const command = preview.stdout.split('PowerShell :\n')[1].split('\nGit Bash :')[0];
  const wrapper = "function ai-kit { & $env:W4_NODE $env:W4_CLI @args }\n";
  env.W4_NODE = process.execPath;
  env.W4_CLI = resolve('src/cli.ts');
  rmSync(log);
  const result = shell(wrapper + command + '\nif ($env:OPENCODE_CONFIG_CONTENT) {exit 1}; exit $LASTEXITCODE');
  assert.equal(result.status, 42, result.stderr);
  assert.deepEqual(values(), recorded);
  rmSync(log);
  const personal = shell(wrapper + "$env:OPENCODE_CONFIG_CONTENT='personnelle'\n" + command +
    "\nif ($env:OPENCODE_CONFIG_CONTENT -ne 'personnelle') {exit 2}; exit $LASTEXITCODE");
  assert.equal(personal.status, 1, personal.stderr);
  assert.throws(() => readFileSync(log), {code:'ENOENT'});
  assert.notEqual(shell(wrapper + resumeCommand('bootstrap --launch', join(root, 'absent &'), 'powershell')).status, 0);
  assert.throws(() => readFileSync(log), {code:'ENOENT'});
});
