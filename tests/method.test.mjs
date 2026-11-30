import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, closeSync, cpSync, existsSync, linkSync, lstatSync, mkdirSync, mkdtempSync,
  openSync, readFileSync, readdirSync, readlinkSync, renameSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import {assertModePreserved, linkDirectory, win32} from './project-fixture.mjs';

const repo = fileURLToPath(new URL('../', import.meta.url));
const meta = '.ai-starter-kit';
const manifest = meta + '/manifest.json';
const coreFile = readFileSync(join(repo, 'templates/AGENTS.md'), 'utf8');
const guidance = 'Réponds directement aux questions simples et traite les micro-corrections sans workflow formel. Pour une tâche complexe, applique la méthode Superpowers officielle. Respecte la demande explicite du développeur de travailler sans méthode.';
const privateText = 'TEMOIN_PERSONNEL_97513';

// Références figées de recette, indépendantes du code du CLI et du rendu courant.
const methods = {
  superpowers: {repository: 'https://github.com/obra/superpowers', release: 'v7.0.2', license: 'MIT',
    sha256: 'b000dde6f1ead17db45b57f344dccddda436eca12fed0022dd4cb064818d868d',
    reference: 'superpowers@git+https://github.com/obra/superpowers.git#22f0b463e7a5e579904dd6211a520321035526f7'},
  atelier: {repository: 'https://github.com/example/atelier', release: 'v1.2.3', license: 'Apache-2.0',
    sha256: '300c26f75d4e9f04bd678a26858fe08648d6395c9a8b80ca4c71cc76aae58876',
    reference: 'atelier-plugin@git+https://github.com/example/atelier.git#1234567890abcdef1234567890abcdef12345678'}
};
const nativeFile = id => '{\n  "plugins": [\n    "' + methods[id].reference + '"\n  ]\n}\n';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

function put(root, name, data, mode = 0o600) {
  const path = join(root, name);
  mkdirSync(dirname(path), {recursive: true, mode: 0o700});
  writeFileSync(path, data, {mode});
  return path;
}

function snapshot(root) {
  const entries = [];
  function visit(base) {
    for (const name of readdirSync(join(root, base)).sort()) {
      const rel = join(base, name);
      const path = join(root, rel);
      const stat = lstatSync(path);
      const mode = stat.mode & 0o7777;
      if (stat.isDirectory()) {
        entries.push([rel, 'dir', mode]);
        visit(rel);
      } else if (stat.isSymbolicLink()) entries.push([rel, 'link', mode, readlinkSync(path)]);
      else if (stat.isFile()) entries.push([rel, 'file', mode, stat.nlink, readFileSync(path).toString('hex')]);
      else entries.push([rel, 'special', mode]);
    }
  }
  visit('');
  return entries;
}

function fixture(t, qualified = true) {
  const root = mkdtempSync(join(tmpdir(), 'kit-method-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  const dist = join(root, 'distribution');
  const target = join(root, 'projets', 'cible');
  const home = join(root, 'home');
  mkdirSync(target, {recursive: true, mode: 0o700});
  mkdirSync(home, {mode: 0o700});
  mkdirSync(dist, {mode: 0o700});
  for (const entry of ['src', 'templates', 'catalog', 'package.json']) {
    cpSync(join(repo, entry), join(dist, entry), {recursive: true});
  }
  put(dist, 'catalog/methods/atelier/descriptor.json', readFileSync(join(repo, 'tests/fixtures/atelier/descriptor.json')));
  for (const dir of ['catalog', 'catalog/methods', 'catalog/methods/superpowers', 'catalog/methods/atelier']) {
    chmodSync(join(dist, dir), 0o700);
  }
  chmodSync(join(dist, 'catalog/methods/superpowers/descriptor.json'), 0o600);
  const source = join(dist, 'src/catalog.ts');
  const production = readFileSync(source, 'utf8');
  const declaration = /const productionApprovals: readonly Approval\[\] = \[[\s\S]*?\];/;
  assert.match(production, declaration);
  const anchors = Object.entries(methods).map(([id, {repository, sha256}]) =>
    ({id, repository, sha256, ...(qualified ? {qualifiedHost: '2.0.7'} : {})}));
  writeFileSync(source, production.replace(declaration, 'const productionApprovals: readonly Approval[] = ' + JSON.stringify(anchors) + ';'));
  const env = {PATH: '', HOME: home, XDG_CACHE_HOME: join(home, 'cache'), XDG_CONFIG_HOME: join(home, 'config')};
  return {root, dist, target, home, env, cli: join(dist, 'src/cli.ts')};
}

const command = (f, op, ...opts) => [op, '--target', f.target, ...opts];
const selection = id => ['--method', id];
const read = (f, name) => readFileSync(join(f.target, name), 'utf8');

function run(f, args, status = 0, input = '', nodeArgs = []) {
  const result = spawnSync(process.execPath, [...nodeArgs, f.cli, ...args], {
    cwd: f.target, env: f.env, encoding: 'utf8', input, timeout: 10000
  });
  assert.ifError(result.error);
  const text = result.stdout + result.stderr;
  assert.equal(result.status, status, args.join(' ') + '\n' + text);
  assert.ok(!text.includes(privateText), 'Une valeur personnelle est apparue dans la sortie');
  return text;
}

function readonly(f, args, status = 0, input = '') {
  const before = snapshot(f.target);
  const text = run(f, args, status, input);
  assert.deepEqual(snapshot(f.target), before, args.join(' '));
  return text;
}

function blocked(f) {
  for (const op of ['doctor', 'init', 'uninstall']) readonly(f, command(f, op), 1, 'oui\n');
}

function install(f, id = 'superpowers', input = 'oui\n') {
  return run(f, command(f, 'init', ...selection(id)), 0, input);
}

function remove(f) {
  return run(f, command(f, 'uninstall'), 0, 'oui\n');
}

test('C01/C11/C20 — la distribution de recette approuvée et la production ont des racines indépendantes', t => {
  const f = fixture(t);
  const opts = ['--permission', '--allow-fs-read=' + f.dist];
  const listed = run(f, ['catalog'], 0, '', opts);
  for (const [id, {license, release, repository}] of Object.entries(methods)) {
    for (const term of [id, license, release, repository]) assert.ok(listed.includes(term), term);
  }
  const production = {...f, cli: join(repo, 'src/cli.ts')};
  put(f.target, 'catalog/methods/atelier/descriptor.json', readFileSync(join(repo, 'tests/fixtures/atelier/descriptor.json')));
  assert.match(readonly(production, ['catalog']), /^none — Core seul \(par défaut\)\nsuperpowers —/);
  readonly(production, command(f, 'init', ...selection('atelier')), 1, 'oui\n');
  assert.ok(!existsSync(join(repo, 'catalog/methods/atelier')));
  assert.match(run(f, ['--help']), /init[^\n]*--method/);
  for (const args of [
    command(f, 'init', '--method'), command(f, 'init', '--method', '--dry-run'),
    command(f, 'init', ...selection('none'), ...selection('none')),
    ...['catalog', 'doctor', 'uninstall'].map(op => [op, ...selection('none')])
  ]) assert.match(readonly(f, args, 2), /Usage/);
});

test('C02/C07 — Core seul par défaut et explicite, témoins globaux et locaux préservés', t => {
  for (const opts of [[], selection('none')]) {
    const f = fixture(t);
    put(f.home, 'config/opencode/opencode.json', nativeFile('superpowers'), 0o640);
    put(f.home, 'copie-approuvee/README', 'copie personnelle');
    put(f.home, 'cache/opencode/lock', 'verrou personnel');
    put(f.target, '.agents/skills/sql/SKILL.md', 'skill personnel', 0o640);
    const globalBefore = snapshot(f.home);
    const localBefore = snapshot(f.target);
    run(f, command(f, 'init', ...opts), 0, 'oui\n');
    assert.equal(read(f, 'AGENTS.md'), coreFile);
    assert.equal(existsSync(join(f.target, 'opencode.json')), false);
    const record = JSON.parse(read(f, manifest));
    assert.equal(record.format, 3);
    assert.deepEqual(record.method, {id: 'none'});
    assert.deepEqual(record.resources.map(r => r.path), ['AGENTS.md']);
    readonly(f, command(f, 'init'));
    readonly(f, command(f, 'init', ...selection('superpowers')), 1, 'oui\n');
    remove(f);
    assert.deepEqual(snapshot(f.target), localBefore);
    assert.deepEqual(snapshot(f.home), globalBefore);
  }
});

test('C06 — une source connue sans version hôte qualifiée autorise seulement la lecture et le retrait historiques', t => {
  const archived = fixture(t, false);
  assert.match(run(archived, ['catalog']), /^none[^\n]*\n$/);
  readonly(archived, command(archived, 'init', ...selection('atelier')), 1);
  const current = fixture(t);
  install(current, 'atelier');
  const historical = {...archived, target: current.target};
  assert.match(readonly(historical, command(historical, 'doctor')), /présente/);
  readonly(historical, command(historical, 'init'));
  remove(historical);
  assert.deepEqual(snapshot(historical.target), []);
});

for (const [id, method] of Object.entries(methods)) {
  test('C03/C05/C06/C17/C18 — cycle CLI complet sur projet React avec ' + id, t => {
    const f = fixture(t);
    put(f.target, 'package.json', '{"dependencies":{"react":"fixture"}}', 0o640);
    const initial = snapshot(f.target);
    const plan = readonly(f, command(f, 'init', ...selection(id), '--dry-run'));
    for (const term of [method.release, method.license, method.repository, nativeFile(id), '2.0.7']) assert.ok(plan.includes(term), term);
    assert.match(plan, /r[ée]seau/i);
    assert.match(plan, /ex[ée]cut|chargement/i);
    assert.match(plan, /arr[êe]ter|arr[êe]t[ée]/i);
    for (const input of ['', 'non\n', 'oui']) readonly(f, command(f, 'init', ...selection(id)), 0, input);
    const summary = install(f, id);
    assert.match(summary, /AGENTS.md créé, manifeste créé, opencode.json créé/);
    assert.match(summary, /exécuter opencode/);
    const instructions = read(f, 'AGENTS.md');
    assert.ok(plan.includes(instructions));
    if (id === 'atelier') assert.equal(instructions, coreFile);
    else assert.ok(instructions.includes(guidance));
    assert.equal(read(f, 'opencode.json'), nativeFile(id));
    const record = JSON.parse(read(f, manifest));
    assert.equal(record.format, 3);
    assert.equal(record.state, 'installed');
    assert.equal(record.method.id, id);
    for (const term of [method.release, method.reference.split('#')[1], method.sha256, method.repository]) {
      assert.ok(JSON.stringify(record.method).includes(term), term);
    }
    assert.deepEqual(record.resources.map(r => r.path).sort(), ['AGENTS.md', 'opencode.json']);
    for (const resource of record.resources) assert.equal(resource.sha256, hash(read(f, resource.path)));
    assert.deepEqual(record.createdDirectories, [meta]);
    const facts = readonly(f, command(f, 'doctor'));
    assert.match(facts, /présente/i);
    assert.match(facts, /chargement non vérifié/i);
    assert.match(facts, /activation non vérifiée/i);
    const stamps = () => ['AGENTS.md', 'opencode.json', manifest].map(p => lstatSync(join(f.target, p), {bigint:true}).ctimeNs);
    const dates = stamps();
    readonly(f, command(f, 'init'));
    readonly(f, command(f, 'init', ...selection(id)));
    assert.deepEqual(stamps(), dates);
    for (const other of ['none', id === 'atelier' ? 'superpowers' : 'atelier', 'inconnue']) {
      readonly(f, command(f, 'init', ...selection(other)), 1, 'oui\n');
    }
    // Les artefacts apparus depuis la sélection appartiennent toujours au projet.
    const artefact = put(f.target, 'docs/travail/notes.md', 'produit du travail', 0o640);
    readonly(f, command(f, 'uninstall', '--dry-run'));
    readonly(f, command(f, 'uninstall'), 0, 'non\n');
    remove(f);
    assert.equal(readFileSync(artefact, 'utf8'), 'produit du travail');
    assertModePreserved(artefact, 0o640);
    assert.deepEqual(snapshot(f.target).filter(([p]) => !p.startsWith('docs')), initial);
  });
}

test('C04/C07/C08 — projet Spring, double consentement, raccordement personnel en attente puis externe', t => {
  const f = fixture(t);
  const notes = '\uFEFFnotes privées\r\n';
  put(f.target, 'pom.xml', '<project/>');
  put(f.target, 'AGENTS.md', notes, 0o640);
  put(f.target, '.agents/skills/java/SKILL.md', privateText, 0o640);
  const personal = put(f.target, 'opencode.json', JSON.stringify({model: privateText}), 0o640);
  const initial = snapshot(f.target);
  const args = command(f, 'init', ...selection('superpowers'));
  const preview = readonly(f, [...args, '--dry-run']);
  assert.match(preview, /manuel/i);
  assert.ok(preview.includes(methods.superpowers.reference));
  const added = preview.split('\n').filter(line => line.startsWith('+ ')).map(line => JSON.parse(line.slice(2))).join('');
  assert.ok(added.includes(guidance));
  for (const input of ['', 'oui\n', 'non\noui\n', 'manuel\nnon\n', 'manuel\noui']) readonly(f, args, 0, input);
  const nativeBefore = lstatSync(personal, {bigint:true}).ctimeNs;
  install(f, 'superpowers', 'manuel\noui\n');
  assert.equal(lstatSync(personal, {bigint:true}).ctimeNs, nativeBefore);
  assert.equal(read(f, 'AGENTS.md'), notes + added);
  assert.match(readonly(f, command(f, 'doctor')), /en attente/i);
  assert.deepEqual(JSON.parse(read(f, manifest)).resources.map(r => r.path), ['AGENTS.md']);
  writeFileSync(personal, nativeFile('superpowers'));
  assert.match(readonly(f, command(f, 'doctor')), /externe/i);
  const removal = readonly(f, command(f, 'uninstall', '--dry-run'));
  assert.match(removal, /manuelle?ment|manuel/i);
  assert.ok(removal.includes(methods.superpowers.reference));
  remove(f);
  assert.equal(readFileSync(personal, 'utf8'), nativeFile('superpowers'));
  assertModePreserved(personal, 0o640);
  assert.deepEqual(snapshot(f.target).filter(([p]) => p !== 'opencode.json'), initial.filter(([p]) => p !== 'opencode.json'));
});

test('C08 — quatre noms de configuration personnelle, référence exacte jamais adoptée', t => {
  for (const path of ['opencode.json', 'opencode.jsonc', '.opencode/opencode.json', '.opencode/opencode.jsonc']) {
    const f = fixture(t);
    put(f.target, path, nativeFile('superpowers'), 0o640);
    const before = snapshot(f.target);
    assert.match(readonly(f, command(f, 'init', ...selection('superpowers'), '--dry-run')), /externe/i);
    install(f, 'superpowers', 'manuel\noui\n');
    assert.deepEqual(JSON.parse(read(f, manifest)).resources.map(r => r.path), ['AGENTS.md']);
    assert.match(readonly(f, command(f, 'doctor')), /externe/i);
    remove(f);
    assert.deepEqual(snapshot(f.target), before);
  }
});

test('C08/C13 — conflits de référence, ambiguïtés et anciennes entrées de découverte', t => {
  const reference = methods.superpowers.reference;
  const sources = [
    {'opencode.json': JSON.stringify({plugins: [reference.replace(/#[^#]+$/, '#' + '1'.repeat(40))]})},
    {'opencode.json': JSON.stringify({plugins: [reference, reference]})},
    {'opencode.json': JSON.stringify({plugins: ['/opt/ancienne/superpowers']})},
    {'opencode.jsonc': '{// ' + privateText + '\n "plugins": []\n}'},
    {'opencode.json': '{}', '.opencode/opencode.json': '{}'},
    {'opencode.json': JSON.stringify({plugins: ['{env:SECRET}']})},
    {'.opencode/plugins/superpowers.js': Buffer.from('// témoin inerte')},
    {'.agents/skills/brainstorming/SKILL.md': 'ancien skill'}
  ];
  for (const files of sources) {
    const f = fixture(t);
    for (const [path, bytes] of Object.entries(files)) put(f.target, path, bytes, 0o600);
    const result = readonly(f, command(f, 'init', ...selection('superpowers')), 1, 'manuel\noui\n');
    assert.match(result, /conflit|diverg|ambigu|incertain|vérifier|doublon/i);
  }
});

test('C09 — la disparition du fichier géré et une référence exacte ailleurs restent distinguées', t => {
  const f = fixture(t);
  install(f);
  renameSync(join(f.target, 'opencode.json'), join(f.target, 'opencode.jsonc'));
  const report = readonly(f, command(f, 'doctor'), 1);
  assert.match(report, /manquante.*opencode\.json/);
  assert.match(report, /présente \(externe\)/);
  readonly(f, command(f, 'uninstall'), 1, 'oui\n');
});

test('C09 — disparition ou divergence de chaque ressource, diagnostic natif indépendant', t => {
  for (const path of ['AGENTS.md', 'opencode.json']) {
    for (const absent of [true, false]) {
      const f = fixture(t);
      install(f);
      if (absent) unlinkSync(join(f.target, path));
      else put(f.target, path, path === 'AGENTS.md' ? privateText : '{"plugins":[]}');
      const facts = readonly(f, command(f, 'doctor'), 1);
      assert.ok(facts.includes(path), facts);
      assert.match(facts, absent ? /manqu|absen/i : /diverg|altér/i);
      assert.match(facts, /chargement non vérifié/i);
      assert.match(facts, /activation non vérifiée/i);
      if (path === 'AGENTS.md') assert.match(facts, /présente/i);
      readonly(f, command(f, 'uninstall'), 1, 'oui\n');
      readonly(f, command(f, 'init'), 1, 'oui\n');
    }
  }
});

test('C10 — bloc Superpowers, variantes EOL, séparateurs et octets adjacents préservés', t => {
  for (const text of ['', '\uFEFF', 'Notes\n', 'Notes', 'Notes\r\n', 'Ligne\r\nNotes', 'Notes\r']) {
    const f = fixture(t);
    const file = put(f.target, 'AGENTS.md', text, 0o640);
    install(f);
    const after = read(f, 'AGENTS.md');
    assert.ok(after.startsWith(text));
    assert.ok(after.includes(guidance));
    const added = after.slice(text.length);
    assert.equal(JSON.parse(read(f, manifest)).resources.find(r => r.path === 'AGENTS.md').sha256, hash(added));
    if (text.includes('\r\n')) assert.doesNotMatch(added, /(?<!\r)\n/);
    writeFileSync(file, after + 'Ajout personnel');
    remove(f);
    assert.equal(read(f, 'AGENTS.md'), text + 'Ajout personnel');
    assertModePreserved(file, 0o640);
  }
});

test('C12 — un manifeste altéré ne délègue aucun droit de retrait', t => {
  const f = fixture(t);
  put(f.target, 'memo.md', privateText, 0o640);
  install(f);
  const original = read(f, manifest);
  for (const change of [
    m => { m.resources[0].path = '../memo.md'; },
    m => { m.resources.push({...m.resources[0], path: 'memo.md', sha256: hash(privateText)}); },
    m => { m.resources[0].source = 'personnel'; },
    m => { m.resources[0].sha256 = hash(privateText); },
    m => { m.method.commit = '9'.repeat(40); },
    m => { m.state = 'pending'; },
    m => { m.format = 4; },
    m => { m.createdDirectories = ['.']; },
    m => { m.native = {mode:'external', path:'memo.md'}; }
  ]) {
    const record = JSON.parse(original);
    change(record);
    put(f.target, manifest, JSON.stringify(record, null, 2) + '\n');
    blocked(f);
  }
});

test('C13 — entrées natives liées, spéciales, permissions dangereuses et lectures bornées', t => {
  const native = 'opencode.json';
  // Sous Windows : un lien symbolique de fichier exige un privilège (variantes
  // 1, 5), les bits de mode POSIX ne sont pas applicables (variantes 4, 6) et
  // mkfifo n'existe pas (variante 7). Les menaces équivalentes restent couvertes
  // par le lien physique, la jonction de répertoire et le dépassement de taille.
  const cases = [
    ...win32 ? [] : [f => symlinkSync(put(f.home, 'temoin', privateText), join(f.target, native))],
    f => linkSync(put(f.home, 'temoin', privateText), join(f.target, native)),
    f => linkDirectory(f.home, join(f.target, '.opencode')),
    ...win32 ? [] : [
      f => {
        put(f.target, '.opencode/plugins/notes.js', '');
        chmodSync(join(f.target, '.opencode/plugins'), 0o777);
      },
      f => {
        mkdirSync(join(f.target, '.opencode/plugins'), {recursive: true, mode: 0o700});
        symlinkSync(put(f.home, 'temoin', privateText), join(f.target, '.opencode/plugins/superpowers.js'));
      },
      f => chmodSync(put(f.target, native, '{}'), 0o666),
      f => assert.equal(spawnSync('mkfifo', [join(f.target, native)]).status, 0),
    ],
    f => put(f.target, native, '{}'.padEnd(1024 * 1024 + 1))
  ];
  for (const setup of cases) {
    const f = fixture(t);
    setup(f);
    const external = snapshot(f.home);
    readonly(f, command(f, 'init', ...selection('superpowers')), 1, 'manuel\noui\n');
    assert.deepEqual(snapshot(f.home), external);
  }
  const f = fixture(t);
  put(f.target, native, '{}'.padEnd(1024 * 1024));
  assert.match(readonly(f, command(f, 'init', ...selection('superpowers'), '--dry-run')), /manuel/i);
});

async function atPrompt(t, f, args) {
  // La cible est transmise explicitement : lancer depuis la racine du montage
  // d'essai pour pouvoir renommer la cible pendant l'aperçu (impossible sous
  // Windows si un processus y a son répertoire courant).
  const child = spawn(process.execPath, [f.cli, ...args], {cwd: f.root, env: f.env, timeout: 15000});
  t.after(() => { if (child.exitCode === null) child.kill(); });
  let output = '';
  child.stderr.setEncoding('utf8').on('data', chunk => { output += chunk; });
  const done = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', code => resolve({code, output}));
  });
  await Promise.race([new Promise(resolve => {
    child.stdout.setEncoding('utf8').on('data', chunk => {
      output += chunk;
      if (output.includes('[non] > ')) resolve();
    });
  }), done.then(result => { throw new Error('Invite absente : ' + result.output); })]);
  return async (answer = 'oui\n') => { child.stdin.end(answer); return done; };
}

test('C14 — une édition personnelle entre aperçu manuel et confirmation est conservée', async t => {
  const f = fixture(t);
  put(f.target, 'opencode.json', '{}', 0o640);
  const confirm = await atPrompt(t, f, command(f, 'init', ...selection('atelier')));
  put(f.target, 'opencode.json', JSON.stringify({model: privateText}));
  const before = snapshot(f.target);
  const result = await confirm('manuel\noui\n');
  assert.equal(result.code, 1, result.output);
  assert.ok(!result.output.includes(privateText));
  assert.deepEqual(snapshot(f.target), before);
});

test('C14 — config, cible, identité du parent, découverte et source après aperçu', async t => {
  for (const edit of [
    f => put(f.target, 'opencode.json', '{}'),
    f => put(f.target, '.opencode/opencode.jsonc', '{}'),
    f => put(f.target, '.opencode/plugins/superpowers.js', 'témoin'),
    f => {
      renameSync(f.target, f.target + '-ancien');
      mkdirSync(f.target);
    },
    f => {
      const parent = dirname(f.target);
      renameSync(parent, parent + '-ancien');
      mkdirSync(parent);
      renameSync(join(parent + '-ancien', 'cible'), f.target);
    },
    f => {
      const desc = join(f.dist, 'catalog/methods/superpowers/descriptor.json');
      writeFileSync(desc, readFileSync(desc, 'utf8') + ' ');
    },
    f => {
      const desc = join(f.dist, 'catalog/methods/superpowers/descriptor.json');
      renameSync(desc, desc + '.previous');
      writeFileSync(desc, readFileSync(desc + '.previous'), {mode: 0o600});
    }
  ]) {
    const f = fixture(t);
    put(f.target, 'notes.md', privateText);
    const confirm = await atPrompt(t, f, command(f, 'init', ...selection('superpowers')));
    edit(f);
    const before = snapshot(f.root);
    const result = await confirm();
    assert.equal(result.code, 1, result.output);
    assert.deepEqual(snapshot(f.root), before);
  }
});

test('C15 — deux aperçus simultanés avec méthode, un seul propriétaire en installation et retrait', async t => {
  const f = fixture(t);
  put(f.target, 'AGENTS.md', 'Notes');
  const before = snapshot(f.target);
  for (const op of ['init', 'uninstall']) {
    const args = command(f, op, ...(op === 'init' ? selection('superpowers') : []));
    const [left, right] = await Promise.all([atPrompt(t, f, args), atPrompt(t, f, args)]);
    const results = await Promise.all([left(), right()]);
    assert.deepEqual(results.map(r => r.code).sort(), [0, 1], JSON.stringify(results));
    if (op === 'init') {
      assert.match(readonly(f, command(f, 'doctor')), /présente/i);
      assert.equal(read(f, 'opencode.json'), nativeFile('superpowers'));
    }
  }
  assert.deepEqual(snapshot(f.target), before);
});

// Pannes uniquement dans le processus de recette. L'ordre des écritures du vrai CLI
// est observable sur disque, y compris lorsqu'un fichier créé exclusivement est encore vide.
function interruptAt(f, name, op, when) {
  const path = join(f.target, name);
  const script = `
    import fs from 'node:fs';
    import {syncBuiltinESMExports} from 'node:module';
    const original = fs[${JSON.stringify(op)}];
    fs[${JSON.stringify(op)}] = function(first, ...args) {
      const file = typeof first === 'number' ? fs.readlinkSync('/proc/self/fd/' + first) : first;
      const hit = file === ${JSON.stringify(path)} && (${JSON.stringify(op)} !== 'openSync' || args[0] === 'wx');
      if (hit && ${JSON.stringify(when)} === 'before') process.exit(70);
      const result = original.call(fs, first, ...args);
      if (hit && ${JSON.stringify(when)} === 'after') process.exit(70);
      return result;
    };
    syncBuiltinESMExports();`;
  return ['--import', 'data:text/javascript,' + encodeURIComponent(script)];
}

test('C15 — interruptions de la réservation au manifeste v3, avant et après les ressources', t => {
  const steps = [
    // opération, nom, frontière, état de AGENTS.md, état du fichier natif, diagnostic final
    ['mkdirSync', meta, 'before', 'initial', 'absent', 'initial'],
    ['mkdirSync', meta, 'after', 'initial', 'absent'],
    ['openSync', meta + '/nouveau.tmp', 'after', 'initial', 'absent'],
    ['renameSync', 'AGENTS.md', 'before', 'initial', 'absent'],
    ['renameSync', 'AGENTS.md', 'after', 'absent', 'absent'],
    ['linkSync', meta + '/nouveau.tmp', 'after', 'installed', 'absent'],
    ['unlinkSync', meta + '/nouveau.tmp', 'after', 'installed', 'absent'],
    ['openSync', 'opencode.json', 'before', 'installed', 'absent'],
    ['openSync', 'opencode.json', 'after', 'installed', 'empty'],
    ['writeFileSync', 'opencode.json', 'after', 'installed', 'complete'],
    ['openSync', manifest, 'before', 'installed', 'complete'],
    ['openSync', manifest, 'after', 'installed', 'complete'],
    ['writeFileSync', manifest, 'after', 'installed', 'complete', 'final']
  ];
  // Sous Windows, /proc est absent : les états « après écriture par
  // descripteur » (opencode.json et manifeste) ne sont pas injectables ; les
  // pas openSync correspondants couvrent les mêmes frontières.
  for (const [op, path, when, agents, native, state] of win32 ? steps.filter(s => s[0] !== 'writeFileSync') : steps) {
    const f = fixture(t);
    put(f.target, 'AGENTS.md', 'Notes', 0o640);
    run(f, command(f, 'init', ...selection('superpowers')), 70, 'oui\n', interruptAt(f, path, op, when));
    if (agents === 'absent') {
      assert.ok(!existsSync(join(f.target, 'AGENTS.md')));
      const copies = readdirSync(join(f.target, meta)).filter(n => n.startsWith('original-'));
      assert.equal(copies.length, 1);
      assert.equal(read(f, join(meta, copies[0])), 'Notes');
    } else if (agents === 'initial') assert.equal(read(f, 'AGENTS.md'), 'Notes');
    else {
      assert.ok(read(f, 'AGENTS.md').startsWith('Notes\n'));
      assert.ok(read(f, 'AGENTS.md').includes(guidance));
    }
    if (native === 'absent') assert.ok(!existsSync(join(f.target, 'opencode.json')));
    else assert.equal(read(f, 'opencode.json'), native === 'empty' ? '' : nativeFile('superpowers'));
    if (state === 'final') assert.match(readonly(f, command(f, 'doctor')), /présente/i);
    else if (state === 'initial') assert.match(readonly(f, command(f, 'doctor')), /raccordable/i);
    else blocked(f);
  }
});

test('C15 — interruptions au retrait, référence native, bloc, manifeste, verrou et dossier', t => {
  for (const [op, path, when, state] of [
    ['openSync', meta + '/retrait.lock', 'before', 'installed'],
    ['openSync', meta + '/retrait.lock', 'after'],
    ['unlinkSync', 'opencode.json', 'before'],
    ['unlinkSync', 'opencode.json', 'after'],
    ['renameSync', 'AGENTS.md', 'after'],
    ['linkSync', meta + '/nouveau.tmp', 'after'],
    ['unlinkSync', manifest, 'after'],
    ['unlinkSync', meta + '/retrait.lock', 'after'],
    ['rmdirSync', meta, 'after', 'removed']
  ]) {
    const f = fixture(t);
    put(f.target, 'AGENTS.md', 'Notes', 0o640);
    put(f.target, 'pom.xml', privateText, 0o640);
    const initial = snapshot(f.target);
    install(f);
    const installed = snapshot(f.target);
    run(f, command(f, 'uninstall'), 70, 'oui\n', interruptAt(f, path, op, when));
    assert.equal(read(f, 'pom.xml'), privateText);
    if (state === 'installed') {
      assert.deepEqual(snapshot(f.target), installed);
      assert.match(readonly(f, command(f, 'doctor')), /présente/i);
    } else if (state === 'removed') {
      assert.deepEqual(snapshot(f.target), initial);
      assert.match(readonly(f, command(f, 'doctor')), /raccordable/i);
    } else {
      if (path === 'opencode.json') assert.equal(existsSync(join(f.target, path)), when === 'before');
      if (path === manifest) assert.ok(!existsSync(join(f.target, 'opencode.json')));
      blocked(f);
    }
  }
});

test('C19 — strace suit tous les processus et appels réseau de catalog, aperçus, init, doctor et retrait des modes A/C', t => {
  const traces = mkdtempSync(join(tmpdir(), 'kit-traces-'));
  t.after(() => rmSync(traces, {recursive: true, force: true}));
  const probe = spawnSync('strace', ['-qq', '-o', join(traces, 'probe'), process.execPath, '--version'], {encoding:'utf8'});
  if (probe.error?.code === 'ENOENT' || probe.stderr?.includes('Operation not permitted')) {
    return t.skip('C19 ouvert : strace indisponible ou traçage interdit.');
  }
  assert.ifError(probe.error);
  assert.equal(probe.status, 0, probe.stderr);
  // strace est lancé par le banc. Des fichiers ordinaires pour les trois
  // flux évitent les sondages de sockets Unix que Node effectue sur les pipes hérités.
  let invocations = 0;
  for (const id of ['none', 'superpowers']) {
    const f = fixture(t);
    mkdirSync(f.env.XDG_CACHE_HOME);
    put(f.home, 'config/opencode/plugins/perso.js', '// témoin inerte');
    const homeBefore = snapshot(f.home);
    for (const args of [
      ['catalog'], command(f, 'init', ...selection(id), '--dry-run'), command(f, 'init', ...selection(id)),
      command(f, 'doctor'), command(f, 'uninstall', '--dry-run'), command(f, 'uninstall')
    ]) {
      const pass = join(traces, String(++invocations));
      mkdirSync(pass);
      const input = openSync(put(pass, 'input', 'oui\n'), 'r');
      const out = openSync(join(pass, 'stdout'), 'wx');
      const err = openSync(join(pass, 'stderr'), 'wx');
      let result;
      try {
        result = spawnSync('strace', ['-ff', '-qq', '-o', join(pass, 'trace'), '-e', 'trace=%network,%process',
          process.execPath, f.cli, ...args], {cwd:f.target, env:{...f.env, PATH:process.env.PATH}, stdio:[input, out, err], timeout:20000});
      } finally {
        [input, out, err].forEach(fd => closeSync(fd));
      }
      assert.ifError(result.error);
      assert.equal(result.status, 0, readFileSync(join(pass, 'stderr'), 'utf8'));
      let executions = 0;
      for (const file of readdirSync(pass).filter(n => n.startsWith('trace.'))) {
        for (const line of readFileSync(join(pass, file), 'utf8').split('\n').filter(Boolean)) {
          if (line.startsWith('execve(' + JSON.stringify(process.execPath) + ',')) executions++;
          else assert.match(line, /^(?:clone3?\(.*\bCLONE_THREAD\b|exit(?:_group)?\()/, line);
        }
      }
      assert.equal(executions, 1, args.join(' '));
    }
    assert.deepEqual(snapshot(f.home), homeBefore);
    assert.deepEqual(snapshot(f.target), []);
  }
  t.diagnostic(`${invocations} commandes tracées, un execve Node par commande, aucun appel réseau ni processus enfant.`);
});

// Sous Windows, les bits de mode POSIX n'existent pas sur NTFS : la garantie
// « racine inscriptible au groupe » n'est pas exprimable sans lecture d'ACL.
test('DX-A06 — cible 775 acceptée avec le Core, diagnostic précis avant raccordement OpenCode',
  {skip: win32 && 'bits de mode POSIX sans signification sur NTFS'}, t => {
  const f = fixture(t);
  for (const mode of [0o755, 0o775]) {
    chmodSync(f.target, mode);
    readonly(f, command(f, 'init', '--dry-run'));
    const text = readonly(f, command(f, 'init', '--method', 'superpowers', '--dry-run'), mode === 0o775 ? 1 : 0);
    if (mode === 0o775) assert.match(text, /racine du projet.*775.*écriture.*groupe/);
  }
});

test('CORE-A02 — le CLI reconnaît et retire les v3 antérieures sans mettre à jour AGENTS.md', t => {
  const oldCore = JSON.parse(readFileSync(join(repo, 'tests/fixtures/lot02/installations.json')))[0].installed;
  for (const [method, personal] of [['none', null], ['superpowers', 'Notes\r\n']]) {
    const f = fixture(t);
    const templatePath = join(f.dist, 'templates/AGENTS.md');
    if (personal) put(f.target, 'AGENTS.md', personal);
    const initial = snapshot(f.target);
    writeFileSync(templatePath, oldCore);
    install(f, method);
    cpSync(join(repo, 'templates/AGENTS.md'), templatePath);
    assert.match(readonly(f, command(f, 'doctor')), /intact/);
    readonly(f, command(f, 'init'));
    remove(f);
    assert.deepEqual(snapshot(f.target), initial);
  }
});

test('Toolbox — méthode de recette sélectionnable uniquement avec approbation qualifiée', t => {
  const f = fixture(t);
  const input = '2\n\n\n2\n4\n1\n1\n1\n';
  const selected = readonly(f, command(f, 'toolbox'), 0, input);
  assert.match(selected, /ai-kit init --target \. --method atelier --dry-run/);
  assert.match(selected, /atelier.*2\.0\.7/);
  const archived = fixture(t, false);
  const out = readonly(archived, command(archived, 'toolbox'), 0, '2\n\n\n2\n\n1\n1\n1\n');
  assert.doesNotMatch(out, /atelier|--method/);
});
