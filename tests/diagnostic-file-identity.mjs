// Exécuter avec chaque runtime à comparer, depuis un volume NTFS temporaire.
import { closeSync, fstatSync, lstatSync, mkdtempSync, openSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'ai-kit-stat-'));
const path = join(dir, 'temoin');
function report(label, st) {
  console.log(label, ...['dev', 'ino', 'ctimeNs', 'birthtimeNs', 'mtimeNs', 'mode', 'nlink']
    .map(key => key + '=' + st[key]));
}
console.log(process.platform, process.version, 'libuv', process.versions.uv);
try {
  const fd = openSync(path, 'wx', 0o600);
  try {
    writeFileSync(fd, 'W4');
    report('fstat après écriture', fstatSync(fd, {bigint: true}));
    report('lstat avant fermeture', lstatSync(path, {bigint: true}));
  } finally { closeSync(fd); }
  report('lstat après fermeture', lstatSync(path, {bigint: true}));
  const read = openSync(path, 'r');
  try { report('fstat en lecture', fstatSync(read, {bigint: true})); }
  finally { closeSync(read); }
} finally { rmSync(dir, {recursive: true}); }
