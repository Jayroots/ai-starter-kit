import assert from 'node:assert/strict';
import { chmodSync, linkSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync,
  symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { linkDirectory, win32 } from './project-fixture.mjs';
import * as adapter from '../src/adapters/opencode/adapter.ts';

const method = JSON.parse(readFileSync(new URL('../catalog/methods/superpowers/descriptor.json', import.meta.url)));
const atelier = JSON.parse(readFileSync(new URL('./fixtures/atelier/descriptor.json', import.meta.url)));
const reference = 'superpowers@git+https://github.com/obra/superpowers.git#22f0b463e7a5e579904dd6211a520321035526f7';
const plugins = (...entries) => JSON.stringify({ plugins: entries });
function project(t) {
  const target = mkdtempSync(join(tmpdir(), 'opencode-observe-'));
  t.after(() => rmSync(target, { recursive: true, force: true }));
  return target;
}
function write(root, relative, bytes) {
  const path = join(root, relative);
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  writeFileSync(path, bytes, { mode: 0o600 });
}
function observe(root, descriptor = method) {
  assert.equal(typeof adapter.observeOpenCode, 'function');
  return adapter.observeOpenCode(root, descriptor);
}

test('C04/C08 — chaque emplacement personnel exclut une création concurrente', t => {
  for (const name of ['opencode.json', 'opencode.jsonc', '.opencode/opencode.json', '.opencode/opencode.jsonc']) {
    const root = project(t);
    assert.equal(observe(root).kind, 'absent');
    write(root, name, '{"model":"PRIVATE"}');
    assert.equal(observe(root).kind, 'pending', name);
    write(root, name, plugins(reference));
    assert.equal(observe(root).kind, 'exact', name);
    write(root, name === 'opencode.json' ? 'opencode.jsonc' : 'opencode.json', '{}');
    assert.equal(observe(root).kind, 'ambiguous', name);
  }
});

test('C08 — conflits de référence, dialecte et substitutions, sans données personnelles dans le résultat', t => {
  const root = project(t);
  const cases = [
    [plugins(reference.replace(/#[a-f0-9]+$/, '#main')), 'divergent'],
    [plugins('local-name@git+https://github.com/obra/superpowers.git#main'), 'divergent'],
    [plugins('other@npm:superpowers'), 'divergent'],
    [plugins('github:obra/superpowers#main'), 'divergent'],
    [plugins('-superpowers'), 'divergent'],
    [plugins('/tmp/PRIVATE/superpowers'), 'divergent'],
    [plugins('./PRIVATE'), 'ambiguous'],
    [plugins(reference, reference), 'ambiguous'],
    [plugins('other-plugin'), 'pending'],
    ['{"plugin":[]}', 'ambiguous'],
    ['{"model":"{env:PRIVATE}"}', 'ambiguous'],
    ['{"a":"\\u007bfile:PRIVATE}"}', 'ambiguous'],
    ['{"plugins":[],"plugi\\u006es":[]}', 'ambiguous'],
    ['// PRIVATE\n{}', 'ambiguous'],
    ['{"plugins": [42]}', 'ambiguous'],
    ['{"plugins":"PRIVATE"}', 'ambiguous'],
    ['null', 'ambiguous'],
    [Buffer.from([255]), 'ambiguous']
  ];
  for (const [bytes, kind] of cases) {
    write(root, 'opencode.jsonc', bytes);
    const result = observe(root);
    assert.equal(result.kind, kind, String(bytes));
    assert.doesNotMatch(JSON.stringify(result), /PRIVATE/);
  }
});

test('C07/C08 — entrées de découverte, homonymes et anciens skills', t => {
  for (const parent of ['.agents/skills', '.opencode/skills', '.opencode/skill']) {
    for (const name of ['brainstorming', 'superpowers', 'ask-sp-writing-plans']) {
      const root = project(t);
      write(root, parent + '/' + name + '/SKILL.md', 'PRIVATE');
      assert.equal(observe(root).kind, 'divergent');
      assert.equal(observe(root, atelier).kind, 'absent');
    }
    const root = project(t);
    write(root, parent + '/java/SKILL.md', 'PRIVATE');
    assert.equal(observe(root).kind, 'absent');
    // Entrée non régulière : lien symbolique pendant ailleurs sous POSIX ; sous
    // Windows, un lien symbolique de fichier exige un privilège — une jonction
    // déclenche le même refus fondé sur le type via lstat.
    if (win32) linkDirectory(join(root, parent), join(root, parent, 'ancien'));
    else symlinkSync('INEXISTANT', join(root, parent, 'ancien'));
    assert.equal(observe(root).kind, 'unsafe');
  }
  for (const [name, kind] of [['.opencode/plugin/superpowers.js', 'divergent'],
    ['.opencode/plugins/local.ts', 'ambiguous'], ['.opencode/plugins/local/package.json', 'ambiguous']]) {
    const root = project(t);
    write(root, name, 'PRIVATE');
    assert.equal(observe(root).kind, kind);
  }
});

test('C13 — limites de taille, modes et liens des fichiers et répertoires de découverte', t => {
  const root = project(t);
  write(root, 'opencode.json', '{}'.padEnd(1024 * 1024));
  assert.equal(observe(root).kind, 'pending');
  write(root, 'opencode.json', '{}'.padEnd(1024 * 1024 + 1));
  assert.equal(observe(root).kind, 'unsafe');
  write(root, 'opencode.json', '{}');
  const path = join(root, 'opencode.json');
  // Les refus de mode POSIX ne s'appliquent pas sous Windows (bits sans
  // signification sur NTFS) ; un lien symbolique de fichier y exige un privilège.
  for (const mode of win32 ? [] : [0o755, 0o664, 0o4644]) {
    chmodSync(path, mode);
    assert.equal(observe(root).kind, 'unsafe');
  }
  if (!win32) chmodSync(path, 0o600);
  linkSync(path, join(root, 'PRIVATE'));
  assert.equal(observe(root).kind, 'unsafe');
  rmSync(path);
  rmSync(join(root, 'PRIVATE'));
  if (win32) write(root, 'opencode.json', '{}');
  else symlinkSync('/PRIVATE', path);
  if (!win32) {
    assert.equal(observe(root).kind, 'unsafe');
    assert.match(observe(root).reason, /opencode\.json/);
  }
  rmSync(path);
  linkDirectory(join(root, 'PRIVATE'), join(root, '.opencode'));
  assert.equal(observe(root).kind, 'unsafe');
});

test('C13 — la découverte se limite à 1 024 noms immédiats', t => {
  const root = project(t);
  const entries = join(root, '.agents/skills');
  mkdirSync(entries, {recursive: true, mode: 0o700});
  for (let i = 0; i < 1024; i++) mkdirSync(join(entries, 'skill-' + i), {mode: 0o700});
  assert.equal(observe(root).kind, 'absent');
  mkdirSync(join(entries, 'supplement'), {mode: 0o700});
  const observation = observe(root);
  assert.equal(observation.kind, 'unsafe');
  assert.match(observation.reason, /\.agents\/skills/);
});

test('C14 — identité du contexte distincte du fichier créé et retiré', t => {
  const root = project(t);
  write(root, '.agents/skills/java/SKILL.md', 'PRIVATE');
  const before = observe(root).snapshot;
  write(root, 'opencode.json', plugins(reference));
  const after = observe(root).snapshot;
  assert.deepEqual(before.context, after.context);
  assert.notDeepEqual(before.managed, after.managed);
  write(root, 'opencode.jsonc', '{}');
  const other = observe(root).snapshot;
  assert.notDeepEqual(other.context, after.context);
  renameSync(join(root, 'opencode.jsonc'), join(root, 'original'));
  write(root, 'opencode.jsonc', '{}');
  assert.notDeepEqual(observe(root).snapshot.context, other.context);
  const prior = observe(root).snapshot;
  chmodSync(join(root, '.agents'), 0o500);
  assert.notDeepEqual(observe(root).snapshot.context, prior.context);
  chmodSync(join(root, '.agents'), 0o700);
});

test('C06 — retrait manuel désigne la référence approuvée et la règle native du dialecte candidat', () => {
  assert.equal(typeof adapter.manualRemovalOpenCode, 'function');
  assert.ok(adapter.manualRemovalOpenCode(method).includes(reference));
  assert.ok(adapter.manualRemovalOpenCode(method).includes('-superpowers'));
  assert.ok(!adapter.manualRemovalOpenCode(atelier).includes('superpowers'));
});
