import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { chmodSync, copyFileSync, cpSync, existsSync, lstatSync, linkSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync,
  writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import {
  discoverRuntime, findRuntimeCandidates, isCompatibleVersion, launcherBashLines, launcherCmdLines,
  readPathMarker, readUserPath, recognizeManagedLauncher, removeUserPathEntry, serializeLauncher,
} from '../install.mjs';

const kit = fileURLToPath(new URL('../', import.meta.url));
const installer = join(kit, 'install.mjs');

const regOutput = (type, data) => ({
  status: 0,
  stdout: JSON.stringify({type: type === 'REG_SZ' ? 'String' : 'ExpandString', data}),
  stderr: '',
});

test('C01 — borne de compatibilité Node', () => {
  for (const v of ['22.18.0', '22.20.0', '22.99.1']) assert.equal(isCompatibleVersion(v), true, v);
  for (const v of ['22.17.1', '21.20.0', '23.0.0', '20.18.0']) assert.equal(isCompatibleVersion(v), false, v);
});

test('C02 — ordre de résolution : PATH avant NVM, NVM trié décroissant', t => {
  const root = mkdtempSync(join(tmpdir(), 'ai-kit-cand-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  const pathDir = join(root, 'onpath');
  const nvm = join(root, '.nvm');
  mkdirSync(pathDir, { recursive: true });
  const exe = process.platform === 'win32' ? 'node.exe' : 'node';
  writeFileSync(join(pathDir, exe), '');
  for (const v of ['v22.18.0', 'v22.20.0', 'v22.19.1']) {
    mkdirSync(join(nvm, 'versions', 'node', v, 'bin'), { recursive: true });
    writeFileSync(join(nvm, 'versions', 'node', v, 'bin', exe), '');
  }
  const env = { PATH: pathDir, NVM_DIR: nvm };
  const candidates = findRuntimeCandidates(env);
  assert.deepEqual(candidates, [
    join(pathDir, exe),
    join(nvm, 'versions', 'node', 'v22.20.0', 'bin', exe),
    join(nvm, 'versions', 'node', 'v22.19.1', 'bin', exe),
    join(nvm, 'versions', 'node', 'v22.18.0', 'bin', exe),
  ]);
});

test('C03 — lanceur Bash : empreinte, reconnaissance, falsification', () => {
  const content = serializeLauncher(launcherBashLines('/usr/bin/node', '/clone/src/cli.mjs'));
  const info = recognizeManagedLauncher(content);
  assert.ok(info);
  assert.equal(info.version, 2);
  const lines = content.split('\n');
  lines[2] = "runtime='/autre/node'";
  assert.equal(recognizeManagedLauncher(lines.join('\n')), null);
  assert.equal(recognizeManagedLauncher('Notes personnelles\n'), null);
});

test('C04 — lanceur Windows : CRLF, empreinte, reconnaissance', () => {
  const content = serializeLauncher(launcherCmdLines('C:\\n\\node.exe', 'C:\\k\\src\\cli.mjs'), '\r\n');
  assert.ok(content.includes('\r\n'));
  const info = recognizeManagedLauncher(content);
  assert.ok(info);
  assert.equal(info.version, 2);
  assert.equal(recognizeManagedLauncher(content.replaceAll('\r\n', '\n')), null);
  const tampered = content.replace('exit /b 1', 'exit /b 0');
  assert.equal(recognizeManagedLauncher(tampered), null);
});

test('C05 — lanceur historique v1 reconnu', () => {
  const body = [
    '#!/bin/bash',
    '# AI Starter Kit launcher v1',
    "runtime='/usr/bin/node'",
    "cli='/clone/src/cli.mjs'",
    'exec "$runtime" "$cli" "$@"',
  ].join('\n') + '\n';
  const digest = createHash('sha256').update(body, 'utf8').digest('hex');
  // Suffixes de mode de sha256sum tels qu'écrits par l'installateur historique.
  const info = recognizeManagedLauncher(body + `# sha256 ${digest}\n`);
  assert.ok(info);
  assert.equal(info.version, 1);
  assert.equal(recognizeManagedLauncher(body + `# sha256 ${digest} *-\n`).version, 1);
  assert.equal(recognizeManagedLauncher(body + `# sha256 ${digest}  -\n`).version, 1);
  assert.equal(recognizeManagedLauncher(body + `# sha256 ${'0'.repeat(64)} *-\n`), null);
});

test('C07 — retrait du PATH : seule l\'entrée du kit disparaît', () => {
  const entry = 'C:\\Users\\dev\\.local\\bin';
  for (const type of ['REG_SZ', 'REG_EXPAND_SZ']) {
    let current = '%USERPROFILE%\\.local\\bin;;' + entry + ';other';
    const run = args => {
      if (args[0] === 'query') return regOutput(type, current);
      assert.equal(args[args.indexOf('/t') + 1], type);
      current = args[args.indexOf('/d') + 1];
      return {status: 0};
    };
    assert.equal(removeUserPathEntry(entry, run), 'removed');
    assert.equal(current, '%USERPROFILE%\\.local\\bin;;other');
  }
});

test('C10 — intégration : installation complète sans Node PATH, runtime explicite', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  env.value.PATH = '';
  const result = runInstaller(['--runtime', compatibleRuntime()], env, 'OuI\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.ok(!existsSync(join(env.bin, 'ai-kit-path.json')));
  assert.ok(result.stdout.includes('Lanceur : ' + join(env.bin, process.platform === 'win32' ? 'ai-kit.cmd' : 'ai-kit')));
  assert.match(result.stdout, process.platform === 'win32' ? /Variables d’environnement Windows/ : /export PATH=/);
  assert.match(result.stdout, /Runtime du kit/);
  assert.match(result.stdout, /Installation terminée/);
  assert.match(result.stdout, /ai-kit toolbox/);
  const bash = readFileSync(join(env.bin, 'ai-kit'), 'utf8');
  assert.match(bash, /AI Starter Kit launcher v2/);
  assert.ok(recognizeManagedLauncher(bash));
  if (process.platform === 'win32') {
    const cmd = readFileSync(join(env.bin, 'ai-kit.cmd'), 'utf8');
    assert.ok(recognizeManagedLauncher(cmd));
    assert.ok(cmd.includes('\r\n'));
  }
  assert.match(bash, new RegExp(quoteRegExp(env.runtime.replaceAll('\\', '/'))));
});

test('C11 — intégration : réinstallation idempotente', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  runInstaller(['--runtime', compatibleRuntime()], env, 'oui\n');
  const before = readFileSync(join(env.bin, 'ai-kit'), 'utf8');
  const st = lstatSync(join(env.bin, 'ai-kit'), {bigint: true});
  const result = runInstaller(['--runtime', compatibleRuntime()], env, '');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Installation déjà à jour/);
  assert.doesNotMatch(result.stdout, /Appliquer ces modifications|Variables d’environnement Windows|export PATH=/);
  assert.equal(lstatSync(join(env.bin, 'ai-kit'), {bigint: true}).ctimeNs, st.ctimeNs);
  assert.equal(lstatSync(join(env.bin, 'ai-kit'), {bigint: true}).ino, st.ino);
  assert.equal(readFileSync(join(env.bin, 'ai-kit'), 'utf8'), before);

  const otherBin = join(env.home, 'other');
  mkdirSync(otherBin);
  writeFileSync(join(otherBin, process.platform === 'win32' ? 'ai-kit.cmd' : 'ai-kit'), '', {mode: 0o755});
  env.value.PATH = otherBin + delimiter + env.bin;
  const shadowed = runInstaller(['--runtime', compatibleRuntime()], env, '');
  assert.equal(shadowed.status, 0, shadowed.stdout + shadowed.stderr);
  assert.match(shadowed.stdout, process.platform === 'win32' ? /Variables d’environnement Windows/ : /export PATH=/);
});

test('C12 — intégration : aucun Node compatible, aucune modification', t => {
  const env = testEnv(t);
  env.value.NVM_DIR = join(env.home, 'empty-nvm');
  mkdirSync(join(env.home, 'empty-nvm'), { recursive: true });
  const before = readOrNull(join(env.bin, 'ai-kit'));
  const result = runInstaller([], env, '');
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout + result.stderr, /Aucun Node/);
  assert.match(result.stdout + result.stderr, /nodejs\.org/);
  assert.equal(readOrNull(join(env.bin, 'ai-kit')), before);
});

test('C13 — intégration : fichier personnel au nom du lanceur refusé', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  mkdirSync(env.bin, { recursive: true });
  writeFileSync(join(env.bin, 'ai-kit'), 'Mes notes\n');
  const result = runInstaller(['--runtime', compatibleRuntime()], env, 'oui\n');
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout + result.stderr, /n'a pas été créé par ce kit/);
  assert.equal(readFileSync(join(env.bin, 'ai-kit'), 'utf8'), 'Mes notes\n');
});

test('C14 — intégration : lanceur géré altéré refusé', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  runInstaller(['--runtime', compatibleRuntime()], env, 'oui\n');
  const target = join(env.bin, 'ai-kit');
  writeFileSync(target, readFileSync(target, 'utf8').replace('exit 1', 'exit 7'));
  const result = runInstaller(['--runtime', compatibleRuntime()], env, 'oui\n');
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout + result.stderr, /n'a pas été créé par ce kit/);
});

test('C15 — intégration : mise à niveau du lanceur historique v1', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  mkdirSync(env.bin, { recursive: true });
  const runtime = compatibleRuntime();
  const cli = join(kit, 'src', 'cli.mjs');
  const body = [
    '#!/bin/bash',
    '# AI Starter Kit launcher v1',
    `runtime='${runtime}'`,
    `cli='${cli}'`,
    'exec "$runtime" "$cli" "$@"',
  ].join('\n') + '\n';
  const digest = createHash('sha256').update(body).digest('hex');
  writeFileSync(join(env.bin, 'ai-kit'), body + `# sha256 ${digest}\n`);
  const result = runInstaller(['--runtime', runtime], env, 'oui\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /historique/);
  assert.equal(recognizeManagedLauncher(readFileSync(join(env.bin, 'ai-kit'), 'utf8')).version, 2);
});

test('C15b — intégration : lanceur v1 réel (chemins Git Bash, suffixe sha256sum *-)', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  const runtime = compatibleRuntime();
  const body = [
    '#!/bin/bash',
    '# AI Starter Kit launcher v1',
    "runtime='/c/Users/dev/.nvm/versions/node/v22.20.0/bin/node'",
    "cli='/c/Users/dev/DEV/ai-starter-kit/src/cli.mjs'",
    'exec "$runtime" "$cli" "$@"',
  ].join('\n') + '\n';
  const digest = createHash('sha256').update(body, 'utf8').digest('hex');
  writeFileSync(join(env.bin, 'ai-kit'), body + `# sha256 ${digest} *-\n`);
  const result = runInstaller(['--runtime', runtime], env, 'oui\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /historique/);
  assert.equal(recognizeManagedLauncher(readFileSync(join(env.bin, 'ai-kit'), 'utf8')).version, 2);
});

test('C16 — intégration : désinstallation sélective', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  runInstaller(['--runtime', compatibleRuntime()], env, 'oui\n');
  writeFileSync(join(env.bin, 'personnel.txt'), 'gardé\n');
  const result = runInstaller(['--uninstall'], env, 'oui\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.ok(!existsSync(join(env.bin, 'ai-kit')));
  assert.equal(existsSync(join(env.bin, 'ai-kit.cmd')), false);
  assert.equal(readFileSync(join(env.bin, 'personnel.txt'), 'utf8'), 'gardé\n');
  const again = runInstaller(['--uninstall'], env, '');
  assert.equal(again.status, 0, again.stdout + again.stderr);
  assert.match(again.stdout, /Aucun lanceur géré/);
});

test('C17 — intégration : fichier étranger protégé à la désinstallation', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  mkdirSync(env.bin, { recursive: true });
  writeFileSync(join(env.bin, 'ai-kit'), 'Mes notes\n');
  const result = runInstaller(['--uninstall'], env, '');
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout + result.stderr, /étranger|Refus/);
  assert.equal(readFileSync(join(env.bin, 'ai-kit'), 'utf8'), 'Mes notes\n');
});

test('C18 — intégration : annulation sans modification', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  for (const input of ['', '\n', 'non\n', 'oui']) {
    const result = runInstaller(['--runtime', compatibleRuntime()], env, input);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /annulée|Aucune modification/);
    assert.ok(!existsSync(join(env.bin, 'ai-kit')));
  }
});

test('C18b — intégration : sortie spontanée, stdin resté ouvert', { skip: !compatibleRuntime(), timeout: 120000 }, async t => {
  const env = testEnv(t);
  const child = spawn(process.execPath, [installer, '--runtime', compatibleRuntime()],
    { env: env.value, stdio: ['pipe', 'pipe', 'pipe'] });
  t.after(() => child.kill());
  let output = '';
  child.stdout.setEncoding('utf8').on('data', data => { output += data; });
  child.stderr.setEncoding('utf8').on('data', data => { output += data; });
  child.stdin.write('oui\n');
  const [code] = await once(child, 'exit');
  assert.equal(code, 0, output);
  assert.match(output, /Installation terminée/);
});

test('C19 — lanceurs : transmission des arguments et chemins avec espaces', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  runInstaller(['--runtime', compatibleRuntime()], env, 'oui\n');
  const target = mkdtempSync(join(tmpdir(), 'ai-kit target avec espaces-'));
  t.after(() => rmSync(target, {recursive: true, force: true}));
  if (process.platform === 'win32') {
    const result = spawnSync('cmd.exe', ['/d', '/v:on', '/c', join(env.bin, 'ai-kit.cmd'), 'doctor', '--target', target],
      { encoding: 'utf8', timeout: 60000 });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /non installé|intact|personnel/i);
  }
  const bash = gitBash();
  if (!bash) t.diagnostic('Git Bash absent des emplacements testés sous Windows.');
  if (bash) {
    const result = spawnSync(bash, [join(env.bin, 'ai-kit').replaceAll('\\', '/'), 'doctor', '--target', target],
      { encoding: 'utf8', timeout: 60000 });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /non installé|intact|personnel/i);
  }
});

test('C20 — lanceur cmd : runtime ou clone absent signalé', { skip: process.platform !== 'win32' }, t => {
  const env = testEnv(t);
  runInstaller(['--runtime', compatibleRuntime()], env, 'oui\n');
  const cmd = readFileSync(join(env.bin, 'ai-kit.cmd'), 'utf8')
    .replace(/set "AI_KIT_RUNTIME=.+"/, 'set "AI_KIT_RUNTIME=C:\\nul\\node.exe"');
  const badBin = mkdtempSync(join(tmpdir(), 'ai-kit-bad-'));
  t.after(() => rmSync(badBin, {recursive: true, force: true}));
  writeFileSync(join(badBin, 'ai-kit.cmd'), cmd);
  const result = spawnSync('cmd.exe', ['/d', '/c', join(badBin, 'ai-kit.cmd'), '--help'], { encoding: 'utf8', timeout: 30000 });
  assert.ifError(result.error);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout + result.stderr, /introuvable/);
});

test('C20b — points d\'entrée : install.cmd en CRLF', () => {
  const bytes = readFileSync(join(kit, 'install.cmd'));
  const content = bytes.toString('utf8');
  assert.ok(content.startsWith('@echo off\r\n'), content.slice(0, 40));
  assert.ok(!/(?<!\r)\n/.test(content), 'fin de ligne LF isolée détectée');
});

test('C21 — changement de version Node active : le lanceur garde son runtime épinglé', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  runInstaller(['--runtime', compatibleRuntime()], env, 'oui\n');
  const bash = readFileSync(join(env.bin, 'ai-kit'), 'utf8');
  assert.match(bash, /runtime='/);
  assert.ok(!/runtime='\$/.test(bash));
  assert.ok(!/NVM_DIR|nvm install|type -P/.test(bash));
  assert.ok(!bash.includes('PATH='));
});

test('C22 — lanceur cmd : caractères interprétés échappés', () => {
  const runtime = 'C:\\tmp\\a (x) & y%VAR%z\\node.exe';
  const cli = "C:\\tmp\\o'brien & co%PC%\\src\\cli.mjs";
  const content = serializeLauncher(launcherCmdLines(runtime, cli), '\r\n');
  assert.ok(content.includes('a (x) & y%%VAR%%z\\node.exe'), content);
  assert.ok(content.includes("o'brien & co%%PC%%\\src\\cli.mjs"), content);
  assert.ok(content.includes('set "AI_KIT_RUNTIME='), content);
  assert.ok(!/[^%]%VAR%/.test(content), 'un % non doublé serait expansé par cmd');
  const bash = serializeLauncher(launcherBashLines('/tmp/a (x) & y%VAR%z/node', "/tmp/o'brien & co/node"));
  assert.ok(bash.includes(`'\\''`), bash);
  assert.ok(bash.includes('/tmp/a (x) & y%VAR%z/node'), bash);
});

test('C23 — lanceurs : exécution depuis un clone aux caractères spéciaux', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  const weird = mkdtempSync(join(tmpdir(), "ai-kit été (dir) & %PC% ! 'q"));
  t.after(() => rmSync(weird, {recursive: true, force: true}));
  cpSync(join(kit, 'src'), join(weird, 'src'), { recursive: true, filter: () => true });
  cpSync(join(kit, 'catalog'), join(weird, 'catalog'), { recursive: true, filter: () => true });
  cpSync(join(kit, 'templates'), join(weird, 'templates'), { recursive: true, filter: () => true });
  cpSync(join(kit, 'package.json'), join(weird, 'package.json'));
  // Node ≥ 22.17, nodejs/node#63970 (toujours ouvert en 22.x/24.x) : la voie
  // rapide native de cpSync termine le processus ou échoue en silence sur des
  // erreurs de système de fichiers (noms non ASCII, jonctions, ACL). L'ajout
  // d'un filtre force l'implémentation JavaScript, fiable dans ces cas.
  // cpSync crée les répertoires avec l’umask courant, parfois inscriptibles au groupe.
  for (const dir of ['catalog', 'catalog/methods', 'catalog/methods/superpowers'])
    chmodSync(join(weird, dir), 0o755);
  const runtime = compatibleRuntime();
  const cli = join(weird, 'src', 'cli.mjs');
  const target = mkdtempSync(join(tmpdir(), 'ai-kit target-'));
  t.after(() => rmSync(target, {recursive: true, force: true}));
  if (process.platform === 'win32') {
    writeFileSync(join(env.bin, 'ai-kit.cmd'), serializeLauncher(launcherCmdLines(runtime, cli), '\r\n'));
    const result = spawnSync('cmd.exe', ['/d', '/v:on', '/c', join(env.bin, 'ai-kit.cmd'), 'doctor', '--target', target],
      { encoding: 'utf8', timeout: 60000 });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /non installé|intact|personnel/i);
  }
  const bash = gitBash();
  if (!bash) t.diagnostic('Git Bash absent des emplacements testés sous Windows.');
  if (bash) {
    writeFileSync(join(env.bin, 'ai-kit'),
      serializeLauncher(launcherBashLines(runtime.replaceAll('\\', '/'), cli.replaceAll('\\', '/'))));
    const result = spawnSync(bash, [join(env.bin, 'ai-kit').replaceAll('\\', '/'), 'doctor', '--target', target],
      { encoding: 'utf8', timeout: 60000 });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /non installé|intact|personnel/i);
  }
});

test('C25 — marqueur : fichier étranger, altéré et liens refusés', t => {
  const home = mkdtempSync(join(tmpdir(), 'ai-kit-mark-'));
  const bin = join(home, 'bin');
  mkdirSync(bin, { recursive: true });
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const marker = join(bin, 'ai-kit-path.json');
  writeFileSync(marker, 'Mes notes personnelles\n');
  assert.deepEqual(readPathMarker(bin), { marker, invalid: 'contenu' });
  writeFileSync(marker, JSON.stringify({ note: 'personnel' }));
  assert.deepEqual(readPathMarker(bin), { marker, invalid: 'contenu' });
  writeFileSync(marker, JSON.stringify({ entry: bin, type: 'REG_SZ', added: new Date().toISOString() }) + '\n');
  const info = readPathMarker(bin);
  assert.equal(info.invalid, undefined);
  assert.equal(info.entry, bin);
  linkSync(marker, join(bin, 'autre-lien.txt'));
  assert.deepEqual(readPathMarker(bin), { marker, invalid: 'type' });
  rmSync(marker);
  linkSync(join(bin, 'autre-lien.txt'), marker);
  assert.deepEqual(readPathMarker(bin), { marker, invalid: 'type' });
  rmSync(marker);
  try { symlinkSync('cible-inexistante', marker); }
  catch (err) {
    if (process.platform === 'win32' && err.code === 'EPERM') {
      t.diagnostic('Lien symbolique de fichier non autorisé par Windows.');
      return;
    }
    throw err;
  }
  assert.deepEqual(readPathMarker(bin), {marker, invalid: 'type'});
});

test('C25b — intégration : marqueur étranger, installation refusée et marqueur conservé', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  mkdirSync(env.bin, { recursive: true });
  writeFileSync(join(env.bin, 'ai-kit-path.json'), 'Mes notes\n');
  const result = runInstaller(['--runtime', compatibleRuntime()], env, 'oui\n');
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout + result.stderr, /Marqueur PATH étranger/);
  assert.equal(readFileSync(join(env.bin, 'ai-kit-path.json'), 'utf8'), 'Mes notes\n');
  assert.ok(!existsSync(join(env.bin, 'ai-kit')));
});

test('C25c — intégration : marqueur étranger, désinstallation conserve le PATH', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  mkdirSync(env.bin, { recursive: true });
  writeFileSync(join(env.bin, 'ai-kit-path.json'), JSON.stringify({ autre: 'contenu' }));
  const result = runInstaller(['--uninstall'], env, 'oui\n');
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout + result.stderr, /Conservé pour examen/);
  assert.equal(readFileSync(join(env.bin, 'ai-kit-path.json'), 'utf8'), JSON.stringify({ autre: 'contenu' }));
});

test('C26b — intégration : runtime explicite par variable AI_KIT_NODE', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  env.value.AI_KIT_NODE = compatibleRuntime();
  const result = runInstaller([], env, 'oui\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, new RegExp(quoteRegExp(compatibleRuntime())));
  assert.match(result.stdout, /Installation terminée/);
});

test('C26c — intégration : AI_KIT_NODE incompatible refusé', t => {
  const env = testEnv(t);
  const fake = join(env.bin, 'pas-node.txt');
  writeFileSync(fake, 'ce fichier n\'est pas Node\n');
  env.value.AI_KIT_NODE = fake;
  const result = runInstaller([], env, 'oui\n');
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout + result.stderr, /incompatible ou introuvable/);
  assert.ok(!existsSync(join(env.bin, 'ai-kit')));
});

test('C26 — intégration : désinstallation sans aucun runtime disponible', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  runInstaller(['--runtime', compatibleRuntime()], env, 'oui\n');
  const result = runInstaller(['--uninstall'], env, 'oui\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Désinstallation terminée/);
  assert.ok(!existsSync(join(env.bin, 'ai-kit')));
  assert.equal(existsSync(join(env.bin, 'ai-kit.cmd')), false);
});

function quoteRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function compatibleRuntime() {
  if (isCompatibleVersionLocal(process.versions.node)) return process.execPath;
  return discoverRuntime({ ...process.env, NVM_DIR: process.env.NVM_DIR || join(process.env.USERPROFILE || process.env.HOME || '', '.nvm') });
}
function isCompatibleVersionLocal(version) {
  const [major, minor] = String(version).split('.').map(Number);
  return major === 22 && minor >= 18;
}
function gitBash() {
  if (process.platform !== 'win32') return '/bin/bash';
  for (const p of ['C:\\Program Files\\Git\\bin\\bash.exe', 'C:\\Program Files\\Git\\usr\\bin\\bash.exe']) {
    if (existsSync(p)) return p;
  }
  return '';
}
function readOrNull(path) {
  try { return readFileSync(path, 'utf8'); } catch (err) { if (err.code === 'ENOENT') return null; throw err; }
}
function runInstaller(args, env, input) {
  const result = spawnSync(process.execPath, [installer, ...args], {
    env: env.value,
    input,
    encoding: 'utf8',
    timeout: 120000,
  });
  assert.ifError(result.error);
  return result;
}
function testEnv(t) {
  const home = mkdtempSync(join(tmpdir(), 'ai-kit-home-'));
  const bin = join(home, 'bin');
  mkdirSync(bin, { recursive: true });
  t.after(() => rmSync(home, {recursive: true, force: true}));
  const minimalPath = bin;
  const value = {
    ...process.env,
    AI_KIT_HOME: home,
    AI_KIT_BIN_DIR: bin,
    PATH: minimalPath,
    NVM_DIR: join(home, '.nvm'),
  };
  delete value.AI_KIT_NODE;
  return { home, bin, value, runtime: process.execPath };
}

test('PATH simulé : lecture refusée, doublon concurrent, type et retrait sélectif', () => {
  const entry = 'C:\\b';
  let current = {type: 'REG_SZ', data: 'perso;;' + entry};
  const writes = [];
  const run = args => {
    if (args[0] === 'query') return regOutput(current.type, current.data);
    writes.push(args);
    return {status: 1};
  };
  assert.throws(() => readUserPath(() => ({status: 1})), /Lecture/);
  assert.throws(() => readUserPath(() => ({status: 0, stdout: '{"type":"Binary","data":"x"}'})), /Type/);
  current.data += ';' + entry;
  assert.equal(removeUserPathEntry(entry, run), 'error');
  current.data = 'perso;;' + entry;
  assert.equal(writes.length, 0);
  assert.equal(removeUserPathEntry(entry, run), 'error');
  assert.equal(writes[0][writes[0].indexOf('/d') + 1], 'perso;');
  assert.equal(writes[0][writes[0].indexOf('/t') + 1], 'REG_SZ');
  current.data = '%PERSONNEL%';
  assert.equal(removeUserPathEntry(entry, run), 'absent');
  assert.equal(writes.length, 1);
});

test('un marqueur est associé au dossier et ne peut fournir une destination de retrait', t => {
  const {bin} = testEnv(t);
  const marker = join(bin, 'ai-kit-path.json');
  const valid = {entry: bin, type: 'REG_SZ', added: new Date().toISOString()};
  for (const change of [{entry: 'ailleurs'}, {type: 'REG_BINARY'}, {added: 'hier'},
    {marker: join(bin, 'personnel')}, {createdValue: 'oui'}]) {
    writeFileSync(marker, JSON.stringify({...valid, ...change}));
    assert.deepEqual(readPathMarker(bin), {marker, invalid: 'contenu'});
  }
});

test('prévalidation du retrait et conservation des lanceurs liés ou personnels', t => {
  const env = testEnv(t);
  const bash = join(env.bin, 'ai-kit');
  const cmd = join(env.bin, 'ai-kit.cmd');
  const content = serializeLauncher(launcherBashLines(process.execPath, 'cli'));
  writeFileSync(bash, content);
  writeFileSync(cmd, 'personnel');
  assert.equal(runInstaller(['--uninstall'], env, 'oui\n').status, 1);
  assert.equal(readFileSync(bash, 'utf8'), content);
  rmSync(cmd);
  linkSync(bash, cmd);
  assert.equal(runInstaller(['--uninstall'], env, 'oui\n').status, 1);
  rmSync(cmd);
  mkdirSync(cmd);
  assert.equal(runInstaller(['--uninstall'], env, 'oui\n').status, 1);
  rmSync(cmd, {recursive: true});
  assert.equal(runInstaller(['--uninstall'], env, '').status, 0);
  assert.equal(readFileSync(bash, 'utf8'), content);
});

test('un fichier personnel apparu après aperçu reste intact', {timeout: 20000}, async t => {
  const env = testEnv(t);
  const child = spawn(process.execPath, [installer, '--runtime', process.execPath], {env: env.value});
  t.after(() => child.kill());
  let output = '';
  for await (const chunk of child.stdout) {
    output += chunk;
    if (output.endsWith('[oui/non] ')) {
      writeFileSync(join(env.bin, 'ai-kit'), 'personnel', {flag: 'wx'});
      child.stdin.end('oui\n');
    }
  }
  const code = child.exitCode ?? (await once(child, 'close'))[0];
  assert.equal(code, 1, output);
  assert.equal(readFileSync(join(env.bin, 'ai-kit'), 'utf8'), 'personnel');
});

test('deux confirmations sur un tube, npm local simulé et fin de flux', t => {
  const env = testEnv(t);
  const clone = join(env.home, 'clone');
  mkdirSync(clone);
  copyFileSync(installer, join(clone, 'install.mjs'));
  const runtime = join(env.home, process.platform === 'win32' ? 'node.exe' : 'node');
  copyFileSync(process.execPath, runtime);
  const npm = join(env.home, 'node_modules/npm/bin');
  mkdirSync(npm, {recursive: true});
  writeFileSync(join(npm, 'npm-cli.js'), `
    const fs = require('node:fs');
    fs.writeFileSync('arguments.json', JSON.stringify(process.argv.slice(2)));
    fs.mkdirSync('node_modules/@clack/prompts', {recursive:true});
    fs.writeFileSync('node_modules/@clack/prompts/index.js', '');
  `);
  const run = input => spawnSync(process.execPath, [join(clone, 'install.mjs'), '--runtime', runtime],
    // Le poste de recette Windows multiplie la latence de chaque création de
    // processus (agent de sécurité) : la suite complète consomme la marge du
    // délai initial (mesuré ~11 s isolé). Aucun contrôle affaibli.
    {env: env.value, input, encoding: 'utf8', timeout: 30000});
  for (const input of ['oui\n', 'oui\noui\n']) {
    const result = run(input);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(readFileSync(join(clone, 'arguments.json'))),
      ['ci', '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund']);
    assert.equal(existsSync(join(env.bin, 'ai-kit')), input === 'oui\noui\n');
    rmSync(join(clone, 'node_modules'), {recursive: true});
  }
});

test('retrait Windows : une erreur registre conserve le marqueur et les lanceurs, la reprise notifie',
  {skip: process.platform !== 'win32' && 'intégration de la branche Windows, registre simulé'}, t => {
  const env = testEnv(t);
  const marker = join(env.bin, 'ai-kit-path.json');
  const launcher = join(env.bin, 'ai-kit.cmd');
  const notified = join(env.home, 'notification');
  const payload = JSON.stringify({entry: env.bin, type:'REG_SZ', added:new Date().toISOString(), createdValue:true});
  writeFileSync(marker, payload);
  writeFileSync(launcher, serializeLauncher(launcherCmdLines(process.execPath, installer), '\r\n'));
  // Remplacer tous les sous-processus de l’installateur avant son import.
  const preload = `
    import cp from 'node:child_process';
    import fs from 'node:fs';
    import {syncBuiltinESMExports} from 'node:module';
    let value = {type:'String',data:process.env.AI_KIT_BIN_DIR};
    cp.spawnSync = (exe, args) => {
      if (exe.endsWith('reg.exe') && args[0] === 'delete') {
        if (process.env.W4_FAIL === 'yes') return {status:1};
        value = null;
        return {status:0};
      }
      if (exe.endsWith('powershell.exe') && args.at(-1).includes('OpenSubKey')) return {status:0, stdout:JSON.stringify(value)};
      if (exe.endsWith('powershell.exe') && args.at(-1).includes('SendMessageTimeout')) {
        fs.writeFileSync(process.env.W4_NOTIFICATION, 'WM_SETTINGCHANGE');
        return {status:0};
      }
      throw Error('Appel inattendu');
    };
    syncBuiltinESMExports();`;
  const run = fail => spawnSync(process.execPath, ['--import', 'data:text/javascript,' + encodeURIComponent(preload),
    installer, '--uninstall'], {env:{...env.value, W4_FAIL:fail, W4_NOTIFICATION:notified}, input:'oui\noui\n', encoding:'utf8'});
  const failed = run('yes');
  assert.equal(failed.status, 1, failed.stderr);
  assert.equal(readFileSync(marker, 'utf8'), payload);
  assert.ok(existsSync(launcher));
  assert.ok(!existsSync(notified));
  const resumed = run('no');
  assert.equal(resumed.status, 0, resumed.stderr);
  assert.ok(!existsSync(marker) && !existsSync(launcher));
  assert.equal(readFileSync(notified, 'utf8'), 'WM_SETTINGCHANGE');
});

test('W4.2 — désinstallation sous un Node d’amorçage dont lstat rapporte st_dev nul (libuv 1.49)',
  {skip: process.platform !== 'win32' && 'intégration de la branche Windows, registre simulé'}, t => {
  const env = testEnv(t);
  // Prépare une installation historique : deux lanceurs gérés + marqueur valide.
  const prepare = ({home, bin}) => {
    writeFileSync(join(bin, 'ai-kit-path.json'),
      JSON.stringify({entry: bin, type: 'REG_SZ', added: new Date().toISOString()}));
    writeFileSync(join(bin, 'ai-kit.cmd'),
      serializeLauncher(launcherCmdLines(process.execPath, installer), '\r\n'));
    writeFileSync(join(bin, 'ai-kit'),
      serializeLauncher(launcherBashLines(process.execPath.replaceAll('\\', '/'), installer.replaceAll('\\', '/'))));
  };
  prepare(env);
  // Simuler, avant l'import de l'installateur, le défaut de libuv 1.49
  // (Node 22.13.1) : lstat rapporte st_dev = 0 alors que fstat sur le
  // descripteur ouvert rapporte le numéro de série du volume. Le registre et
  // la notification WM_SETTINGCHANGE sont simulés comme dans le test W4.
  // Le paramètre lstatSim permet de varier la simulation de st_dev.
  const regSim = `
    let value = {type:'String', data: process.env.W42_PATH};
    const trace = () => fs.writeFileSync(process.env.W42_TRACE, value === null ? 'null' : value.data);
    cp.spawnSync = (exe, args) => {
      if (exe.endsWith('reg.exe')) {
        if (args[0] === 'add') { value.data = args[args.indexOf('/d') + 1]; trace(); return {status: 0}; }
        if (args[0] === 'delete') { value = null; trace(); return {status: 0}; }
      }
      if (exe.endsWith('powershell.exe') && args.at(-1).includes('OpenSubKey')) return {status: 0, stdout: JSON.stringify(value)};
      if (exe.endsWith('powershell.exe') && args.at(-1).includes('SendMessageTimeout')) {
        fs.writeFileSync(process.env.W42_NOTIFICATION, 'WM_SETTINGCHANGE');
        return {status: 0};
      }
      throw Error('Appel inattendu');
    };`;
  const devToujoursNul = `
    const lstat = fs.lstatSync;
    fs.lstatSync = (path, options) => {
      const st = lstat(path, options);
      if (st && options?.bigint) st.dev = 0n;
      return st;
    };`;
  const preload = (lstatSim = devToujoursNul) => `
    import cp from 'node:child_process';
    import fs from 'node:fs';
    import {syncBuiltinESMExports} from 'node:module';
    ${lstatSim}
    ${regSim}
    syncBuiltinESMExports();`;
  const marker = join(env.bin, 'ai-kit-path.json');
  const notified = join(env.home, 'notification');
  const traced = join(env.home, 'trace-path');
  const personal = 'C:\\outils\\perso1;%AUTRE%';
  const run = (extra, input, lstatSim) => spawnSync(process.execPath,
    ['--import', 'data:text/javascript,' + encodeURIComponent(preload(lstatSim)), installer, '--uninstall'],
    {env: {...env.value, ...extra}, input, encoding: 'utf8'});
  const result = run({W42_PATH: personal + ';' + env.bin, W42_NOTIFICATION: notified, W42_TRACE: traced},
    'oui\noui\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Désinstallation terminée \(2 lanceur\(s\)\)/);
  assert.ok(!existsSync(join(env.bin, 'ai-kit')));
  assert.ok(!existsSync(join(env.bin, 'ai-kit.cmd')));
  assert.ok(!existsSync(marker));
  // Seule l'entrée du kit disparaît ; le type et les entrées personnelles sont préservés.
  assert.equal(readFileSync(traced, 'utf8'), personal);
  assert.equal(readFileSync(notified, 'utf8'), 'WM_SETTINGCHANGE');

  // Sans le second consentement, la désinstallation standard préserve le
  // marqueur et le PATH : aucun appel registre, aucune notification.
  const kept = testEnv(t);
  prepare(kept);
  const keptTrace = join(kept.home, 'trace-path');
  const standard = run({AI_KIT_HOME: kept.home, AI_KIT_BIN_DIR: kept.bin,
    W42_PATH: personal + ';' + kept.bin, W42_NOTIFICATION: join(kept.home, 'notification'),
    W42_TRACE: keptTrace}, 'oui\n');
  assert.equal(standard.status, 0, standard.stdout + standard.stderr);
  assert.ok(!existsSync(join(kept.bin, 'ai-kit')));
  assert.ok(!existsSync(join(kept.bin, 'ai-kit.cmd')));
  assert.ok(existsSync(join(kept.bin, 'ai-kit-path.json')));
  assert.match(standard.stdout, /Marqueur et entrée PATH conservés/);
  assert.ok(!existsSync(keptTrace));
  assert.ok(!existsSync(join(kept.home, 'notification')));

  // La neutralisation de dev n'ouvre pas le retrait à un fichier étranger.
  const other = testEnv(t);
  writeFileSync(join(other.bin, 'ai-kit'), 'Mes notes\n');
  const refused = run({AI_KIT_HOME: other.home, AI_KIT_BIN_DIR: other.bin,
    W42_PATH: 'C:\\perso', W42_NOTIFICATION: join(other.home, 'notification'),
    W42_TRACE: join(other.home, 'trace-path')}, 'oui\n');
  assert.equal(refused.status, 1, refused.stdout + refused.stderr);
  assert.match(refused.stdout + refused.stderr, /étranger|Retrait refusé/);
  assert.equal(readFileSync(join(other.bin, 'ai-kit'), 'utf8'), 'Mes notes\n');

  // La relecture lstat conserve dev : si la seconde lecture lstat d'un lanceur
  // géré rapporte un volume différent de l'aperçu, l'inspection doit échouer
  // même quand l'aperçu porte st_dev nul — seule la comparaison croisée
  // lstat/fstat neutralise dev. La divergence est forcée de façon déterministe
  // sur la seconde lecture de chaque lanceur (dev nul, puis 1n, puis de nouveau
  // nul pour que les relectures suivantes du flux restent cohérentes entre
  // elles) ; elle reste détectable aussi bien sous un libuv 1.49, où lstat
  // rapporte dev nul à chaque lecture, que sous un libuv sain. Le scénario
  // épingle la décision de conception, non un comportement observé.
  const devNulPuisEtranger = `
    const lstat = fs.lstatSync;
    const compte = new Map();
    fs.lstatSync = (path, options) => {
      const st = lstat(path, options);
      const cle = String(path);
      if (st && options?.bigint &&
          (cle.endsWith('ai-kit') || cle.endsWith('ai-kit.cmd'))) {
        const n = (compte.get(cle) ?? 0) + 1;
        compte.set(cle, n);
        st.dev = n === 2 ? 1n : 0n;
      }
      return st;
    };`;
  const divergent = testEnv(t);
  prepare(divergent);
  const echec = run({AI_KIT_HOME: divergent.home, AI_KIT_BIN_DIR: divergent.bin,
    W42_PATH: personal + ';' + divergent.bin, W42_NOTIFICATION: join(divergent.home, 'notification'),
    W42_TRACE: join(divergent.home, 'trace-path')}, 'oui\noui\n', devNulPuisEtranger);
  assert.equal(echec.status, 1, echec.stdout + echec.stderr);
  assert.match(echec.stdout + echec.stderr, /Destination changée/);
  // Rien n'est retiré : lanceurs et marqueur intacts, aucun appel registre,
  // aucune notification.
  assert.ok(existsSync(join(divergent.bin, 'ai-kit')));
  assert.ok(existsSync(join(divergent.bin, 'ai-kit.cmd')));
  assert.ok(existsSync(join(divergent.bin, 'ai-kit-path.json')));
  assert.ok(!existsSync(join(divergent.home, 'trace-path')));
  assert.ok(!existsSync(join(divergent.home, 'notification')));
});

test('reprise du nettoyage historique : lanceurs déjà retirés, marqueur seul',
  {skip: process.platform !== 'win32' && 'intégration de la branche Windows, registre simulé'}, t => {
  const env = testEnv(t);
  writeFileSync(join(env.bin, 'ai-kit-path.json'),
    JSON.stringify({entry: env.bin, type: 'REG_SZ', added: new Date().toISOString()}));
  const notified = join(env.home, 'notification');
  const traced = join(env.home, 'trace-path');
  const personal = 'C:\\outils\\perso1;%AUTRE%';
  const preload = `
    import cp from 'node:child_process';
    import fs from 'node:fs';
    import {syncBuiltinESMExports} from 'node:module';
    let value = {type:'String', data: process.env.W_PATH};
    const trace = () => fs.writeFileSync(process.env.W_TRACE, value === null ? 'null' : value.data);
    cp.spawnSync = (exe, args) => {
      if (exe.endsWith('reg.exe')) {
        if (args[0] === 'add') { value.data = args[args.indexOf('/d') + 1]; trace(); return {status: 0}; }
        if (args[0] === 'delete') { value = null; trace(); return {status: 0}; }
      }
      if (exe.endsWith('powershell.exe') && args.at(-1).includes('OpenSubKey')) return {status: 0, stdout: JSON.stringify(value)};
      if (exe.endsWith('powershell.exe') && args.at(-1).includes('SendMessageTimeout')) {
        fs.writeFileSync(process.env.W_NOTIFICATION, 'WM_SETTINGCHANGE');
        return {status: 0};
      }
      throw Error('Appel inattendu');
    };
    syncBuiltinESMExports();`;
  const run = input => spawnSync(process.execPath,
    ['--import', 'data:text/javascript,' + encodeURIComponent(preload), installer, '--uninstall'],
    {env: {...env.value, W_PATH: personal + ';' + env.bin, W_NOTIFICATION: notified, W_TRACE: traced},
      input, encoding: 'utf8'});
  // Sans accord, la reprise ne touche à rien.
  const refus = run('non\n');
  assert.equal(refus.status, 0, refus.stdout + refus.stderr);
  assert.match(refus.stdout, /Marqueur et PATH conservés\. Aucun retrait effectué\./);
  assert.ok(existsSync(join(env.bin, 'ai-kit-path.json')));
  assert.ok(!existsSync(traced));
  assert.ok(!existsSync(notified));
  // Avec accord, le marqueur seul suffit à retirer l'entrée PATH historique.
  const reprise = run('oui\n');
  assert.equal(reprise.status, 0, reprise.stdout + reprise.stderr);
  assert.match(reprise.stdout, /Désinstallation terminée \(0 lanceur\(s\)\)/);
  assert.ok(!existsSync(join(env.bin, 'ai-kit-path.json')));
  assert.equal(readFileSync(traced, 'utf8'), personal);
  assert.equal(readFileSync(notified, 'utf8'), 'WM_SETTINGCHANGE');
});

test('retrait PATH conservé quand le dossier sert des fichiers personnels',
  {skip: process.platform !== 'win32' && 'intégration de la branche Windows, registre simulé'}, t => {
  const env = testEnv(t);
  writeFileSync(join(env.bin, 'ai-kit-path.json'),
    JSON.stringify({entry: env.bin, type: 'REG_SZ', added: new Date().toISOString()}));
  writeFileSync(join(env.bin, 'ai-kit.cmd'),
    serializeLauncher(launcherCmdLines(process.execPath, installer), '\r\n'));
  writeFileSync(join(env.bin, 'mes-outils.cmd'), 'outil personnel\n');
  const notified = join(env.home, 'notification');
  const traced = join(env.home, 'trace-path');
  const personal = 'C:\\outils\\perso1;%AUTRE%';
  const preload = `
    import cp from 'node:child_process';
    import fs from 'node:fs';
    import {syncBuiltinESMExports} from 'node:module';
    let value = {type:'String', data: process.env.W_PATH};
    const trace = () => fs.writeFileSync(process.env.W_TRACE, value === null ? 'null' : value.data);
    cp.spawnSync = (exe, args) => {
      if (exe.endsWith('reg.exe')) {
        if (args[0] === 'add') { value.data = args[args.indexOf('/d') + 1]; trace(); return {status: 0}; }
        if (args[0] === 'delete') { value = null; trace(); return {status: 0}; }
      }
      if (exe.endsWith('powershell.exe') && args.at(-1).includes('OpenSubKey')) return {status: 0, stdout: JSON.stringify(value)};
      if (exe.endsWith('powershell.exe') && args.at(-1).includes('SendMessageTimeout')) {
        fs.writeFileSync(process.env.W_NOTIFICATION, 'WM_SETTINGCHANGE');
        return {status: 0};
      }
      throw Error('Appel inattendu');
    };
    syncBuiltinESMExports();`;
  const run = input => spawnSync(process.execPath,
    ['--import', 'data:text/javascript,' + encodeURIComponent(preload), installer, '--uninstall'],
    {env: {...env.value, W_PATH: personal + ';' + env.bin, W_NOTIFICATION: notified, W_TRACE: traced},
      input, encoding: 'utf8'});
  // Même avec les deux accords, l'entrée PATH reste en place.
  const bloque = run('oui\noui\n');
  assert.equal(bloque.status, 0, bloque.stdout + bloque.stderr);
  assert.match(bloque.stdout, /Entrée PATH également utilisée par : mes-outils\.cmd\./);
  assert.match(bloque.stdout, /Entrée PATH conservée : le dossier .* est également utilisé par mes-outils\.cmd\./);
  assert.ok(!existsSync(join(env.bin, 'ai-kit.cmd')));
  assert.ok(existsSync(join(env.bin, 'ai-kit-path.json')));
  assert.ok(existsSync(join(env.bin, 'mes-outils.cmd')));
  assert.ok(!existsSync(traced));
  assert.ok(!existsSync(notified));
  // Une fois l'obstacle personnel retiré, la reprise achève le nettoyage.
  rmSync(join(env.bin, 'mes-outils.cmd'));
  const reprise = run('oui\n');
  assert.equal(reprise.status, 0, reprise.stdout + reprise.stderr);
  assert.match(reprise.stdout, /Désinstallation terminée \(0 lanceur\(s\)\)/);
  assert.ok(!existsSync(join(env.bin, 'ai-kit-path.json')));
  assert.equal(readFileSync(traced, 'utf8'), personal);
  assert.equal(readFileSync(notified, 'utf8'), 'WM_SETTINGCHANGE');
});

test('reprise du nettoyage historique après un accord partiel : oui puis non',
  {skip: process.platform !== 'win32' && 'intégration de la branche Windows, registre simulé'}, t => {
  const env = testEnv(t);
  writeFileSync(join(env.bin, 'ai-kit-path.json'),
    JSON.stringify({entry: env.bin, type: 'REG_SZ', added: new Date().toISOString()}));
  writeFileSync(join(env.bin, 'ai-kit.cmd'),
    serializeLauncher(launcherCmdLines(process.execPath, installer), '\r\n'));
  writeFileSync(join(env.bin, 'ai-kit'),
    serializeLauncher(launcherBashLines(process.execPath.replaceAll('\\', '/'), installer.replaceAll('\\', '/'))));
  const notified = join(env.home, 'notification');
  const traced = join(env.home, 'trace-path');
  const personal = 'C:\\outils\\perso1;%AUTRE%';
  const preload = `
    import cp from 'node:child_process';
    import fs from 'node:fs';
    import {syncBuiltinESMExports} from 'node:module';
    let value = {type:'String', data: process.env.W_PATH};
    const trace = () => fs.writeFileSync(process.env.W_TRACE, value === null ? 'null' : value.data);
    cp.spawnSync = (exe, args) => {
      if (exe.endsWith('reg.exe')) {
        if (args[0] === 'add') { value.data = args[args.indexOf('/d') + 1]; trace(); return {status: 0}; }
        if (args[0] === 'delete') { value = null; trace(); return {status: 0}; }
      }
      if (exe.endsWith('powershell.exe') && args.at(-1).includes('OpenSubKey')) return {status: 0, stdout: JSON.stringify(value)};
      if (exe.endsWith('powershell.exe') && args.at(-1).includes('SendMessageTimeout')) {
        fs.writeFileSync(process.env.W_NOTIFICATION, 'WM_SETTINGCHANGE');
        return {status: 0};
      }
      throw Error('Appel inattendu');
    };
    syncBuiltinESMExports();`;
  const run = input => spawnSync(process.execPath,
    ['--import', 'data:text/javascript,' + encodeURIComponent(preload), installer, '--uninstall'],
    {env: {...env.value, W_PATH: personal + ';' + env.bin, W_NOTIFICATION: notified, W_TRACE: traced},
      input, encoding: 'utf8'});
  // Désinstallation avec oui puis non : lanceurs retirés, marqueur et PATH
  // conservés ; la seconde question recommande la conservation en cas de doute.
  const partiel = run('oui\nnon\n');
  assert.equal(partiel.status, 0, partiel.stdout + partiel.stderr);
  assert.match(partiel.stdout, /Désinstallation terminée \(2 lanceur\(s\)\)/);
  assert.match(partiel.stdout, /conservez cette entrée en cas de doute/i);
  assert.match(partiel.stdout, /Marqueur et entrée PATH conservés\./);
  assert.ok(!existsSync(join(env.bin, 'ai-kit')) && !existsSync(join(env.bin, 'ai-kit.cmd')));
  assert.ok(existsSync(join(env.bin, 'ai-kit-path.json')));
  assert.ok(!existsSync(traced));
  assert.ok(!existsSync(notified));
  // Reprise : une réponse vide vaut refus, la conservation reste la valeur par
  // défaut et rien n'est écrit.
  const vide = run('\n');
  assert.equal(vide.status, 0, vide.stdout + vide.stderr);
  assert.match(vide.stdout, /Marqueur et PATH conservés\. Aucun retrait effectué\./);
  assert.ok(existsSync(join(env.bin, 'ai-kit-path.json')));
  assert.ok(!existsSync(traced));
  assert.ok(!existsSync(notified));
  // La reprise avec accord achève le nettoyage historique.
  const reprise = run('oui\n');
  assert.equal(reprise.status, 0, reprise.stdout + reprise.stderr);
  assert.match(reprise.stdout, /Désinstallation terminée \(0 lanceur\(s\)\)/);
  assert.ok(!existsSync(join(env.bin, 'ai-kit-path.json')));
  assert.equal(readFileSync(traced, 'utf8'), personal);
  assert.equal(readFileSync(notified, 'utf8'), 'WM_SETTINGCHANGE');
});

test('le wrapper ignore le Node du projet et refuse un AI_KIT_NODE relatif', t => {
  const env = testEnv(t);
  const win = process.platform === 'win32';
  const project = join(env.home, 'projet');
  mkdirSync(project);
  const local = join(project, win ? 'node.exe' : 'node');
  writeFileSync(local, win ? 'témoin ordinaire' : '#!/bin/sh\nexit 71\n', {mode:0o700});
  const system = win ? join(process.env.SystemRoot, 'System32/cmd.exe') : '/bin/bash';
  const wrapper = join(kit, win ? 'install.cmd' : 'install.sh');
  const args = win ? ['/d', '/s', '/c', '""%W4_WRAPPER%" --help"'] : [wrapper, '--help'];
  const options = {cwd:project, encoding:'utf8', windowsVerbatimArguments:win, timeout:15000,
    env:{...env.value, W4_WRAPPER:wrapper, PATH:['.', project, dirname(process.execPath)].join(delimiter)}};
  const found = spawnSync(system, args, options);
  assert.equal(found.status, 0, found.stderr + found.stdout);
  assert.match(found.stdout, /Usage : install/);
  options.env.AI_KIT_NODE = win ? '.\\node.exe' : './node';
  const refused = spawnSync(system, args, options);
  assert.equal(refused.status, 1, refused.stderr + refused.stdout);
  assert.match(refused.stderr, /absolu/);
});

// W4.3 — Stabilisation du runtime de l'installation globale. Sur ce poste, le
// Node courant (22.13.1) est un Node d'amorçage : chaque installation passe
// déjà par la relance de main(), l'épinglage est donc exercé aux deux niveaux.
// Runtime mis à la portée de la découverte existante (NVM_DIR du test).
function copieNvm(env, version) {
  const bin = join(env.home, '.nvm', 'versions', 'node', version, 'bin');
  mkdirSync(bin, {recursive: true});
  const cible = join(bin, process.platform === 'win32' ? 'node.exe' : 'node');
  copyFileSync(compatibleRuntime(), cible);
  return cible;
}
// Runtime hors des emplacements de découverte (aucun PATH/NVM ne le voit).
function copieRuntime(base, name) {
  const dir = join(base, name);
  mkdirSync(dir, {recursive: true});
  const exe = join(dir, process.platform === 'win32' ? 'node.exe' : 'node');
  copyFileSync(compatibleRuntime(), exe);
  return exe;
}

test('W4.3 — installation neuve sans runtime explicite : découverte préservée', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  const dispo = copieNvm(env, 'v22.20.0');
  const result = runInstaller([], env, 'oui\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.doesNotMatch(result.stdout, /Runtime épinglé conservé/);
  assert.match(result.stdout, /Installation terminée/);
  const expected = realpathSync(dispo);
  const bash = readFileSync(join(env.bin, 'ai-kit'), 'utf8');
  assert.ok(recognizeManagedLauncher(bash));
  assert.ok(bash.includes(expected.replaceAll('\\', '/')), bash);
  if (process.platform === 'win32') {
    const cmd = readFileSync(join(env.bin, 'ai-kit.cmd'), 'utf8');
    assert.ok(recognizeManagedLauncher(cmd));
    assert.ok(cmd.includes(expected), cmd);
  }
});

test('W4.3 — réinstallation depuis un autre environnement : runtime épinglé conservé', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  const premier = copieNvm(env, 'v22.20.0');
  runInstaller([], env, 'oui\n');
  const before = readFileSync(join(env.bin, 'ai-kit'), 'utf8');
  const st = lstatSync(join(env.bin, 'ai-kit'), {bigint: true});
  // Second environnement (Git Bash contre PowerShell) : un autre runtime
  // compatible passe devant par le PATH, l'épinglage doit primer sur la
  // découverte. Le runtime épinglé reste un emplacement de découverte (NVM).
  const second = copieRuntime(env.home, 'second-env');
  env.value.PATH = dirname(second) + delimiter + env.bin;
  const result = runInstaller([], env, '');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Runtime épinglé conservé/);
  assert.match(result.stdout, /Installation déjà à jour/);
  assert.doesNotMatch(result.stdout, /Appliquer ces modifications/);
  assert.equal(readFileSync(join(env.bin, 'ai-kit'), 'utf8'), before);
  assert.equal(lstatSync(join(env.bin, 'ai-kit'), {bigint: true}).ino, st.ino);
  if (process.platform === 'win32') {
    const cmd = readFileSync(join(env.bin, 'ai-kit.cmd'), 'utf8');
    assert.ok(cmd.includes(premier), cmd);
  }
});

test('W4.3 — runtime épinglé hors des emplacements de découverte : choix explicite exigé', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  const premier = copieRuntime(env.home, 'premier');
  runInstaller(['--runtime', premier], env, 'oui\n');
  const before = readFileSync(join(env.bin, 'ai-kit'), 'utf8');
  const result = runInstaller([], env, '');
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout + result.stderr, /hors des emplacements de découverte/);
  assert.match(result.stdout + result.stderr, /--runtime/);
  assert.doesNotMatch(result.stdout + result.stderr, /Runtime épinglé conservé/);
  assert.equal(readFileSync(join(env.bin, 'ai-kit'), 'utf8'), before);
});

test('W4.3 — changement explicite de runtime : l\'épinglage cède', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  const premier = copieRuntime(env.home, 'premier');
  const second = copieRuntime(env.home, 'second');
  runInstaller(['--runtime', premier], env, 'oui\n');
  const result = runInstaller(['--runtime', second], env, 'oui\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.doesNotMatch(result.stdout, /Runtime épinglé conservé/);
  const bash = readFileSync(join(env.bin, 'ai-kit'), 'utf8');
  assert.ok(recognizeManagedLauncher(bash));
  assert.ok(bash.includes(second.replaceAll('\\', '/')), bash);
  const encore = runInstaller(['--runtime', second], env, '');
  assert.match(encore.stdout, /Installation déjà à jour/);
});

test('W4.3 — runtime épinglé devenu indisponible : nouvelle découverte', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  const premier = copieNvm(env, 'v22.20.0');
  runInstaller([], env, 'oui\n');
  rmSync(premier);
  const second = copieNvm(env, 'v22.19.0');
  const result = runInstaller([], env, 'oui\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Runtime épinglé indisponible ou incompatible/);
  const expected = realpathSync(second);
  const bash = readFileSync(join(env.bin, 'ai-kit'), 'utf8');
  assert.ok(recognizeManagedLauncher(bash));
  assert.ok(bash.includes(expected.replaceAll('\\', '/')), bash);
  assert.ok(!bash.includes(premier.replaceAll('\\', '/')), bash);
});

test('W4.3 — runtime épinglé devenu incompatible (fichier remplacé) : nouvelle découverte',
  { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  const premier = copieNvm(env, 'v22.20.0');
  runInstaller([], env, 'oui\n');
  // L'empreinte n'atteste que l'intégrité du lanceur, pas l'état du fichier
  // pointé : celui-ci doit encore se prouver un Node compatible.
  writeFileSync(premier, 'ce fichier n\'est plus Node\n');
  copieNvm(env, 'v22.19.0');
  const result = runInstaller([], env, 'oui\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Runtime épinglé indisponible ou incompatible/);
  const bash = readFileSync(join(env.bin, 'ai-kit'), 'utf8');
  assert.ok(!bash.includes(premier.replaceAll('\\', '/')), bash);
});

test('W4.3 — lanceurs divergents : refus sûr, aucun remplacement', { skip: process.platform !== 'win32' || !compatibleRuntime() }, t => {
  const env = testEnv(t);
  const premier = copieRuntime(env.home, 'premier');
  const second = copieRuntime(env.home, 'second');
  runInstaller(['--runtime', premier], env, 'oui\n');
  const cmd = join(env.bin, 'ai-kit.cmd');
  writeFileSync(cmd, serializeLauncher(launcherCmdLines(second, join(kit, 'src', 'cli.mjs')), '\r\n'));
  const bashBefore = readFileSync(join(env.bin, 'ai-kit'), 'utf8');
  const cmdBefore = readFileSync(cmd, 'utf8');
  const result = runInstaller([], env, 'oui\n');
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout + result.stderr, /divergents/);
  assert.match(result.stdout + result.stderr, new RegExp(quoteRegExp(premier)));
  assert.match(result.stdout + result.stderr, new RegExp(quoteRegExp(second)));
  assert.equal(readFileSync(join(env.bin, 'ai-kit'), 'utf8'), bashBefore);
  assert.equal(readFileSync(cmd, 'utf8'), cmdBefore);
});

test('W4.3 — lanceur altéré sans runtime explicite : refus, épinglage ignoré', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  copieNvm(env, 'v22.20.0');
  runInstaller([], env, 'oui\n');
  const target = join(env.bin, 'ai-kit');
  writeFileSync(target, readFileSync(target, 'utf8').replace('exit 1', 'exit 7'));
  const before = readFileSync(target, 'utf8');
  const result = runInstaller([], env, 'oui\n');
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout + result.stderr, /n'a pas été créé par ce kit/);
  assert.equal(readFileSync(target, 'utf8'), before);
});

test('W4.3 — amorçage avec un Node incompatible : relance sur le runtime épinglé', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  const premier = copieNvm(env, 'v22.20.0');
  runInstaller([], env, 'oui\n');
  const before = readFileSync(join(env.bin, 'ai-kit'), 'utf8');
  // Sans réutilisation de l'épinglage, la découverte choisirait l'autre runtime.
  const second = copieRuntime(env.home, 'second-env');
  env.value.PATH = dirname(second) + delimiter + env.bin;
  // process.versions est configurable mais non inscriptible : la simulation
  // d'un Node d'amorçage antérieur passe par une redéfinition explicite.
  const preload = 'Object.defineProperty(process.versions,"node",{value:"20.15.0"});';
  const result = spawnSync(process.execPath,
    ['--import', 'data:text/javascript,' + encodeURIComponent(preload), installer],
    { env: env.value, input: '', encoding: 'utf8', timeout: 120000 });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stderr, /Node 20\.15\.0 détecté pour l'amorçage\. Relance via/);
  assert.match(result.stderr, new RegExp(quoteRegExp(premier)));
  assert.match(result.stdout, /Installation déjà à jour/);
  assert.equal(readFileSync(join(env.bin, 'ai-kit'), 'utf8'), before);
});

test('W4.3 — chemin cmd avec % doublé : décodage relu et réinstallation idempotente',
  { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  // Runtime légitime sous un répertoire dont le nom contient un % littéral,
  // mis à la portée de la découverte via le PATH du test.
  const dir = join(env.home, 'runt%PC%ime');
  mkdirSync(dir, {recursive: true});
  const runtime = join(dir, process.platform === 'win32' ? 'node.exe' : 'node');
  copyFileSync(compatibleRuntime(), runtime);
  env.value.PATH = dir + delimiter + env.bin;
  const result = runInstaller([], env, 'oui\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  if (process.platform === 'win32') {
    const cmd = readFileSync(join(env.bin, 'ai-kit.cmd'), 'utf8');
    assert.ok(cmd.includes('%%'), 'le % du chemin doit être doublé dans le lanceur cmd');
    const encore = runInstaller([], env, '');
    assert.equal(encore.status, 0, encore.stdout + encore.stderr);
    // Un décodage faux du %% relu rendrait le chemin introuvable et
    // déclencherait une réécriture : la réinstallation doit rester à jour.
    assert.match(encore.stdout, /Runtime épinglé conservé/);
    assert.match(encore.stdout, /Installation déjà à jour/);
    assert.equal(readFileSync(join(env.bin, 'ai-kit.cmd'), 'utf8'), cmd);
  }
});

// Témoin d'exécution : binaire compilé localement avec le compilateur C# du
// Framework (composant Windows), qui écrit un fichier marqueur à chaque
// lancement, quelles que soient ses arguments, puis sort avec 0.
function compilerTemoin(t, dir) {
  const csc = ['C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe',
    'C:\\Windows\\Microsoft.NET\\Framework\\v4.0.30319\\csc.exe'].find(existsSync);
  if (!csc) { t.diagnostic('csc.exe introuvable : témoin d\'exécution indisponible.'); return null; }
  writeFileSync(join(dir, 'temoin.cs'), [
    'class Temoin {',
    '  static int Main() {',
    '    System.IO.File.WriteAllText(',
    '      System.Environment.GetEnvironmentVariable("W43_MARQUE"), "exec");',
    '    return 0;',
    '  }',
    '}',
  ].join('\r\n'));
  const out = join(dir, 'temoin.exe');
  const r = spawnSync(csc, ['/nologo', '/out:' + out, join(dir, 'temoin.cs')],
    { encoding: 'utf8', timeout: 60000, windowsHide: true });
  if (r.status !== 0) { t.diagnostic('Compilation du témoin impossible : ' + r.stdout + r.stderr); return null; }
  return out;
}

test('W4.3 — lanceur forgé (empreinte recalculée) : exécution seulement aux emplacements de découverte',
  { skip: !compatibleRuntime() || process.platform !== 'win32' }, t => {
  const env = testEnv(t);
  const premier = copieNvm(env, 'v22.20.0');
  runInstaller([], env, 'oui\n');
  const temoin = compilerTemoin(t, env.home);
  if (!temoin) { t.skip('csc.exe indisponible : témoin non compilé.'); return; }
  const bash = join(env.bin, 'ai-kit');
  const cmd = join(env.bin, 'ai-kit.cmd');
  // Forgé : format v2 du kit, empreinte sha256 recalculée — elle n'atteste pas
  // l'auteur. Le chemin épinglé ne doit être exécuté (même par la sonde) que
  // s'il correspond à un emplacement de découverte existant.
  const forge = runtime => {
    writeFileSync(bash, serializeLauncher(launcherBashLines(
      runtime.replaceAll('\\', '/'), join(kit, 'src', 'cli.mjs'))));
    writeFileSync(cmd, serializeLauncher(launcherCmdLines(runtime, join(kit, 'src', 'cli.mjs')), '\r\n'));
  };
  const intacts = () => [readFileSync(bash, 'utf8'), readFileSync(cmd, 'utf8')];
  forge(temoin);
  const avantForge = intacts();
  const marque = join(env.home, 'marque-temoin');
  env.value.W43_MARQUE = marque;
  const refus = runInstaller([], env, 'oui\n');
  assert.equal(refus.status, 1, refus.stdout + refus.stderr);
  assert.match(refus.stdout + refus.stderr, /hors des emplacements de découverte/);
  assert.match(refus.stdout + refus.stderr, /--runtime/);
  assert.deepEqual(intacts(), avantForge);
  // Absence d'exécution prouvée par le témoin : ni adoption, ni sonde.
  assert.ok(!existsSync(marque), 'le runtime hors découverte ne doit pas être exécuté');
  // Contre-épreuve : le même témoin, copié sous le nom node.exe dans un
  // répertoire ajouté au PATH du test, devient un candidat de découverte —
  // la sonde existante s'exécute alors (marqueur présent) mais un binaire qui
  // ignore la sonde reste rejeté, et le lanceur forgé n'est pas adopté.
  rmSync(premier, {force: true});
  const dirTemoin = join(env.home, 'dans-path');
  mkdirSync(dirTemoin);
  const temoinPath = join(dirTemoin, process.platform === 'win32' ? 'node.exe' : 'node');
  copyFileSync(temoin, temoinPath);
  env.value.PATH = dirTemoin + delimiter + env.value.PATH;
  forge(temoinPath);
  const avantForge2 = intacts();
  const marque2 = join(env.home, 'marque-temoin-2');
  env.value.W43_MARQUE = marque2;
  const sonde = runInstaller([], env, 'oui\n');
  assert.equal(sonde.status, 1, sonde.stdout + sonde.stderr);
  assert.ok(existsSync(marque2), 'un candidat de découverte est sondé comme les autres');
  assert.deepEqual(intacts(), avantForge2);
});
