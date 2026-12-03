import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdirSync, readFileSync, writeFileSync, statSync, existsSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fixture} from './project-fixture.mjs';

test('Lanceur Linux : relance, fichier modifié, retrait et collision', {skip:process.platform !== 'linux'}, t => {
  const home = fixture(t);
  const bin = join(home, '.local/bin');
  mkdirSync(bin, {recursive:true});
  const launcher = join(bin, 'ai-kit');
  const env = {...process.env, HOME:home, AI_KIT_HOME:home, AI_KIT_BIN_DIR:bin, AI_KIT_NODE:process.execPath, PATH:[bin,dirname(process.execPath)].join(':')};
  const install = (...args) => spawnSync('./install.sh',args,{env,input:'oui\n',encoding:'utf8'});
  assert.equal(install().status,0);
  const original = readFileSync(launcher);
  const inode = statSync(launcher).ino;
  assert.equal(install().status,0);
  assert.equal(statSync(launcher).ino,inode);
  writeFileSync(launcher,Buffer.concat([original,Buffer.from('# personnel\n')]));
  assert.equal(install('--uninstall').status,1);
  writeFileSync(launcher,original);
  assert.equal(install('--uninstall').status,0);
  assert.equal(existsSync(launcher),false);
  writeFileSync(launcher,'personnel');
  assert.equal(install().status,1);
  assert.equal(readFileSync(launcher,'utf8'),'personnel');
});
