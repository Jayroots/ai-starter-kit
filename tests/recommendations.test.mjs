import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { recommend } from '../src/recommendations.ts';

const base = { projectType: 'existing', needs: ['structure'], preference: 'guided',
  assistant: 'opencode', environment: 'personal', bootstrap: true };
const atelier = JSON.parse(readFileSync(new URL('./fixtures/atelier/descriptor.json', import.meta.url)));
const proposal = (changes = {}, methods = [], installed = null) =>
  recommend({...base, ...changes}, methods, installed);

test('Base et besoins sans ressource dédiée dans la distribution vide', () => {
  const result = proposal({needs: ['structure', 'quality', 'other']});
  assert.equal(result.method, undefined);
  assert.deepEqual(result.uncovered, ['structure', 'quality', 'other']);
  assert.match(result.reason, /aucune méthode/i);
  assert.ok(result.commands.includes('ai-kit init --target . --dry-run'));
  assert.deepEqual(result, proposal({needs: ['structure', 'quality', 'other']}));
});

test('Méthode facultative selon le besoin, la préférence, l’assistant et le réseau', () => {
  assert.equal(proposal({}, [atelier]).method?.id, 'atelier');
  assert.equal(proposal({needs: [], preference: 'method:atelier'}, [atelier]).method?.id, 'atelier');
  for (const change of [{preference:'core'}, {assistant:'other'}, {assistant:'unknown'},
    {environment:'restricted'}, {needs:['quality']}]) {
    assert.equal(proposal(change, [atelier]).method, undefined);
  }
  assert.equal(proposal({preference:'method:superpowers'}).method, undefined);
  assert.match(proposal({preference:'experimental'}).information, /Superpowers.*expérimental/);
  assert.equal(proposal({preference:'core'}).information, undefined);
});

test('Étapes adaptées au Core, au projet et au refus du bootstrap', () => {
  const intact = proposal({}, [], 'none');
  assert.deepEqual(intact.commands, ['ai-kit bootstrap --target .']);
  assert.match(proposal({projectType:'new'}).bootstrap, /lorsque/i);
  assert.match(proposal({projectType:'unknown'}).bootstrap, /précis/i);
  assert.deepEqual(proposal({bootstrap:false}, [], 'none').commands, []);
  assert.deepEqual(proposal({assistant:'other'}, [], 'none').uncovered, ['structure']);
  assert.doesNotMatch(proposal({assistant:'other'}, [], 'none').commands.join(' '), /bootstrap/);
  const installed = proposal({preference:'method:atelier'}, [atelier], 'none');
  assert.doesNotMatch(installed.commands.join(' '), /init|uninstall/);
});

test('Rappels distincts pour un client, un réseau restreint et un autre assistant', () => {
  assert.match(proposal({environment:'professional'}).warnings.join(' '), /confidenti/i);
  assert.match(proposal({environment:'restricted'}).warnings.join(' '), /réseau/i);
  assert.match(proposal({assistant:'other'}).warnings.join(' '), /compatibilité.*vérifier/i);
});
