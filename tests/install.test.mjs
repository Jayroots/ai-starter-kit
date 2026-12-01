import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { chmodSync, copyFileSync, cpSync, existsSync, lstatSync, linkSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync,
  writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import {
  appendPathEntry, applyUserPathAdd, discoverRuntime, expandEnvRefs, findRuntimeCandidates,
  isCompatibleVersion, launcherBashLines, launcherCmdLines, pathHasEntry,
  planUserPath, readPathMarker, readUserPath, recognizeManagedLauncher, removePathEntry,
  removeUserPathEntry, serializeLauncher, writeUserPath,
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

test('C06 — fusion du PATH utilisateur : dédoublonnage et expansion', () => {
  const env = { USERPROFILE: 'C:\\Users\\dev' };
  const entry = '%USERPROFILE%\\.local\\bin';
  const existing = '%USERPROFILE%\\AppData\\Local\\Microsoft\\WindowsApps;C:\\tools';
  assert.equal(pathHasEntry(existing, entry, env), false);
  const merged = appendPathEntry(existing, entry);
  assert.equal(merged, `${existing};${entry}`);
  assert.equal(pathHasEntry(merged, entry, env), true);
  assert.equal(pathHasEntry(merged, 'c:\\users\\dev\\.local\\bin\\', env), true);
  assert.equal(appendPathEntry('', entry), entry);
  assert.equal(appendPathEntry('a;', entry), `a;;${entry}`);
});

test('C07 — retrait du PATH : seule l\'entrée du kit disparaît', () => {
  const env = { USERPROFILE: 'C:\\Users\\dev' };
  const entry = '%USERPROFILE%\\.local\\bin';
  const data = 'C:\\tools;%USERPROFILE%\\.local\\bin;other';
  assert.equal(removePathEntry(data, entry), 'C:\\tools;other');
  assert.equal(removePathEntry('C:\\TOOLS;keep', 'C:\\TOOLS'), 'keep');
  assert.equal(removePathEntry('%USERPROFILE%\\.local\\bin', 'c:\\users\\dev\\.local\\bin'), '%USERPROFILE%\\.local\\bin');
});

test('C08 — registre utilisateur simulé : plan, ajout, retrait', () => {
  let current = { type: 'REG_EXPAND_SZ', data: '%USERPROFILE%\\AppData\\Local\\Microsoft\\WindowsApps' };
  const run = (args) => {
    if (args[0] === 'query') return regOutput(current.type, current.data);
    if (args[0] === 'add') {
      const type = args[args.indexOf('/t') + 1];
      const data = args[args.indexOf('/d') + 1];
      current = { type, data };
      return { status: 0, stdout: '', stderr: '' };
    }
    if (args[0] === 'delete') { current = null; return { status: 0, stdout: '', stderr: '' }; }
    return { status: 1, stdout: '', stderr: '' };
  };
  const read = () => (current ? readUserPath(run) : null);
  assert.ok(read());
  assert.equal(read().type, 'REG_EXPAND_SZ');
  const bin = 'C:\\Users\\dev\\.local\\bin';
  const plan = planUserPath(bin, run);
  assert.deepEqual(plan, { needed: true, type: 'REG_EXPAND_SZ' });
  assert.deepEqual(planUserPath(bin, run), plan);
  assert.equal(writeUserPath(plan.type, appendPathEntry(read().data, bin), run), true);
  const planAfter = planUserPath(bin, run);
  assert.equal(planAfter.needed, false);
  assert.equal(removeUserPathEntry(bin, run), 'removed');
  assert.equal(pathHasEntry(read().data, bin), false);
});

test('C09 — registre simulé : préservation du type et des variables', () => {
  let current = { type: 'REG_EXPAND_SZ', data: '%USERPROFILE%\\bin;%OTHER%\\x' };
  const run = (args) => {
    if (args[0] === 'query') return current ? regOutput(current.type, current.data) : {status: 0, stdout: 'null'};
    if (args[0] === 'add') {
      current = { type: args[args.indexOf('/t') + 1], data: args[args.indexOf('/d') + 1] };
      return { status: 0, stdout: '', stderr: '' };
    }
    return { status: 1, stdout: '', stderr: '' };
  };
  writeUserPath('REG_SZ', 'x', run);
  assert.equal(current.type, 'REG_SZ');
  const data = 'a;%USERPROFILE%\\bin';
  assert.ok(expandEnvRefs(data, { USERPROFILE: 'C:\\u' }).includes('C:\\u\\bin'));
});

test('C10 — intégration : installation complète sans Node PATH, runtime explicite', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  const result = runInstaller(['--runtime', compatibleRuntime(), '--no-path'], env, 'oui\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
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
  runInstaller(['--runtime', compatibleRuntime(), '--no-path'], env, 'oui\n');
  const before = readFileSync(join(env.bin, 'ai-kit'), 'utf8');
  const st = lstatSync(join(env.bin, 'ai-kit'), {bigint: true});
  const result = runInstaller(['--runtime', compatibleRuntime(), '--no-path'], env, 'oui\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /= /);
  assert.equal(lstatSync(join(env.bin, 'ai-kit'), {bigint: true}).ctimeNs, st.ctimeNs);
  assert.equal(lstatSync(join(env.bin, 'ai-kit'), {bigint: true}).ino, st.ino);
  assert.equal(readFileSync(join(env.bin, 'ai-kit'), 'utf8'), before);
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
  const result = runInstaller(['--runtime', compatibleRuntime(), '--no-path'], env, 'oui\n');
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout + result.stderr, /n'a pas été créé par ce kit/);
  assert.equal(readFileSync(join(env.bin, 'ai-kit'), 'utf8'), 'Mes notes\n');
});

test('C14 — intégration : lanceur géré altéré refusé', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  runInstaller(['--runtime', compatibleRuntime(), '--no-path'], env, 'oui\n');
  const target = join(env.bin, 'ai-kit');
  writeFileSync(target, readFileSync(target, 'utf8').replace('exit 1', 'exit 7'));
  const result = runInstaller(['--runtime', compatibleRuntime(), '--no-path'], env, 'oui\n');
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
  const result = runInstaller(['--runtime', runtime, '--no-path'], env, 'oui\n');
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
  const result = runInstaller(['--runtime', runtime, '--no-path'], env, 'oui\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /historique/);
  assert.equal(recognizeManagedLauncher(readFileSync(join(env.bin, 'ai-kit'), 'utf8')).version, 2);
});

test('C16 — intégration : désinstallation sélective', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  runInstaller(['--runtime', compatibleRuntime(), '--no-path'], env, 'oui\n');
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
  for (const input of ['', '\n', 'non\n', 'OUI\n', 'oui']) {
    const result = runInstaller(['--runtime', compatibleRuntime(), '--no-path'], env, input);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /annulée|Aucune modification/);
    assert.ok(!existsSync(join(env.bin, 'ai-kit')));
  }
});

test('C18b — intégration : sortie spontanée, stdin resté ouvert', { skip: !compatibleRuntime(), timeout: 120000 }, async t => {
  const env = testEnv(t);
  const child = spawn(process.execPath, [installer, '--runtime', compatibleRuntime(), '--no-path'],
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
  runInstaller(['--runtime', compatibleRuntime(), '--no-path'], env, 'oui\n');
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
  runInstaller(['--runtime', compatibleRuntime(), '--no-path'], env, 'oui\n');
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
  runInstaller(['--runtime', compatibleRuntime(), '--no-path'], env, 'oui\n');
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
  cpSync(join(kit, 'src'), join(weird, 'src'), { recursive: true });
  cpSync(join(kit, 'catalog'), join(weird, 'catalog'), { recursive: true });
  cpSync(join(kit, 'templates'), join(weird, 'templates'), { recursive: true });
  cpSync(join(kit, 'package.json'), join(weird, 'package.json'));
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

test('C24 — échec partiel registre/marqueur : retour arrière du registre', () => {
  let current = { type: 'REG_EXPAND_SZ', data: 'C:\\tools;%USERPROFILE%\\bin' };
  const run = (args) => {
    if (args[0] === 'query') return current ? regOutput(current.type, current.data) : {status: 0, stdout: 'null'};
    if (args[0] === 'add') {
      current = { type: args[args.indexOf('/t') + 1], data: args[args.indexOf('/d') + 1] };
      return { status: 0, stdout: '', stderr: '' };
    }
    if (args[0] === 'delete') { current = null; return { status: 0, stdout: '', stderr: '' }; }
    return { status: 1, stdout: '', stderr: '' };
  };
  const bin = 'C:\\Users\\dev\\.local\\bin';
  const outcome = applyUserPathAdd(bin, 'REG_EXPAND_SZ', run, () => {
    throw new Error('disque plein simulé');
  });
  assert.equal(outcome.added, false);
  assert.equal(outcome.rollbackFailed, false);
  assert.deepEqual(current, { type: 'REG_EXPAND_SZ', data: 'C:\\tools;%USERPROFILE%\\bin' });
  assert.ok(!existsSync(join(bin, 'ai-kit-path.json')));
});

test('C24b — échec partiel sans valeur antérieure : suppression de la valeur créée', () => {
  let current = null;
  const run = (args) => {
    if (args[0] === 'query') return current ? regOutput(current.type, current.data) : {status: 0, stdout: 'null'};
    if (args[0] === 'add') {
      current = { type: args[args.indexOf('/t') + 1], data: args[args.indexOf('/d') + 1] };
      return { status: 0, stdout: '', stderr: '' };
    }
    if (args[0] === 'delete') { current = null; return { status: 0, stdout: '', stderr: '' }; }
    return { status: 1, stdout: '', stderr: '' };
  };
  const outcome = applyUserPathAdd('C:\\b', 'REG_EXPAND_SZ', run, () => { throw new Error('échec'); });
  assert.equal(outcome.added, false);
  assert.equal(current, null);
});

test('C24c — échec de retour arrière signalé', () => {
  let current = { type: 'REG_SZ', data: 'C:\\tools' };
  let adds = 0;
  const run = (args) => {
    if (args[0] === 'query') return current ? regOutput(current.type, current.data) : {status: 0, stdout: 'null'};
    if (args[0] === 'add') {
      if (++adds > 1) return { status: 1, stdout: '', stderr: 'refusé' };
      current = { type: args[args.indexOf('/t') + 1], data: args[args.indexOf('/d') + 1] };
      return { status: 0, stdout: '', stderr: '' };
    }
    return { status: 1, stdout: '', stderr: 'refusé' };
  };
  const outcome = applyUserPathAdd('C:\\b', 'REG_SZ', run, () => { throw new Error('échec'); });
  assert.equal(outcome.added, false);
  assert.equal(outcome.rollbackFailed, true);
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
  const result = runInstaller(['--runtime', compatibleRuntime(), '--no-path'], env, 'oui\n');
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
  const result = runInstaller(['--no-path'], env, 'oui\n');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, new RegExp(quoteRegExp(compatibleRuntime())));
  assert.match(result.stdout, /Installation terminée/);
});

test('C26c — intégration : AI_KIT_NODE incompatible refusé', t => {
  const env = testEnv(t);
  const fake = join(env.bin, 'pas-node.txt');
  writeFileSync(fake, 'ce fichier n\'est pas Node\n');
  env.value.AI_KIT_NODE = fake;
  const result = runInstaller(['--no-path'], env, 'oui\n');
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout + result.stderr, /incompatible ou introuvable/);
  assert.ok(!existsSync(join(env.bin, 'ai-kit')));
});

test('C26 — intégration : désinstallation sans aucun runtime disponible', { skip: !compatibleRuntime() }, t => {
  const env = testEnv(t);
  runInstaller(['--runtime', compatibleRuntime(), '--no-path'], env, 'oui\n');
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
    if (args[0] === 'query') return args[1].startsWith('HKLM') ? {status: 0, stdout: 'null'}
      : regOutput(current.type, current.data);
    writes.push(args);
    return {status: 1};
  };
  assert.throws(() => planUserPath(entry, () => ({status: 1})), /Lecture/);
  assert.throws(() => readUserPath(() => ({status: 0, stdout: '{"type":"Binary","data":"x"}'})), /Type/);
  assert.deepEqual(applyUserPathAdd(entry, 'REG_EXPAND_SZ', run), {added: false, alreadyPresent: true});
  assert.equal(writes.length, 0);
  assert.equal(removeUserPathEntry(entry, run), 'error');
  assert.equal(writes[0][writes[0].indexOf('/d') + 1], 'perso;');
  assert.equal(writes[0][writes[0].indexOf('/t') + 1], 'REG_SZ');
  current.data = '%PERSONNEL%';
  assert.equal(removeUserPathEntry(entry, run), 'absent');
  assert.equal(writes.length, 1);
});

test('un échec du marqueur conserve une modification concurrente du registre', () => {
  const entry = 'C:\\kit';
  let value = 'perso';
  let writes = 0;
  const run = args => {
    if (args[0] === 'query') return regOutput('REG_SZ', value);
    value = args[args.indexOf('/d') + 1];
    writes++;
    return {status: 0};
  };
  const outcome = applyUserPathAdd(entry, 'REG_EXPAND_SZ', run, () => {
    value += ';autre';
    throw Error('marqueur indisponible');
  });
  assert.deepEqual(outcome, {added: false, rollbackFailed: true});
  assert.equal(writes, 1);
  assert.equal(value, 'perso;C:\\kit;autre');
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
  const child = spawn(process.execPath, [installer, '--no-path', '--runtime', process.execPath], {env: env.value});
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
  const run = input => spawnSync(process.execPath, [join(clone, 'install.mjs'), '--runtime', runtime, '--no-path'],
    {env: env.value, input, encoding: 'utf8', timeout: 15000});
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
    installer, '--uninstall'], {env:{...env.value, W4_FAIL:fail, W4_NOTIFICATION:notified}, input:'oui\n', encoding:'utf8'});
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
