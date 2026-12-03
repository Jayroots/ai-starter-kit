import { closeSync, constants, fstatSync, lstatSync, openSync, readSync } from 'node:fs';
import type { BigIntStats } from 'node:fs';

export const id = (st: BigIntStats) => st.dev + '/' + st.ino;
export const stat = (path: string) => lstatSync(path, { bigint: true, throwIfNoEntry: false });

export const win32 = process.platform === 'win32';
// Sous Windows, O_NOFOLLOW et O_NONBLOCK n'existent pas ; construire les flags
// explicitement plutôt que d'additionner des constantes undefined (silencieusement 0).
export const safeOpenFlags = win32 ? constants.O_RDONLY
  : constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK;
// Les masques de politique POSIX ne décrivent pas les ACL Windows. On conserve
// toutefois le mode observé (dont la lecture seule) dans les comparaisons d’état.
export function unsafePosix(mode: bigint | number, mask: bigint | number) {
  if (win32) return false;
  const bits = typeof mode === 'bigint' ? mode : BigInt(mode);
  const refused = typeof mask === 'bigint' ? mask : BigInt(mask);
  return (bits & refused) !== 0n;
}

export function sameFileState(a: BigIntStats, b: BigIntStats | undefined) {
  return b?.isFile() && a.dev === b.dev && a.ino === b.ino && a.ctimeNs === b.ctimeNs &&
    a.mode === b.mode && a.size === b.size && a.nlink === b.nlink && a.mtimeNs === b.mtimeNs;
}

export function stamp(st: BigIntStats, bytes: Buffer | null) {
  return { id: id(st), changed: st.ctimeNs, links: st.nlink, mode: Number(st.mode & 0o7777n),
    uid: st.uid, gid: st.gid, bytes };
}
export type Entry = ReturnType<typeof stamp>;

export function inspectFile(path: string, limit: number, linked: boolean, largeManifest = false) {
  const st = stat(path);
  if (!st) return null;
  if (!st.isFile()) throw new Error('Destination liée ou non régulière : ' + JSON.stringify(path));
  if (st.size > limit || (st.nlink !== 1n && !linked)) return stamp(st, null);
  const fd = openSync(path, safeOpenFlags);
  try {
    const same = () => {
      const opened = fstatSync(fd, { bigint: true });
      if (!sameFileState(st, opened) || !sameFileState(st, stat(path))) throw new Error('Fichier changé pendant la lecture.');
    };
    same();
    if (largeManifest && st.size > 4096n) {
      // Seul le format 3 canonique peut dépasser le plafond historique.
      const prefix = Buffer.from('{\n  "format": 3,');
      const header = Buffer.alloc(prefix.length);
      if (readSync(fd, header, 0, header.length, 0) !== header.length || !header.equals(prefix)) return stamp(st, null);
    }
    const bytes = Buffer.alloc(Number(st.size));
    let pos = 0;
    while (pos < bytes.length) {
      const count = readSync(fd, bytes, pos, bytes.length - pos, pos);
      if (!count) throw new Error('Lecture interrompue.');
      pos += count;
    }
    same();
    return stamp(st, bytes);
  } finally {
    closeSync(fd);
  }
}
