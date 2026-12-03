import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, readdirSync, lstatSync, rmSync, readlinkSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
import { join, resolve } from 'node:path';

export const win32 = process.platform === 'win32';

// Sous Windows, fchmod ne gère que l'attribut lecture seule : on garantit que le
// fichier publié reste inscriptible quand le fichier personnel l'était. Ailleurs,
// les bits de permission ordinaires sont conservés et comparés exactement.
export function assertModePreserved(path, expected) {
  const mode = lstatSync(path).mode & 0o777;
  if (win32) assert.ok((mode & 0o200) !== 0, 'fichier inscriptible attendu, mode ' + mode.toString(8));
  else assert.equal(mode, expected);
}

// Lien de répertoire sans privilège : jonction sous Windows, lien symbolique ailleurs.
export function linkDirectory(target, path) {
  symlinkSync(resolve(target), path, win32 ? 'junction' : 'dir');
}

export function fixture(t, files = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'kit-lot01-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [path, data] of Object.entries(files)) {
    mkdirSync(resolve(dir, path, '..'), { recursive: true });
    writeFileSync(join(dir, path), data);
  }
  return dir;
}

export function snapshot(dir) {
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

// Instrumentation des sous-processus de recette, y compris si un numéro est réutilisé.
export const trackDescriptors = `
  const pathsByFd = new Map();
  const openFile = fs.openSync, closeFile = fs.closeSync;
  fs.openSync = (path, ...args) => {
    const fd = openFile(path, ...args);
    pathsByFd.set(fd, path);
    return fd;
  };
  fs.closeSync = fd => { pathsByFd.delete(fd); return closeFile(fd); };
`;
