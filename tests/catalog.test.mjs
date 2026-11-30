import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { chmodSync, closeSync, linkSync, mkdirSync, mkdtempSync, openSync, readFileSync, readdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { linkDirectory, win32 } from './project-fixture.mjs';
import { formatCatalog, readApprovedCatalog } from '../src/catalog.ts';
import { renderOpenCode } from '../src/adapters/opencode/adapter.ts';

const kit = fileURLToPath(new URL('../', import.meta.url));
const fixtureBytes = readFileSync(join(kit, 'tests/fixtures/atelier/descriptor.json'));
const candidateBytes = readFileSync(join(kit, 'catalog/methods/superpowers/descriptor.json'));
// Ancrages de recette indépendants des octets lus. Aucun n’est importé par la distribution.
const atelier = {id: 'atelier', repository: 'https://github.com/example/atelier',
  sha256: '300c26f75d4e9f04bd678a26858fe08648d6395c9a8b80ca4c71cc76aae58876'};
const candidate = {id: 'superpowers', repository: 'https://github.com/obra/superpowers',
  sha256: 'b000dde6f1ead17db45b57f344dccddda436eca12fed0022dd4cb064818d868d'};
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

function temporary(t) {
  const dir = mkdtempSync(join(tmpdir(), 'kit-catalog-'));
  t.after(() => rmSync(dir, {recursive:true, force:true}));
  return dir;
}

function distribution(t, id = atelier.id, bytes = fixtureBytes) {
  const root = temporary(t);
  const folder = join(root, 'catalog/methods', id);
  mkdirSync(folder, {recursive:true, mode:0o700});
  const path = join(folder, 'descriptor.json');
  writeFileSync(path, bytes, {mode:0o600});
  return {root, path};
}

test('C01/C11 — seules les identités approuvées sont lues et leur source et empreinte sont exactes', t => {
  const {root, path} = distribution(t);
  const other = join(dirname(dirname(path)), candidate.id);
  mkdirSync(other, {mode:0o700});
  writeFileSync(join(other, 'descriptor.json'), candidateBytes, {mode:0o600});
  assert.deepEqual(readApprovedCatalog(root, []), []);
  assert.deepEqual(readApprovedCatalog(root, [atelier]), [JSON.parse(fixtureBytes)]);
  for (const approvals of [[atelier, atelier], [{...atelier, id:'../atelier'}], [{...atelier, id:'none'}],
    [{...atelier, repository:candidate.repository}], [{...atelier, sha256:'0'.repeat(64)}]]) {
    assert.throws(() => readApprovedCatalog(root, approvals));
  }
  writeFileSync(path, Buffer.concat([fixtureBytes, Buffer.from(' ')]));
  assert.throws(() => readApprovedCatalog(root, [atelier]));
});

test('C11/C18 — même des octets référencés doivent satisfaire le contrat fermé', t => {
  const {root, path} = distribution(t);
  const invalid = [
    ['format', 2], ['kind', 'plugin'], ['id', 'second'], ['id','../atelier'], ['audit','approved'],
    ['command','PRIVATE'], ['upstream.hook', 'PRIVATE'], ['integration.path', '../ailleurs'],
    ['security.trusted',true], ['upstream',null], ['integration',[]], ['security',false],
    ['upstream.commit','v1.2.3'], ['upstream.commit','main'], ['upstream.commit','a'.repeat(39)],
    ['upstream.release','latest'], ['upstream.license',{}], ['integration.mechanism','skills'],
    ['integration.mechanism','native-cli'], ['integration.agent','autre'], ['integration.configDialect','v1'],
    ['integration.package','autre@latest'], ['security.executesHostCode',false], ['security.firstResolutionMayUseNetwork',false],
    ['upstream.repository','https://PRIVATE@github.com/example/atelier'], ['upstream.repository','file:///tmp/atelier'],
    ['upstream.repository','https://github.com/example/../atelier'], ['upstream.repository',atelier.repository+'?PRIVATE']
  ];
  for (const [field, value] of invalid) {
    const doc = JSON.parse(fixtureBytes);
    const [section, key] = field.split('.');
    if (key) doc[section][key] = value;
    else doc[section] = value;
    const bytes = Buffer.from(JSON.stringify(doc));
    writeFileSync(path, bytes);
    // Fournir la même source à la racine vérifie aussi la grammaire de l’origine.
    const anchor = {...atelier, sha256:digest(bytes), repository:doc.upstream?.repository ?? atelier.repository};
    assert.throws(() => readApprovedCatalog(root, [anchor]), error => !error.message.includes('PRIVATE'), field);
  }
  for (const bytes of [Buffer.from('{"PRIVATE"'), Buffer.from([0xff]), Buffer.from('{}')]) {
    writeFileSync(path, bytes);
    assert.throws(() => readApprovedCatalog(root, [{...atelier, sha256:digest(bytes)}]),
      error => !error.message.includes('PRIVATE'));
  }
});

test('C13 — limite en octets, dernier octet admis puis premier refusé', t => {
  const {root, path} = distribution(t);
  for (const size of [4096, 4097]) {
    const bytes = Buffer.alloc(size, 32);
    fixtureBytes.copy(bytes);
    writeFileSync(path, bytes);
    const read = () => readApprovedCatalog(root, [{...atelier, sha256:digest(bytes)}]);
    if (size === 4096) assert.equal(read()[0].id, 'atelier');
    else assert.throws(read);
  }
});

test('C13 — parents et fichiers dangereux refusés à la lecture', t => {
  function replaceWithLink(path, link) {
    renameSync(path, path + '.original');
    link(path + '.original', path);
  }
  // Sous Windows : un lien symbolique de fichier exige un privilège, mkfifo
  // n'existe pas et les bits de mode POSIX ne sont pas applicables. Les menaces
  // équivalentes restent couvertes par le lien physique, le répertoire et les
  // jonctions sur le parent et le catalogue.
  const cases = {
    ...win32 ? {} : {'lien symbolique': path => replaceWithLink(path, symlinkSync)},
    'lien physique': path => replaceWithLink(path, linkSync),
    'répertoire': path => { rmSync(path); mkdirSync(path); },
    ...win32 ? {} : {'FIFO': path => { rmSync(path); assert.equal(spawnSync('mkfifo', [path]).status, 0); }},
    'parent lié': path => replaceWithLink(dirname(path), (target, link) => linkDirectory(target, link)),
    'catalogue lié': (path, root) => replaceWithLink(join(root, 'catalog'), (target, link) => linkDirectory(target, link)),
    ...win32 ? {} : {
      'exécutable': path => chmodSync(path, 0o700),
      'setuid': path => chmodSync(path, 0o4600),
      'fichier inscriptible par tous': path => chmodSync(path, 0o666),
      'parent inscriptible par tous': path => chmodSync(dirname(path), 0o777),
      'ancêtre inscriptible par le groupe': (path, root) => chmodSync(join(root, 'catalog/methods'), 0o775),
      'racine inscriptible par tous': (path, root) => chmodSync(root, 0o777)
    }
  };
  for (const [kind, prepare] of Object.entries(cases)) {
    const {root, path} = distribution(t);
    prepare(path, root);
    assert.throws(() => readApprovedCatalog(root, [atelier]), undefined, kind);
  }
});

test('C17/C18 — même adaptateur, deux références exactes et rendu stable', t => {
  for (const [anchor, bytes, reference] of [
    [candidate, candidateBytes, 'superpowers@git+https://github.com/obra/superpowers.git#22f0b463e7a5e579904dd6211a520321035526f7'],
    [atelier, fixtureBytes, 'atelier-plugin@git+https://github.com/example/atelier.git#1234567890abcdef1234567890abcdef12345678']
  ]) {
    const {root} = distribution(t, anchor.id, bytes);
    const [method] = readApprovedCatalog(root, [anchor]);
    assert.equal(method.upstream.release, anchor === candidate ? 'v7.0.2' : 'v1.2.3');
    assert.equal(method.upstream.license, anchor === candidate ? 'MIT' : 'Apache-2.0');
    const expected = {path:'opencode.json', content:'{\n  "plugins": [\n    "' + reference + '"\n  ]\n}\n'};
    assert.deepEqual(renderOpenCode(method), expected);
    assert.deepEqual(renderOpenCode(method), expected);
  }
});

test('C01 — la liste décrit provenance, mécanisme, portée et contraintes des méthodes autorisées', t => {
  const {root} = distribution(t);
  const text = formatCatalog(readApprovedCatalog(root, [atelier]));
  for (const term of ['none', 'atelier', atelier.repository, 'v1.2.3', 'Apache-2.0', '1234567890abcdef1234567890abcdef12345678',
    'native-plugin', 'opencode', 'v2', 'projet', 'code', 'réseau']) assert.ok(text.includes(term), term);
  assert.doesNotMatch(text, /superpowers/);
});

test('C01/C20 — vrai CLI sans projet et sans permission d’écriture, options et sorties bornées', t => {
  const cwd = temporary(t);
  writeFileSync(join(cwd, 'descriptor.json'), fixtureBytes);
  chmodSync(cwd, 0o555);
  try {
    const run = (...args) => spawnSync(process.execPath, ['--permission', '--allow-fs-read=' + dirname(join(kit, 'src')), join(kit, 'src/cli.ts'), ...args],
      {cwd, env:{PATH:'', HOME:cwd}, encoding:'utf8', timeout:5000});
    const listed = run('catalog');
    assert.ifError(listed.error);
    assert.equal(listed.status, 0, listed.stderr);
    assert.match(listed.stdout, /^none\b.*Core seul.*\nsuperpowers —/);
    assert.equal(listed.stderr, '');
    assert.doesNotMatch(listed.stdout, /atelier/i);
    assert.match(run('--help').stdout, /ai-kit catalog\n/);
    for (const args of [['catalog','--target','PRIVATE'], ['catalog','--agent','PRIVATE'], ['catalog','PRIVATE'],
      ['init','--target','PRIVATE','--method'], ['doctor','--target','PRIVATE','--method','superpowers']]) {
      const invalid = run(...args);
      assert.equal(invalid.status, 2);
      assert.match(invalid.stderr, /Usage/);
      assert.doesNotMatch(invalid.stdout + invalid.stderr, /PRIVATE/);
    }
  } finally {
    chmodSync(cwd, 0o700);
  }
});

test('C19 — trace réseau et processus du vrai catalog, cache vide', t => {
  const cwd = temporary(t);
  const traces = temporary(t);
  const prefix = join(traces, 'trace');
  // Avec des pipes libuv, Node inspecte les sockets Unix hérités sur ses flux standard.
  const output = openSync(join(traces, 'output'), 'wx');
  const errors = openSync(join(traces, 'errors'), 'wx');
  let result;
  try {
    result = spawnSync('strace', ['-ff', '-qq', '-o', prefix, '-e', 'trace=%network,%process',
      process.execPath, join(kit, 'src/cli.ts'), 'catalog'], {cwd, stdio:['ignore', output, errors],
      env:{PATH:process.env.PATH, HOME:cwd, XDG_CACHE_HOME:cwd, LC_ALL:'C'}, timeout:10000});
  } finally {
    closeSync(output);
    closeSync(errors);
  }
  const stderr = readFileSync(join(traces, 'errors'), 'utf8');
  if (result.error?.code === 'ENOENT' || /ptrace.*Operation not permitted/i.test(stderr)) {
    return t.skip('strace indisponible ou traçage interdit');
  }
  assert.ifError(result.error);
  assert.equal(result.status, 0, stderr);
  assert.match(readFileSync(join(traces, 'output'), 'utf8'), /^none\b/);
  let executions = 0;
  for (const name of readdirSync(traces).filter(name => name.startsWith('trace.'))) {
    const lines = readFileSync(join(traces, name), 'utf8').split('\n').filter(Boolean);
    for (const line of lines) {
      if (line.startsWith('execve(')) {
        executions++;
        assert.ok(line.startsWith('execve(' + JSON.stringify(process.execPath) + ','), line);
      } else {
        // Les seuls appels acceptés dans les deux familles tracées sont ceux des threads Node et les sorties.
        assert.match(line, /^(?:clone3?\(.*\bCLONE_THREAD\b|exit(?:_group)?\()/);
      }
    }
  }
  assert.equal(executions, 1);
  assert.deepEqual(readdirSync(cwd), []);
});

test('C20 — catalogue de distribution illisible, refus technique sans chemin privé', t => {
  const root = temporary(t);
  const entry = join(root, 'PRIVATE-cli.ts');
  writeFileSync(entry, readFileSync(join(kit, 'src/cli.ts')));
  writeFileSync(join(root, 'package.json'), '{"type":"module"}');
  const result = spawnSync(process.execPath, [entry, 'catalog'], {cwd:root, encoding:'utf8'});
  assert.ifError(result.error);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /refus/i);
  assert.ok(!result.stderr.includes(root));
  assert.doesNotMatch(result.stderr, /PRIVATE/);
});
