import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync, spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, readdirSync, lstatSync, rmSync,
  unlinkSync, symlinkSync, readlinkSync, renameSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const kit = fileURLToPath(new URL('../', import.meta.url));
const cli = join(kit, 'src/cli.ts');
const meta = '.ai-starter-kit';
const manifest = meta + '/manifest.json';
const template = () => readFileSync(join(kit, 'templates/AGENTS.md'), 'utf8');

function fixture(t, files = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'kit-lot01-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [path, data] of Object.entries(files)) {
    mkdirSync(resolve(dir, path, '..'), { recursive: true });
    writeFileSync(join(dir, path), data);
  }
  return dir;
}

function snapshot(dir) {
  const entries = [];
  function visit(relative) {
    for (const name of readdirSync(join(dir, relative)).sort()) {
      const path = join(relative, name);
      const full = join(dir, path);
      const st = lstatSync(full);
      if (st.isDirectory()) {
        entries.push([path, 'dir']);
        visit(path);
      } else if (st.isFile()) entries.push([path, readFileSync(full).toString('hex')]);
      else if (st.isSymbolicLink()) entries.push([path, 'link', readlinkSync(full)]);
      else entries.push([path, 'special']);
    }
  }
  visit('');
  return entries;
}

function run(args, code = 0, input = '', nodeArgs = []) {
  const result = spawnSync(process.execPath, [...nodeArgs, cli, ...args], {input, encoding: 'utf8', timeout: 10000});
  assert.ifError(result.error);
  const output = result.stdout + result.stderr;
  assert.equal(result.status, code, output);
  return output;
}
const command = (op, dir, ...flags) => [op, '--target', dir, ...flags];

test('A16 — aide et erreurs de syntaxe', t => {
  const dir = fixture(t);
  assert.match(run(['--help']), /init.*--target/s);
  for (const args of [[], ['init'], ['autre'], ['doctor', '--target'], ['init', '--target', ''],
    command('init', dir, '--yes'), command('doctor', dir, '--dry-run'),
    command('init', dir, '--target', dir)]) {
    assert.match(run(args, 2), /Usage/);
  }
  assert.match(run(command('init', join(dir, 'absent')), 1), /cible|ENOENT/i);
  assert.deepEqual(snapshot(dir), []);
});

const react = { 'package.json': '{"name":"demo-react"}\n', 'src/App.tsx': 'export const App = () => null;\n' };
test('A01/A02 — aperçu exact puis refus, entrée interrompue et EOF', t => {
  const dir = fixture(t, react);
  const before = snapshot(dir);
  const preview = run(command('init', dir, '--dry-run'));
  assert.ok(preview.includes(template()));
  assert.ok(preview.includes(manifest));
  assert.deepEqual(snapshot(dir), before);
  for (const input of ['', '\n', 'non\n', 'oui']) {
    assert.match(run(command('init', dir), 0, input), /annulée/);
    assert.deepEqual(snapshot(dir), before);
  }
});

test('A05/A06 — instructions et skill personnels, même à contenu identique', t => {
  for (const instructions of ['Conventions Spring\n', template()]) {
    const dir = fixture(t, {
      'pom.xml': '<project/>', 'AGENTS.md': instructions,
      '.agents/skills/java/SKILL.md': '---\nname: java\n---\n'
    });
    const before = snapshot(dir);
    for (const op of ['init', 'uninstall', 'doctor']) {
      assert.match(run(command(op, dir), op === 'doctor' ? 0 : 1, 'oui\n'), /personnel non raccordé.*lot 02/i);
      assert.deepEqual(snapshot(dir), before);
    }
  }
});

function install(dir) {
  return run(command('init', dir), 0, 'oui\n');
}

test('A03/A04 — création exclusive et réinstallation sans réécriture', t => {
  const dir = fixture(t, react);
  install(dir);
  assert.deepEqual(readdirSync(dir).sort(), [meta, 'AGENTS.md', 'package.json', 'src']);
  assert.deepEqual(readdirSync(join(dir, meta)), ['manifest.json']);
  assert.equal(readFileSync(join(dir, 'AGENTS.md'), 'utf8'), template());
  const info = JSON.parse(readFileSync(join(dir, manifest)));
  assert.equal(info.state, 'installed');
  assert.deepEqual(info.resources, [{path: 'AGENTS.md', source: 'templates/AGENTS.md',
    sha256: createHash('sha256').update(template()).digest('hex')}]);
  const before = snapshot(dir);
  const changed = () => ['AGENTS.md', manifest].map(p => lstatSync(join(dir, p), { bigint: true }).ctimeNs);
  const timestamps = changed();
  assert.match(install(dir), /intact/);
  assert.deepEqual(snapshot(dir), before);
  assert.deepEqual(changed(), timestamps);
});

test('A07/A08 — diagnostic en lecture seule, retrait réversible du pilote React', t => {
  const dir = fixture(t, react);
  const before = snapshot(dir);
  assert.match(run(command('doctor', dir)), /non installé/);
  assert.deepEqual(snapshot(dir), before);
  install(dir);
  const installed = snapshot(dir);
  assert.match(run(command('doctor', dir)), /intact/);
  const preview = run(command('uninstall', dir, '--dry-run'));
  assert.match(preview, /Retirer AGENTS.md/);
  assert.match(preview, /identique.*indétectable/);
  assert.deepEqual(snapshot(dir), installed);
  assert.match(run(command('uninstall', dir), 0, 'non\n'), /annulée/);
  assert.deepEqual(snapshot(dir), installed);
  run(command('uninstall', dir), 0, 'oui\n');
  assert.deepEqual(snapshot(dir), before);
});

test('A07/A09/A10 — divergence, absence et ajout personnel conservés', t => {
  for (const issue of ['divergent', 'manquant', 'conflit']) {
    const dir = fixture(t);
    install(dir);
    if (issue === 'divergent') writeFileSync(join(dir, 'AGENTS.md'), 'Notes privées\n');
    if (issue === 'manquant') unlinkSync(join(dir, 'AGENTS.md'));
    if (issue === 'conflit') writeFileSync(join(dir, meta, 'notes.txt'), 'à conserver');
    const before = snapshot(dir);
    for (const op of ['doctor', 'uninstall', 'init']) {
      const out = run(command(op, dir), 1, 'oui\n');
      assert.ok(out.includes(issue), out);
      if (issue === 'conflit') assert.ok(out.includes(meta + '/notes.txt'));
      assert.deepEqual(snapshot(dir), before);
    }
  }
});

test('A11 — racines protégées, parents et destinations liés', t => {
  const dir = fixture(t);
  const outside = fixture(t, { 'AGENTS.md': 'privé' });
  symlinkSync(outside, join(dir, 'alias'), 'dir');
  for (const target of [kit, join(kit, 'docs'), resolve(kit, '..'), homedir(), resolve('/'), tmpdir(),
    join(dir, 'alias'), join(dir, 'alias') + '/..']) {
    assert.match(run(command('init', target, '--dry-run'), 1), /protégée|liée|lié/);
  }
  const before = snapshot(outside);
  for (const dest of ['AGENTS.md', meta, manifest]) {
    const project = fixture(t);
    if (dest === manifest) mkdirSync(join(project, meta));
    const folder = dest === meta;
    symlinkSync(folder ? outside : join(outside, 'AGENTS.md'), join(project, dest), folder ? 'dir' : 'file');
    const initial = snapshot(project);
    for (const op of ['init', 'uninstall', 'doctor']) {
      assert.match(run(command(op, project), 1, 'oui\n'), /liée/);
      assert.deepEqual(snapshot(project), initial);
      assert.deepEqual(snapshot(outside), before);
    }
  }
});

test('A12 — état réservé, ancien, altéré ou chemin injecté', t => {
  const dir = fixture(t);
  const outside = fixture(t, { sentinel: 'conserver' });
  install(dir);
  const valid = JSON.parse(readFileSync(join(dir, manifest)));
  const encode = info => JSON.stringify(info, null, 2) + '\n';
  const variants = [
    '{', encode({...valid, format: 0}), encode({...valid, kitVersion: '0.0.1'}),
    encode({...valid, resources: [{...valid.resources[0], path: join(outside, 'sentinel')}]}),
    encode({...valid, resources: [{...valid.resources[0], sha256: '0'.repeat(64)}]}),
    null
  ];
  for (const variant of variants) {
    if (variant === null) unlinkSync(join(dir, manifest));
    else writeFileSync(join(dir, manifest), variant);
    const before = snapshot(dir);
    for (const op of ['init', 'uninstall', 'doctor']) {
      assert.match(run(command(op, dir), 1, 'oui\n'), /invalide|incomplet/);
      assert.deepEqual(snapshot(dir), before);
      assert.equal(readFileSync(join(outside, 'sentinel'), 'utf8'), 'conserver');
    }
  }
});

// Attendre l'invite réelle permet de changer la cible exactement après l'aperçu.
async function atPrompt(t, op, dir) {
  const child = spawn(process.execPath, [cli, ...command(op, dir)], {timeout: 10000});
  t.after(() => { if (child.exitCode === null) child.kill(); });
  let output = '';
  child.stderr.setEncoding('utf8').on('data', chunk => { output += chunk; });
  const done = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', code => resolve({code, output}));
  });
  await Promise.race([
    new Promise(resolve => {
      child.stdout.setEncoding('utf8').on('data', chunk => {
        output += chunk;
        if (output.includes('[non] > ')) resolve();
      });
    }),
    done.then(({output}) => { throw new Error('Invite absente : ' + output); })
  ]);
  return async () => {
    child.stdin.end('oui\n');
    return done;
  };
}

test('A13 — après aperçu, fichier modifié ou cible remplacée', async t => {
  for (const replacement of [false, true]) {
    const parent = fixture(t);
    const dir = join(parent, 'projet');
    mkdirSync(dir);
    install(dir);
    const confirm = await atPrompt(t, 'uninstall', dir);
    if (replacement) {
      renameSync(dir, join(parent, 'original'));
      mkdirSync(dir);
    } else writeFileSync(join(dir, 'AGENTS.md'), 'Ajout personnel');
    const before = snapshot(parent);
    const {code, output} = await confirm();
    assert.equal(code, 1, output);
    assert.match(output, /périmé/);
    assert.deepEqual(snapshot(parent), before);
  }
});

test('A14 — deux aperçus concurrents sur la même installation', async t => {
  const dir = fixture(t, react);
  for (const op of ['init', 'uninstall']) {
    const confirm = await atPrompt(t, op, dir);
    const other = await atPrompt(t, op, dir);
    const results = await Promise.all([confirm(), other()]);
    assert.deepEqual(results.map(r => r.code).sort(), [0, 1], JSON.stringify(results));
    assert.match(run(command('doctor', dir)), op === 'init' ? /intact/ : /non installé/);
  }
});

test('A14 — interruption avant le manifeste ou pendant le retrait', t => {
  for (const op of ['init', 'uninstall']) {
    const dir = fixture(t, react);
    if (op === 'uninstall') install(dir);
    // Panne injectée uniquement dans ce processus de test, après la première mutation.
    const preload = `
      import fs from 'node:fs';
      import { syncBuiltinESMExports } from 'node:module';
      const open = fs.openSync;
      fs.openSync = function(path, flags, ...args) {
        if (flags === 'wx' && path.endsWith('manifest.json')) throw Error('panne simulée');
        return open(path, flags, ...args);
      };
      fs.unlinkSync = () => { throw Error('panne simulée'); };
      syncBuiltinESMExports();
    `;
    const out = run(command(op, dir), 1, 'oui\n', ['--import', 'data:text/javascript,' + encodeURIComponent(preload)]);
    assert.match(out, /panne simulée/);
    assert.equal(readFileSync(join(dir, 'AGENTS.md'), 'utf8'), template());
    const before = snapshot(dir);
    for (const next of ['doctor', 'init', 'uninstall']) {
      assert.match(run(command(next, dir), 1, 'oui\n'), /incomplet/);
      assert.deepEqual(snapshot(dir), before);
    }
  }
});

test('A15 — appels système réseau sur le cycle complet', t => {
  const trace = join(fixture(t), 'network.log');
  const dir = fixture(t);
  const probe = spawnSync('strace', ['-o', trace, '-e', 'trace=network', process.execPath, '--version']);
  if (probe.error?.code === 'ENOENT' || probe.stderr?.toString().includes('Operation not permitted')) {
    return t.skip('strace indisponible ou traçage interdit');
  }
  assert.ifError(probe.error);
  assert.equal(probe.status, 0, probe.stderr.toString());
  for (const op of ['init', 'doctor', 'uninstall']) {
    const result = spawnSync('strace', ['-f', '-o', trace, '-e', 'trace=network', process.execPath,
      cli, ...command(op, dir)], {input: 'oui\n', encoding: 'utf8', timeout: 15000});
    assert.equal(result.status, 0, result.stderr);
    assert.doesNotMatch(readFileSync(trace, 'utf8'), /AF_INET|connect\(|sendto\(|sendmsg\(/);
  }
});
