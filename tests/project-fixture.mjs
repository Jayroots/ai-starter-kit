import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, readdirSync, lstatSync, rmSync, readlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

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
