import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fixture, snapshot } from './project-fixture.mjs';

const cli = 'src/cli.ts';
function run(args, input = '', status = 0) {
  const r = spawnSync(process.execPath, [cli, ...args], {input, env:{...process.env, PATH:'', OPENCODE_CONFIG_CONTENT:''}, encoding:'utf8', timeout:30000});
  assert.ifError(r.error);
  assert.equal(r.status, status, r.stderr + r.stdout);
  return r.stdout + r.stderr;
}
const answers = (...lines) => lines.join('\n') + '\n';
function survey(dir, input, status = 0) {
  const before = snapshot(dir);
  const output = run(['toolbox', '--target', dir], input, status);
  assert.deepEqual(snapshot(dir), before);
  return output;
}
const finalSummary = out => out.split('Synthèse de votre toolbox').at(-1);

test('Aide, cible explicite et options de toolbox', t => {
  const dir = fixture(t);
  assert.match(run(['--help']), /ai-kit toolbox \[--target CHEMIN\]/);
  for (const flags of [['--target'], ['--target', dir, '--verbose'], ['--target', dir, '--dry-run']]) {
    assert.match(run(['toolbox', ...flags], '', 2), /Usage/);
  }
  assert.match(run(['toolbox','--target',join(dir,'absent')], '', 1), /introuvable/i);
});

test('Projet neuf, explications débutant, technologies envisagées et répétition exacte', t => {
  const dir = fixture(t);
  const input = answers('1','','Rust','','','1','1','1');
  const first = survey(dir, input);
  assert.equal(survey(dir, input), first);
  assert.match(first, /Le Core est/);
  assert.match(first, /Technologies envisagées.*Rust/);
  assert.match(first, /Aucune technologie reconnue/);
  assert.match(first, /Questionnaire terminé/);
  assert.match(first, /lorsque les premières conventions/);
});

test('React et Vite sourcés, correction partielle et besoin libre', t => {
  const dir = fixture(t, {'package.json':'{"dependencies":{"react":"^18","vite":"5"}}',
    'vite.config.js':'', 'AGENTS.md':'consignes privées', 'opencode.json':'{}',
    'docs/ai-project-context.md':'contexte personnel'});
  const out = survey(dir, answers('2','','1,2','Vue','3,4,6','Accessibilité','2','2','2','1'));
  assert.match(out, /vite.*5.*package.json.*vite.config.js/);
  const summary = finalSummary(out);
  assert.match(summary, /Technologies confirmées.*react/);
  assert.doesNotMatch(summary, /Technologies confirmées.*vite/);
  assert.match(summary, /Technologies déclarées.*Vue/);
  assert.match(summary, /Besoins prioritaires.*qualité.*bugs.*Accessibilité/);
  assert.match(summary, /Non couverts.*qualité.*bugs.*Accessibilité/);
  assert.match(summary, /compatibilité.*vérifier/);
  assert.match(summary, /confidenti/);
  assert.doesNotMatch(out, /consignes privées|contexte personnel/);
});

test('Spring Boot, environnement restreint, confirmation des indices et méthode filtrée', t => {
  const dir = fixture(t, {'src/main/java/Main.java':'', 'pom.xml':'<project><parent><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-parent</artifactId><version>3.4.0</version></parent></project>'});
  const out = survey(dir, answers('3','','','','1,2','3','1','3','1'));
  assert.match(out, /spring-boot.*3.4.0.*pom.xml/);
  assert.match(finalSummary(out), /Technologies confirmées.*java.*spring-boot/);
  assert.match(out, /superpowers — OpenCode 2.4.2/);
  assert.doesNotMatch(out, /--method superpowers|Le Core est/);
});

test('Projet indéterminé corrigé, choix revus et bootstrap refusé', t => {
  const dir = fixture(t, {'legacy.data':'', 'package.json':'{'});
  const out = survey(dir, answers('3','2','','2','','1','1','3','5','8','1'));
  assert.match(out, /indéterminé/);
  assert.match(out, /package.json invalide/);
  const summary = finalSummary(out);
  assert.match(summary, /Projet.*existant.*corrigé/);
  assert.match(summary, /prioritaires.*fonctionnalités/);
  assert.doesNotMatch(summary, /Structurer mes développements|ai-kit bootstrap/);
  assert.match(summary, /Bootstrap écarté/);
  assert.match(summary, /Questionnaire terminé/);
});

test('Saisie bornée, contrôles refusés et texte libre sans interprétation', t => {
  const dir = fixture(t);
  const out = survey(dir, answers('9','2','','x'.repeat(80000),'\x1b[31msecret','Cuivre $(date)','5','','','3','1','1'));
  assert.match(out, /numéro/i);
  assert.match(out, /240/);
  assert.doesNotMatch(out, /\x1b|secret|x{250}/);
  assert.match(finalSummary(out), /Cuivre \$\(date\)/);
  assert.match(out, /Questionnaire terminé/);
});

test('Annuler, EOF précoce et dernière ligne inachevée ne terminent pas le questionnaire', t => {
  const dir = fixture(t);
  for (const input of ['annuler\n', '1\n', '1\n\n\n\n\n1\n1\n1']) {
    const out = survey(dir, input);
    assert.match(out, /Questionnaire annulé/);
    assert.doesNotMatch(out, /Questionnaire terminé/);
  }
  const atConfirmation = survey(dir, '1\n\n\n\n\n1\n1\n\n');
  assert.match(atConfirmation, /Votre choix \[Entrée = 10\][\s\S]*Saisir oui[\s\S]*Opération annulée/);
});

// Sous Windows, SIGINT émis via child.kill termine le processus sans être
// interceptable : la fermeture propre sur Ctrl-C ne peut pas être testée ainsi.
test('SIGINT ferme le questionnaire et préserve la cible', {skip: process.platform === 'win32' && 'SIGINT non interceptable via child.kill sous Windows', timeout: 5000}, async t => {
  const dir = fixture(t);
  const child = spawn(process.execPath, [cli,'toolbox','--target',dir], {stdio:'pipe'});
  t.after(() => child.kill());
  let output = '';
  child.stdout.setEncoding('utf8').on('data', data => {
    output += data;
    if (data.includes(' > ')) child.kill('SIGINT');
  });
  const [status] = await once(child,'close');
  assert.equal(status, 0, output);
  assert.match(output, /Questionnaire annulé/);
  assert.deepEqual(snapshot(dir), []);
});

test('Core historique reconnu et divergence orientée exclusivement vers doctor', t => {
  const files = {'AGENTS.md':readFileSync('tests/fixtures/lot01/AGENTS.md'),
    '.ai-starter-kit/manifest.json':readFileSync('tests/fixtures/lot01/manifest.json')};
  const ok = survey(fixture(t, files), answers('3','','','','','1','1','1'));
  assert.match(finalSummary(ok), /Core déjà installé/);
  assert.doesNotMatch(ok, /ai-kit init/);
  const bad = survey(fixture(t, {...files,'AGENTS.md':'divergent'}), '', 1);
  assert.match(bad, /divergent/);
  assert.match(bad, /ai-kit doctor( --target "[^"]+")?/);
  assert.doesNotMatch(bad, /ai-kit init|Niveau de maîtrise/);
});

test('Une liste ambiguë redemande les besoins sans décaler les questions suivantes', t => {
  const dir = fixture(t);
  const out = survey(dir, answers('1','','','3,,5','3','','1','1','1'));
  assert.match(out, /séparés par des virgules/);
  assert.match(finalSummary(out), /Besoins prioritaires — Corriger des bugs/);
  assert.match(out, /Questionnaire terminé/);
});

test('Manifeste inconnu : questionnaire accessible et seule prochaine commande doctor', t => {
  const dir = fixture(t, {'.ai-starter-kit/manifest.json':'{}'});
  const out = survey(dir, answers('2','','','','','1','1','1'));
  assert.match(out, /Mode diagnostic/);
  assert.match(out, /Installation non vérifiée/);
  assert.match(out, /ai-kit doctor( --target "[^"]+")?/);
  assert.match(out, /Questionnaire terminé/);
  assert.doesNotMatch(out, /ai-kit (init|bootstrap)|Appliquer ma toolbox|Comprendre un projet existant/);
});

const coreChoices = ['3', '', '', '', '2', '1', '1'];
const superpowersChoices = ['3', '', '', '', '3', '1', '1'];

test('Core + Superpowers sur projet neuf : trois ressources, doctor cohérent, sortie 0', t => {
  const dir = fixture(t);
  const output = run(['toolbox', '--target', dir], answers(...superpowersChoices, '10', 'OUI', ''));
  assert.match(output, /Saisir oui[\s\S]*Installation terminée\. AGENTS\.md créé, manifeste créé, opencode\.json créé\./);
  assert.match(readFileSync(join(dir, 'opencode.json'), 'utf8'), /superpowers@git\+https:\/\/github\.com\/obra\/superpowers\.git#[0-9a-f]{40}/);
  const manifest = JSON.parse(readFileSync(join(dir, '.ai-starter-kit', 'manifest.json'), 'utf8'));
  assert.equal(manifest.state, 'installed');
  const changed = survey(dir, answers(...coreChoices, ''));
  assert.match(changed, /ai-kit uninstall --dry-run/);
  assert.doesNotMatch(changed, /Appliquer ma toolbox/);
  const doctor = run(['doctor', '--target', dir]);
  assert.match(doctor, /intact \(fichier\)/);
  assert.match(doctor, /présente \(gérée\)/);
});


test('Appliquer sur projet neuf, préparer le bootstrap et relancer sans réécrire', t => {
  const dir = fixture(t);
  const args = ['toolbox', '--target', dir];
  const output = run(args, answers(...coreChoices, '10', 'oui', '2'));
  assert.match(output, /Contenu exact de AGENTS.md[\s\S]*Saisir oui[\s\S]*Installation terminée/);
  assert.ok(output.endsWith(run(['bootstrap', '--target', dir])));
  assert.match(run(['doctor', '--target', dir]), /intact \(fichier\)/);
  const again = survey(dir, answers(...coreChoices, '10', '1'));
  assert.match(finalSummary(again), /Core déjà installé[\s\S]*Aucune modification/);
  assert.doesNotMatch(again, /Saisir oui|Installation terminée|ouvrir OpenCode avec le skill/);
});

test('Sur projet existant, refuser puis accepter le bloc personnel avec bootstrap écarté', t => {
  const personal = 'Règles de mon projet.\n';
  const dir = fixture(t, {'AGENTS.md': personal, 'opencode.json': '{}'});
  const args = ['toolbox', '--target', dir];
  for (const input of [answers(...coreChoices, '10', 'non'), answers(...coreChoices, '10') + 'oui']) {
    const out = survey(dir, input);
    assert.match(out, /Confirmer l’ajout du bloc[\s\S]*Opération annulée/);
    assert.doesNotMatch(out, /Installation terminée|Votre prochaine action/);
  }
  const output = run(args, answers(...coreChoices, '8', '10', 'oui'));
  assert.match(output, /Installation terminée. AGENTS.md modifié/);
  assert.doesNotMatch(output, /Votre prochaine action/);
  assert.ok(readFileSync(join(dir, 'AGENTS.md'), 'utf8').startsWith(personal));
  assert.equal(readFileSync(join(dir, 'opencode.json'), 'utf8'), '{}');
  assert.match(run(['doctor', '--target', dir]), /intact \(bloc\)/);
});

test('Aperçu compact, lecture du contenu exact puis refus sans écriture', t => {
  const dir = fixture(t);
  const output = survey(dir, answers(...coreChoices, '10', 'détail', 'non'));
  const template = readFileSync('templates/AGENTS.md', 'utf8');
  const [before, after] = output.split('Saisir oui pour confirmer [non] > ');
  assert.match(before, /AI STARTER KIT · V1 Preview/);
  assert.match(before, /Aucun fichier modifié par ce questionnaire/);
  assert.ok(!before.includes(template));
  assert.ok(after.includes(template));
  assert.match(output, /Opération annulée/);
});

test('le choix interactif et bootstrap --launch transmettent la même session',
  {skip: process.platform === 'win32' && 'fixture exécutable avec shebang POSIX'}, t => {
  const target = fixture(t);
  const bin = fixture(t);
  const log = join(bin, 'session.json');
  writeFileSync(join(bin, 'opencode'), '#!' + process.execPath + '\n' +
    "require('node:fs').writeFileSync(process.env.W4_RECORD, JSON.stringify([process.argv.slice(2), process.cwd(), process.env.OPENCODE_CONFIG_CONTENT]));",
    {mode:0o700});
  const env = {...process.env, PATH:bin, TERM:'dumb', W4_RECORD:log, OPENCODE_CONFIG_CONTENT:''};
  // Mode numéroté interactif, pour exercer le vrai choix de lancement.
  const tty = 'process.stdin.isTTY=true;process.stdout.isTTY=true;process.stdout.hasColors=()=>false';
  const survey = spawnSync(process.execPath, ['--import', 'data:text/javascript,' + encodeURIComponent(tty),
    cli, 'toolbox', '--target', target], {env, input:answers(...coreChoices, '10', 'oui', '3'), encoding:'utf8'});
  assert.equal(survey.status, 0, survey.stderr + survey.stdout);
  const first = readFileSync(log, 'utf8');
  assert.equal(JSON.parse(first)[1], target);
  writeFileSync(log, '');
  const direct = spawnSync(process.execPath, [cli, 'bootstrap', '--launch', '--target', target], {env, encoding:'utf8'});
  assert.equal(direct.status, 0, direct.stderr);
  assert.equal(readFileSync(log, 'utf8'), first);
});
