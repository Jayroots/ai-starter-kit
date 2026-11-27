import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {readApprovedCatalog} from '../src/catalog.ts';
import {buildInstallation, recognizeInstallation} from '../src/manifest.ts';
import {inspectFile} from '../src/inspect-file.ts';

const read = path => readFileSync(new URL(path, import.meta.url));
const encode = doc => Buffer.from(JSON.stringify(doc, null, 2) + '\n');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const historical = JSON.parse(read('fixtures/lot02/installations.json'));
const guidance = 'Réponds directement aux questions simples et traite les micro-corrections sans workflow formel. Pour une tâche complexe, applique la méthode Superpowers officielle. Respecte la demande explicite du développeur de travailler sans méthode.';
const descriptor = 'b000dde6f1ead17db45b57f344dccddda436eca12fed0022dd4cb064818d868d';

function approved(t) {
  const root = mkdtempSync(join(tmpdir(), 'kit-manifeste-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  const folder = join(root, 'catalog/methods/superpowers');
  mkdirSync(folder, {recursive: true, mode: 0o700});
  writeFileSync(join(folder, 'descriptor.json'), read('../catalog/methods/superpowers/descriptor.json'), {mode: 0o600});
  return readApprovedCatalog(root, [{id: 'superpowers', repository: 'https://github.com/obra/superpowers', sha256: descriptor}])[0];
}

test('C03/C04/C10 — une ressource indépendante et l’inventaire du choix réellement accepté', t => {
  const method = approved(t);
  for (const fixture of historical) {
    const personal = fixture.before === null ? null : Buffer.from(fixture.before);
    for (const native of ['none', 'created', 'manual']) {
      const selected = native === 'none' ? undefined : method;
      const installed = buildInstallation(personal, selected, native);
      const doc = JSON.parse(installed.record);
      assert.equal(doc.format, 3);
      assert.equal(doc.mode, personal === null ? 'file' : 'block');
      assert.deepEqual(doc.createdDirectories, ['.ai-starter-kit']);
      assert.equal(doc.native.choice, native);
      assert.deepEqual(doc.resources.map(r => r.path), native === 'created' ? ['AGENTS.md','opencode.json'] : ['AGENTS.md']);
      const eol = installed.resource.eol === 'CRLF' ? '\r\n' : '\n';
      const bare = fixture.installed.slice((fixture.before ?? '').length);
      const expected = native === 'none' ? bare : doc.mode === 'file' ? bare + '- ' + guidance + eol :
        bare.replace('<!-- END AI STARTER KIT -->', '- ' + guidance + eol + '<!-- END AI STARTER KIT -->');
      // Le v3 antérieur utilisait exactement les instructions figées du lot 02.
      const oldRecord = JSON.parse(installed.record);
      oldRecord.resources[0].sha256 = hash(Buffer.from(expected));
      assert.deepEqual(recognizeInstallation(encode(oldRecord), [method])?.resource.bytes, Buffer.from(expected));
      const oldCore = historical[0].installed;
      const currentCore = read('../templates/AGENTS.md').toString();
      assert.ok(currentCore.startsWith(oldCore));
      const extra = currentCore.slice(oldCore.length).replaceAll('\n', eol);
      const boundary = selected ? '- ' + guidance : '<!-- END AI STARTER KIT -->';
      const current = doc.mode === 'file' && !selected ? expected + extra :
        expected.replace(boundary, extra + boundary);
      assert.deepEqual(installed.resource.bytes, Buffer.from(current));
      assert.equal(doc.resources[0].sha256, hash(Buffer.from(current)));
      if (selected) {
        assert.equal(doc.method.descriptorSha256, descriptor);
        assert.equal(doc.method.commit, '22f0b463e7a5e579904dd6211a520321035526f7');
      } else assert.deepEqual(doc.method, {id:'none'});
      assert.deepEqual(recognizeInstallation(installed.record, [method]), installed);
    }
  }
});

test('C12/C13 — seul le manifeste canonique recalculé peut inventorier une ressource', t => {
  const method = approved(t);
  const installed = buildInstallation(null, method, 'created');
  assert.equal(recognizeInstallation(installed.record, []), undefined);
  const change = [
    doc => {doc.format = 4;}, doc => {doc.state = 'pending';},
    doc => {doc.resources[1].path = '../sentinelle';}, doc => {doc.resources.reverse();},
    doc => {doc.resources[1].source = 'externe';}, doc => {doc.createdDirectories.push('.opencode');},
    doc => {doc.resources.push({...doc.resources[0], path: 'secret'});},
    doc => {doc.method.repository = 'https://github.com/example/substitution';},
    doc => {doc.method.descriptorSha256 = '0'.repeat(64);},
    doc => {doc.native.choice = 'manual';}, doc => {doc.native.loaded = true;}
  ];
  for (const edit of change) {
    const doc = JSON.parse(installed.record);
    edit(doc);
    assert.equal(recognizeInstallation(encode(doc), [method]), undefined);
  }
  for (const invalid of [Buffer.from('null'), Buffer.from('[]'), Buffer.from('{}'), Buffer.alloc(65537),
    Buffer.from(JSON.stringify(JSON.parse(installed.record))), Buffer.concat([installed.record, Buffer.from('\n')])]) {
    assert.equal(recognizeInstallation(invalid, [method]), undefined);
  }
  for (const choice of ['created', 'manual']) assert.throws(() => buildInstallation(null, undefined, choice));
  assert.throws(() => buildInstallation(null, method, 'none'));
});

test('C16 — reconnaissance exacte des sept états historiques à partir des fixtures figées', () => {
  const states = [
    {before:null, installed:read('fixtures/lot01/AGENTS.md').toString(), manifest:read('fixtures/lot01/manifest.json').toString()},
    ...historical
  ];
  for (const state of states) {
    const record = Buffer.from(state.manifest);
    const previous = recognizeInstallation(record, []);
    assert.equal(previous.native, 'none');
    assert.equal(previous.method, undefined);
    assert.deepEqual(previous.resource.bytes, Buffer.from(state.installed.slice((state.before ?? '').length)));
    assert.equal(recognizeInstallation(Buffer.concat([record, Buffer.from(' ')]), []), undefined);
    assert.equal(recognizeInstallation(Buffer.concat([record, Buffer.alloc(4097, 32)]), []), undefined);
  }
});

test('C13 — limites de lecture physique du manifeste selon son en-tête canonique', t => {
  const root = mkdtempSync(join(tmpdir(), 'kit-plafonds-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  const path = join(root, 'manifest.json');
  for (const [format, size, bodyRead] of [[1,4096,true], [1,4097,false], [2,4096,true], [2,4097,false],
    [3,65536,true], [3,65537,false], [4,65536,false]]) {
    const data = encode({format}).toString().replace('\n}', ',\n  "test": true\n}').padEnd(size);
    writeFileSync(path, data, {mode: 0o600});
    const entry = inspectFile(path, 65536, false, true);
    assert.equal(entry.bytes?.length ?? null, bodyRead ? size : null);
    if (bodyRead) assert.equal(recognizeInstallation(entry.bytes, []), undefined);
  }
});
