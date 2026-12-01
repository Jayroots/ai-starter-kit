import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, lstatSync,
  unlinkSync, symlinkSync, renameSync, chmodSync, linkSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { apply, plan } from '../src/installer.ts';
import test from 'node:test';
import { fixture, snapshot, assertModePreserved, linkDirectory, trackDescriptors, win32 } from './project-fixture.mjs';

const kit = fileURLToPath(new URL('../', import.meta.url));
const cli = join(kit, 'src/cli.ts');
const meta = '.ai-starter-kit';
const manifest = meta + '/manifest.json';
const template = () => readFileSync(join(kit, 'templates/AGENTS.md'), 'utf8');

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
  for (const args of [[], ['init', '--target'], ['autre'], ['doctor', '--target'], ['init', '--target', ''],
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
    assert.match(run(command('doctor', dir)), /personnel raccordable/);
    assert.match(run(command('uninstall', dir), 1), /personnel/);
    assert.match(run(command('init', dir, '--dry-run')), /bloc/);
    assert.match(run(command('init', dir), 0, 'non\n'), /annulée/);
    assert.deepEqual(snapshot(dir), before);
    install(dir);
    assert.equal(JSON.parse(readFileSync(join(dir, manifest))).mode, 'block');
    run(command('uninstall', dir), 0, 'oui\n');
    assert.deepEqual(snapshot(dir), before);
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
  assert.equal(info.format, 3);
  assert.deepEqual(info.method, {id: 'none'});
  assert.equal(info.state, 'installed');
  assert.equal(info.mode, 'file');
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
  linkDirectory(outside, join(dir, 'alias'));
  for (const target of [kit, join(kit, 'docs'), resolve(kit, '..'), homedir(), resolve('/'), tmpdir(),
    join(dir, 'alias'), join(dir, 'alias') + '/..']) {
    assert.match(run(command('init', target, '--dry-run'), 1), /protégée|liée|lié/);
  }
  const before = snapshot(outside);
  // Sous Windows, un lien symbolique de fichier exige un privilège : seul le lien
  // du dossier réservé est testé ; il emprunte le même contrôle de type via lstat.
  for (const dest of win32 ? [meta] : ['AGENTS.md', meta, manifest]) {
    const project = fixture(t);
    if (dest === manifest) mkdirSync(join(project, meta));
    if (dest === meta) linkDirectory(outside, join(project, dest));
    else symlinkSync(join(outside, 'AGENTS.md'), join(project, dest), 'file');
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

function traceCycle(t, files) {
  const trace = join(fixture(t), 'network.log');
  const dir = fixture(t, files);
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
}
test('A15/B16 — cycle fichier et appels système réseau', t => traceCycle(t, {}));
test('B17 — cycle bloc et appels système réseau', t => traceCycle(t, {'AGENTS.md': 'projet'}));

const historical = name => readFileSync(join(kit, 'tests/fixtures/lot01', name));
const concise = '- Pour une question simple et fermée, répondre brièvement par oui ou non lorsque cela est possible. Ajouter uniquement les nuances indispensables et proposer des précisions si nécessaire. Adapter la longueur de la réponse à la complexité de la demande.';
const begin = '<!-- BEGIN AI STARTER KIT -->';
const end = '<!-- END AI STARTER KIT -->';
const zone = (eol, separator) => (separator + begin + '\n## AI Starter Kit\n' +
  template().slice(template().indexOf('\n') + 1) + end + '\n').replaceAll('\n', eol);
const stamps = dir => ['AGENTS.md', manifest].map(p => {
  const s = lstatSync(join(dir, p), {bigint: true});
  return [s.ino, s.ctimeNs];
});

test('B01/B02/B03/B04 — diff exact du pilote Spring, accord et cycle réversible', t => {
  const dir = fixture(t, {'AGENTS.md': 'règleClient#17', 'pom.xml': '<project/>', '.agents/skills/java/SKILL.md': 'personnel'});
  const initial = snapshot(dir);
  const bytes = zone('\n', '\n');
  for (const op of ['init', 'uninstall']) {
    const before = snapshot(dir);
    const preview = run(command(op, dir, '--dry-run'));
    const sign = op === 'init' ? '+' : '-';
    const changed = preview.split('\n').filter(line => line.startsWith(sign + ' '));
    assert.equal(changed.map(line => JSON.parse(line.slice(2))).join(''), bytes);
    assert.ok(preview.includes('octet ' + Buffer.byteLength('règleClient#17')));
    assert.doesNotMatch(preview, /règleClient#17/);
    assert.ok(preview.includes(manifest));
    for (const input of ['non\n', '', 'oui']) {
      const cancelled = run(command(op, dir), 0, input);
      assert.match(cancelled, /annulée/);
      assert.ok(cancelled.includes(op === 'init' ? 'Confirmer l’ajout du bloc' : 'Confirmer le retrait du bloc'));
      assert.deepEqual(snapshot(dir), before);
    }
    run(command(op, dir), 0, 'oui\n');
    if (op === 'init') {
      assert.equal(readFileSync(join(dir, 'AGENTS.md'), 'utf8'), 'règleClient#17' + bytes);
      assert.deepEqual(snapshot(dir).filter(([p]) => p !== 'AGENTS.md' && !p.startsWith(meta)),
        initial.filter(([p]) => p !== 'AGENTS.md'));
      assert.deepEqual(readdirSync(join(dir, meta)), ['manifest.json']);
      const record = readFileSync(join(dir, manifest), 'utf8');
      assert.doesNotMatch(record, /règleClient#17/);
      assert.equal(JSON.parse(record).resources[0].sha256, createHash('sha256').update(bytes).digest('hex'));
      const times = stamps(dir);
      assert.match(install(dir), /intact.*bloc/);
      assert.deepEqual(stamps(dir), times);
    }
  }
  assert.deepEqual(snapshot(dir), initial);
});

test('B08/B09/B18/B20 — variantes UTF-8, fins de ligne, permissions et concision', t => {
  assert.ok(readFileSync(join(kit, 'AGENTS.md'), 'utf8').includes(concise));
  assert.ok(template().includes(concise));
  assert.ok(!historical('AGENTS.md').includes(concise));
  for (const [initial, eol, separator] of [
    ['', '\n', ''], ['\uFEFF', '\n', ''], ['\uFEFFété', '\n', '\n'], ['été\n', '\n', ''], ['abc\r', '\n', '\n'],
    ['un\r\ndeux', '\r\n', '\n'], ['a\r\nb\n', '\n', ''], ['a\r\n', '\r\n', ''],
    [historical('AGENTS.md').toString(), '\n', '']
  ]) {
    const dir = fixture(t, {'AGENTS.md': initial});
    const file = join(dir, 'AGENTS.md');
    chmodSync(file, 0o640);
    install(dir);
    const block = zone(eol, separator);
    assert.ok(block.includes(concise));
    assert.deepEqual(readFileSync(file), Buffer.from(initial + block));
    assertModePreserved(file, 0o640);
    assert.equal(JSON.parse(readFileSync(join(dir, manifest))).mode, 'block');
    assert.match(run(command('doctor', dir)), /intact.*bloc/);
    run(command('uninstall', dir), 0, 'oui\n');
    assert.deepEqual(readFileSync(file), Buffer.from(initial));
    assertModePreserved(file, 0o640);
  }
});

test('B15 — installation historique exacte, idempotence et retrait ou blocage', t => {
  for (const changed of ['', 'AGENTS.md', manifest]) {
    const dir = fixture(t, {'AGENTS.md': historical('AGENTS.md'), [manifest]: historical('manifest.json')});
    if (changed) writeFileSync(join(dir, changed), 'altéré');
    const before = snapshot(dir);
    const times = stamps(dir);
    for (const op of ['doctor', 'init']) {
      run(command(op, dir), changed ? 1 : 0, 'oui\n');
      assert.deepEqual(snapshot(dir), before);
      assert.deepEqual(stamps(dir), times);
    }
    run(command('uninstall', dir), changed ? 1 : 0, 'oui\n');
    assert.deepEqual(snapshot(dir), changed ? before : []);
  }
});

function blocked(dir, message) {
  const before = snapshot(dir);
  for (const op of ['doctor', 'init', 'uninstall']) {
    assert.match(run(command(op, dir), 1, 'oui\n'), message);
    assert.deepEqual(snapshot(dir), before);
  }
}

test('B05/B19 — éditions adjacentes, séparateurs personnels et gérés', t => {
  for (const [initial, prefix, tail] of [
    ['source', 'autre texte', ' \n\nfin'], ['source\n', 'entête\r\n\n', '\nfin'],
    ['', 'entête\n', 'fin'], ['a\r\nb', 'x\r\ny', 'fin\r\n']
  ]) {
    const dir = fixture(t, {'AGENTS.md': initial});
    const path = join(dir, 'AGENTS.md');
    install(dir);
    const installed = readFileSync(path);
    const managed = installed.subarray(Buffer.byteLength(initial));
    writeFileSync(path, Buffer.concat([Buffer.from(prefix), managed, Buffer.from(tail)]));
    const before = snapshot(dir);
    const times = stamps(dir);
    assert.match(run(command('doctor', dir)), /intact.*bloc/);
    assert.match(install(dir), /intact.*bloc/);
    assert.deepEqual(snapshot(dir), before);
    assert.deepEqual(stamps(dir), times);
    run(command('uninstall', dir), 0, 'oui\n');
    assert.deepEqual(readFileSync(path), Buffer.from(prefix + tail));
  }
  for (const change of [text => text.replace('notes\n', 'notes\r\n'), text => text.replace(end + '\n', end + '\r\n'),
    text => text.replace('notes\n', 'notes')]) {
    const dir = fixture(t, {'AGENTS.md': 'notes'});
    install(dir);
    const path = join(dir, 'AGENTS.md');
    writeFileSync(path, change(readFileSync(path, 'utf8')));
    blocked(dir, /divergent|malformé/);
  }
});

test('B06/B07 — blocs manquants, divergents et marqueurs ambigus ou sans manifeste', t => {
  const dir = fixture(t, {'AGENTS.md': 'local\n'});
  install(dir);
  const path = join(dir, 'AGENTS.md');
  const good = readFileSync(path, 'utf8');
  for (const [text, issue] of [
    ['local\n', /bloc manquant/], [good.replace('secrets', 'notes'), /bloc divergent/],
    [good.replace(begin, 'TEMP').replace(end, begin).replace('TEMP', end), /malformés/],
    [good.replace(end, ''), /malformés/], [good.replace(end, end.slice(0, -3)), /malformés/],
    [good + begin, /dupliqués/], [good.replace('local\n', 'local'), /malformé/]
  ]) {
    writeFileSync(path, text);
    blocked(dir, issue);
  }
  for (const text of [good, begin, end, '```markdown\n' + begin + '\n```']) {
    blocked(fixture(t, {'AGENTS.md': text}), /marqueurs.*sans manifeste/);
  }
});

test('B10 — entrées hors limites, lien physique, FIFO et liens symboliques', t => {
  const outside = fixture(t, {'AGENTS.md': 'externe'});
  const untouched = snapshot(outside);
  for (const [bytes, issue] of [[Buffer.from([0xc3, 0x28]), /UTF-8/],
    [Buffer.from([65, 0, 66]), /binaire/], [Buffer.alloc(2 ** 20 + 1, 65), /taille/], [Buffer.alloc(2 ** 20, 65), /taille/]]) {
    blocked(fixture(t, {'AGENTS.md': bytes}), issue);
  }
  // Sous Windows : mkfifo n'existe pas et un lien symbolique de fichier exige un
  // privilège. Un répertoire exerce le refus de type sur les deux plateformes.
  for (const kind of win32 ? ['hard', 'directory'] : ['hard', 'directory', 'fifo', 'sym']) {
    const dir = fixture(t);
    const path = join(dir, 'AGENTS.md');
    if (kind === 'directory') mkdirSync(path);
    if (kind === 'hard') linkSync(join(outside, 'AGENTS.md'), path);
    if (kind === 'sym') symlinkSync(join(outside, 'AGENTS.md'), path);
    if (kind === 'fifo') {
      const result = spawnSync('mkfifo', [path]);
      assert.equal(result.status, 0, result.stderr?.toString());
    }
    blocked(dir, /liens physiques|liée ou non régulière/);
    assert.deepEqual(snapshot(outside), untouched);
  }
  const parent = fixture(t);
  linkDirectory(outside, join(parent, 'alias'));
  run(command('init', join(parent, 'alias')), 1, 'oui\n');
  assert.deepEqual(snapshot(outside), untouched);
});

test('B11 — mode, empreinte, chemin, convention, schéma et ressources inconnues', t => {
  const dir = fixture(t, {'AGENTS.md': 'local'});
  install(dir);
  const outside = fixture(t, {sentinel: 'extérieur'});
  const path = join(dir, manifest);
  const good = JSON.parse(readFileSync(path));
  for (const change of [
    r => {r.mode = 'file';}, r => {r.resources[0].sha256 = 'f'.repeat(64);},
    r => {r.resources[0].path = join(outside, 'sentinel');}, r => {r.resources[0].eol = 'CRLF';},
    r => {r.resources[0].separator = false;}, r => {r.extra = true;}
  ]) {
    const bad = structuredClone(good);
    change(bad);
    writeFileSync(path, JSON.stringify(bad, null, 2) + '\n');
    blocked(dir, /invalide/);
    assert.equal(readFileSync(join(outside, 'sentinel'), 'utf8'), 'extérieur');
  }
  writeFileSync(path, JSON.stringify(good, null, 2) + '\n');
  writeFileSync(join(dir, meta, 'personnel'), 'conserver');
  blocked(dir, /contenu inconnu/);
});

test('B12 — fichier édité hors bloc ou cible remplacée après aperçu', async t => {
  for (const op of ['init', 'uninstall']) {
    for (const change of ['target', 'file', 'edit']) {
      const parent = fixture(t, {'projet/AGENTS.md': 'projet\n'});
      const dir = join(parent, 'projet');
      if (op === 'uninstall') install(dir);
      const confirm = await atPrompt(t, op, dir);
      if (change === 'target') {
        renameSync(dir, join(parent, 'original'));
        mkdirSync(dir);
        writeFileSync(join(dir, 'AGENTS.md'), 'autre');
      } else if (change === 'file') {
        const file = join(dir, 'AGENTS.md');
        renameSync(file, join(parent, 'ancien'));
        writeFileSync(file, readFileSync(join(parent, 'ancien')));
      } else {
        const file = join(dir, 'AGENTS.md');
        writeFileSync(file, 'nouveau texte\n' + readFileSync(file, 'utf8'));
      }
      const before = snapshot(parent);
      assert.equal((await confirm()).code, 1);
      assert.deepEqual(snapshot(parent), before);
    }
  }
});

test('B13 — concurrence sur un bloc et état final exact', async t => {
  const dir = fixture(t, {'AGENTS.md': 'notes'});
  const initial = snapshot(dir);
  for (const op of ['init', 'uninstall']) {
    const first = await atPrompt(t, op, dir);
    const second = await atPrompt(t, op, dir);
    const results = await Promise.all([first(), second()]);
    assert.deepEqual(results.map(r => r.code).sort(), [0, 1], JSON.stringify(results));
    if (op === 'init') {
      assert.match(run(command('doctor', dir)), /intact.*bloc/);
      assert.equal(readFileSync(join(dir, 'AGENTS.md'), 'utf8'), 'notes' + zone('\n', '\n'));
    }
  }
  assert.deepEqual(snapshot(dir), initial);
});

function inject(script) {
  const code = `import fs from 'node:fs';
    import {syncBuiltinESMExports} from 'node:module';
    ${trackDescriptors}
    ${script}
    syncBuiltinESMExports();`;
  return ['--import', 'data:text/javascript,' + encodeURIComponent(code)];
}

test('la création conserve l’identité du descripteur jusqu’à la vérification suivante', t => {
  const dir = fixture(t);
  const path = join(dir, 'AGENTS.md');
  const script = `
    const close = fs.closeSync;
    fs.closeSync = fd => {
      const file = pathsByFd.get(fd);
      close(fd);
      if (file === ${JSON.stringify(path)} && !fs.existsSync(file + '.initial')) {
        fs.renameSync(file, file + '.initial');
        fs.copyFileSync(file + '.initial', file);
        fs.chmodSync(file, fs.statSync(file + '.initial').mode);
      }
    };`;
  assert.match(run(command('init', dir), 1, 'oui\n', inject(script)), /Plan périmé/);
  assert.deepEqual(readFileSync(path), readFileSync(path + '.initial'));
  assert.ok(!existsSync(join(dir, manifest)));
});

test('B14/B18 — interruptions aux frontières de publication, manifeste, verrou et dossier', t => {
  for (const op of ['init', 'uninstall']) {
    const steps = [
      ['openSync', "norm(p).endsWith('/nouveau.tmp') && args[0] === 'wx'", 'after', 'old'],
      ['renameSync', "norm(p).endsWith('/AGENTS.md')", 'before', 'old'],
      ['renameSync', "norm(p).endsWith('/AGENTS.md')", 'after', 'absent'],
      ['linkSync', "norm(p).endsWith('/nouveau.tmp')", 'after', 'new'],
      ['unlinkSync', "norm(p).endsWith('/nouveau.tmp')", 'after', 'new'],
      ['unlinkSync', "norm(p).includes('/original-')", 'after', 'new'],
    ];
    if (op === 'init') steps.push(
      ['openSync', "norm(p).endsWith('/manifest.json') && args[0] === 'wx'", 'before', 'new'],
      ['openSync', "norm(p).endsWith('/manifest.json') && args[0] === 'wx'", 'after', 'new'],
      ['writeFileSync', "typeof p === 'number' && norm(pathsByFd.get(p)).endsWith('/manifest.json')", 'after', 'complete']);
    else steps.push(
      ['unlinkSync', "norm(p).endsWith('/manifest.json')", 'after', 'new'],
      ['unlinkSync', "norm(p).endsWith('/retrait.lock')", 'after', 'new'],
      ['rmdirSync', "norm(p).endsWith('/.ai-starter-kit')", 'after', 'complete']);
    for (const [method, match, when, state] of steps) {
      const dir = fixture(t, {'AGENTS.md': 'notes'});
      if (op === 'uninstall') install(dir);
      const original = readFileSync(join(dir, 'AGENTS.md'));
      const after = Buffer.from(op === 'init' ? 'notes' + zone('\n', '\n') : 'notes');
      const script = `
        const method = ${JSON.stringify(method)};
        const fn = fs[method];
        const norm = p => typeof p === 'string' ? p.replace(/\\\\/g, '/') : p;
        fs[method] = function(p, ...args) {
          const hit = (typeof p === 'string' || typeof p === 'number') && (${match});
          if (hit && '${when}' === 'before') process.exit(70);
          const result = fn(p, ...args);
          if (hit && '${when}' === 'after') process.exit(70);
          return result;
        };`;
      run(command(op, dir), 70, 'oui\n', inject(script));
      const rootFile = join(dir, 'AGENTS.md');
      if (state === 'absent') {
        assert.throws(() => lstatSync(rootFile), {code: 'ENOENT'});
        const originals = readdirSync(join(dir, meta)).filter(name => name.startsWith('original-'));
        assert.equal(originals.length, 1);
        assert.deepEqual(readFileSync(join(dir, meta, originals[0])), original);
      } else {
        assert.deepEqual(readFileSync(rootFile), state === 'old' ? original : after);
      }
      if (state === 'complete') {
        assert.match(run(command('doctor', dir)), op === 'init' ? /intact.*bloc/ : /raccordable/);
      } else blocked(dir, /incomplet|invalide/);
    }
  }
});

test('B14/B18 — écriture courte en échec, échec du déplacement et occupation concurrente du nom', t => {
  for (const op of ['init', 'uninstall']) {
    for (const step of ['write', 'rename', 'occupied']) {
      const dir = fixture(t, {'AGENTS.md': 'notes'});
      if (op === 'uninstall') install(dir);
      const path = join(dir, 'AGENTS.md');
      const original = readFileSync(path);
      const inode = lstatSync(path).ino;
      const scripts = {
        write: `const write = fs.writeFileSync; fs.writeFileSync = function(fd, bytes) {
          if (pathsByFd.get(fd)?.split(/[\\\\/]/).at(-1) === 'nouveau.tmp') {
            write(fd, bytes.subarray(0, 2)); throw Error('écriture interrompue');
          }
          return write(fd, bytes);
        };`,
        rename: "fs.renameSync = () => { throw Error('remplacement refusé'); };",
        occupied: `const link = fs.linkSync; fs.linkSync = function(src, dst) {
          fs.writeFileSync(dst, 'concurrent', {flag: 'wx'});
          return link(src, dst);
        };`
      };
      run(command(op, dir), 1, 'oui\n', inject(scripts[step]));
      if (step === 'occupied') {
        assert.equal(readFileSync(path, 'utf8'), 'concurrent');
        const name = readdirSync(join(dir, meta)).find(n => n.startsWith('original-'));
        assert.deepEqual(readFileSync(join(dir, meta, name)), original);
      } else {
        assert.deepEqual(readFileSync(path), original);
        assert.equal(lstatSync(path).ino, inode);
      }
      blocked(dir, /incomplet/);
    }
  }
});

test('B13 — init et retrait concurrents pendant la réservation', t => {
  const dir = fixture(t, {'AGENTS.md': 'notes'});
  const before = snapshot(dir);
  for (const op of ['init', 'uninstall']) {
    const other = op === 'init' ? 'uninstall' : 'init';
    const script = `import {spawnSync} from 'node:child_process';
      import assert from 'node:assert/strict';
      const rename = fs.renameSync;
      fs.renameSync = function(...args) {
        const result = spawnSync(process.execPath, ${JSON.stringify([cli, ...command(other, dir)])},
          {input: 'oui\\n', encoding: 'utf8', timeout: 5000});
        assert.equal(result.status, 1);
        assert.match(result.stdout, /incomplet/);
        return rename(...args);
      };`;
    run(command(op, dir), 0, 'oui\n', inject(script));
  }
  assert.deepEqual(snapshot(dir), before);
});

const lot02 = JSON.parse(readFileSync(join(kit, 'tests/fixtures/lot02/installations.json'), 'utf8'));
for (const {name, before, installed, manifest: record} of lot02) {
  test('C16 — installation lot 02 figée, ' + name, t => {
    const dir = fixture(t, {'AGENTS.md': installed, [manifest]: record});
    chmodSync(join(dir, 'AGENTS.md'), 0o640);
    const original = snapshot(dir);
    const times = stamps(dir);
    for (const op of ['doctor', 'init']) {
      assert.match(run(command(op, dir)), /intact/);
      assert.deepEqual(snapshot(dir), original);
      assert.deepEqual(stamps(dir), times);
    }
    run(command('uninstall', dir), 0, 'oui\n');
    assert.deepEqual(snapshot(dir), before === null ? [] : [['AGENTS.md', Buffer.from(before).toString('hex')]]);
    if (before !== null) assertModePreserved(join(dir, 'AGENTS.md'), 0o640);
  });
}

test('DX-A03 — le manifeste détaillé est facultatif, le diff reste visible', t => {
  const dir = fixture(t, {'AGENTS.md': 'personnel'});
  const normal = run(command('init', dir, '--dry-run'));
  const verbose = run(command('init', dir, '--dry-run', '--verbose'));
  assert.match(normal, /AGENTS.md, octet 9/);
  assert.doesNotMatch(normal, /"sha256"/);
  assert.match(verbose, /"sha256"/);
  assert.match(verbose, /AGENTS.md, octet 9/);
});

test('DX-A07 — avis ACL Windows limité au remplacement d’un AGENTS.md personnel', t => {
  const attendu = process.platform === 'win32';
  // a7f0eee a reformulé l'avis : « Vérifier ses ACL avant et après remplacement ».
  const avis = 'Vérifier ses ACL';
  const personal = fixture(t, {'AGENTS.md': 'notes'});
  assert.equal(run(command('init', personal, '--dry-run')).includes(avis), attendu);
  const vacant = fixture(t);
  assert.equal(run(command('init', vacant, '--dry-run')).includes(avis), false);
  install(personal);
  assert.equal(run(command('uninstall', personal, '--dry-run')).includes(avis), attendu);
  assert.equal(run(command('doctor', personal)).includes(avis), false);
});

test('Les cinq commandes utilisent la cible courante via le binaire npm', t => {
  const dir = fixture(t, {'notes.txt': 'personnel'});
  const before = snapshot(dir);
  // La cible est affichée telle quelle, sans antislashs doublés sous Windows.
  const shown = dir;
  for (const args of [['toolbox'], ['init', '--dry-run'], ['doctor'], ['bootstrap'], ['uninstall', '--dry-run']]) {
    const r = spawnSync(process.execPath, [join(kit, 'src/cli.mjs'), ...args], {
      cwd: dir, input: '', encoding: 'utf8', timeout: 10000
    });
    assert.ifError(r.error);
    assert.match(r.stdout + r.stderr, /Cible /);
    assert.ok((r.stdout + r.stderr).includes(shown));
    assert.deepEqual(snapshot(dir), before);
  }
});

test('un changement de mode observé après aperçu suspend la publication', t => {
  const dir = fixture(t, {'AGENTS.md':'personnel'});
  const file = join(dir, 'AGENTS.md');
  chmodSync(file, 0o600);
  const preview = plan('init', dir);
  try {
    chmodSync(file, 0o400);
    assert.throws(() => apply(preview), /Plan périmé/);
    assert.deepEqual(readdirSync(dir), ['AGENTS.md']);
    assert.equal(readFileSync(file, 'utf8'), 'personnel');
  } finally { chmodSync(file, 0o600); }
});

test('une dérive isolée de l\'horodatage NTFS n\'invalide pas le plan Windows',
  {skip: !win32 && 'la neutralisation du ChangeTime différé ne concerne que Windows'}, t => {
  const dir = fixture(t, {'AGENTS.md':'personnel'});
  const preview = plan('init', dir);
  // Flush différé du ChangeTime NTFS simulé : seul l'horodatage de l'entrée
  // diffère entre l'aperçu et l'application, sans autre modification.
  const derive = {...preview, state: {...preview.state,
    agents: {...preview.state.agents, changed: preview.state.agents.changed + 987654321n}}};
  apply(derive);
  assert.deepEqual(readdirSync(dir).sort(), ['.ai-starter-kit', 'AGENTS.md']);
  assert.notEqual(readFileSync(join(dir, 'AGENTS.md'), 'utf8'), 'personnel');
});

test('une modification de contenu entre aperçu et application suspend la publication', t => {
  const dir = fixture(t, {'AGENTS.md':'personnel'});
  const file = join(dir, 'AGENTS.md');
  const preview = plan('init', dir);
  writeFileSync(file, 'remplacé');
  assert.throws(() => apply(preview), /Plan périmé/);
  assert.deepEqual(readdirSync(dir), ['AGENTS.md']);
  assert.equal(readFileSync(file, 'utf8'), 'remplacé');
});

test('une substitution de fichier entre aperçu et application suspend la publication', t => {
  const dir = fixture(t, {'AGENTS.md':'personnel'});
  const file = join(dir, 'AGENTS.md');
  const preview = plan('init', dir);
  unlinkSync(file);
  writeFileSync(file, 'personnel'); // mêmes octets, identité (dev/ino) nouvelle
  assert.throws(() => apply(preview), /Plan périmé/);
  assert.deepEqual(readdirSync(dir), ['AGENTS.md']);
  assert.equal(readFileSync(file, 'utf8'), 'personnel');
});
