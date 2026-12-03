import { lstatSync, realpathSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, isAbsolute, join, parse, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const kit = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
// Racine de la distribution du kit, utilisée par l'avis Windows du doctor.
export const distributionRoot = kit;
export function underHome(path: string) {
  return contains(homedir(), path);
}

export function contains(parent: string, child: string) {
  const rest = relative(parent, child);
  return rest === '' || (rest !== '..' && !rest.startsWith('..' + sep) && !isAbsolute(rest));
}

export function targetPath(input: string, identities?: string[]) {
  // Vérifier aussi les composants avant "..", que resolve() éliminerait.
  const raw = isAbsolute(input) ? input : process.cwd() + sep + input;
  const root = parse(raw).root;
  if (process.platform === 'win32' && !/^[a-z]:[\\/]$/i.test(root)) {
    throw new Error('La cible doit se trouver sur un lecteur local.');
  }
  let current = root;
  const parts = raw.slice(root.length).split(process.platform === 'win32' ? /[\\/]/ : '/');
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') {
      current = dirname(current);
      continue;
    }
    if (process.platform === 'win32' && (part.includes(':') || /[. ]$/.test(part))) {
      throw new Error('Composant de chemin ambigu.');
    }
    if (['.git', '.ai-starter-kit', '.ssh', '.gnupg', '.aws', '.codex', '.agents'].includes(part.toLowerCase())) {
      throw new Error('Chemin réservé dans la cible.');
    }
    current = join(current, part);
    const st = lstatSync(current, {bigint: true});
    if (!st.isDirectory() || st.isSymbolicLink()) throw new Error('Cible ou parent lié ou non répertoire.');
    identities?.push(`${st.dev}/${st.ino}/${st.mode}/${st.uid}/${st.gid}`);
  }
  const protectedDirs = process.platform === 'win32'
    ? [process.env.SystemRoot, process.env.ProgramFiles].filter((p): p is string => Boolean(p))
    : ['/bin', '/boot', '/dev', '/etc', '/lib', '/lib64', '/proc', '/root', '/run', '/sbin', '/sys', '/usr', '/var'];
  if (current === root || contains(current, homedir()) || contains(current, tmpdir()) ||
      contains(current, kit) || contains(kit, current) || protectedDirs.some(p => contains(p, current))) {
    throw new Error('Cible protégée (kit, racine ou répertoire sensible).');
  }
  if (realpathSync(current) !== resolve(current)) throw new Error('Cible indirecte.');
  return current;
}
