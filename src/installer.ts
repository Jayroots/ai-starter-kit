import { createHash } from 'node:crypto';
import { closeSync, constants, fstatSync, lstatSync, mkdirSync, openSync, readFileSync,
  readdirSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import type { BigIntStats } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { targetPath } from './paths.ts';

const agents = 'AGENTS.md';
const directory = '.ai-starter-kit';
const manifest = directory + '/manifest.json';
const lock = directory + '/retrait.lock';
const template = readFileSync(new URL('../templates/AGENTS.md', import.meta.url));
const digest = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
const packageInfo = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const record = Buffer.from(JSON.stringify({
  format: 1, kitVersion: packageInfo.version, state: 'installed',
  resources: [{ path: agents, sha256: digest(template), source: 'templates/AGENTS.md' }]
}, null, 2) + '\n');

function id(st: BigIntStats) {
  return st.dev + '/' + st.ino;
}

function stat(path: string) {
  return lstatSync(path, { bigint: true, throwIfNoEntry: false });
}

function fileStamp(st: BigIntStats, matches: boolean) {
  return { id: id(st), changed: String(st.ctimeNs), matches };
}

function inspectFile(path: string, expected?: Buffer) {
  const st = stat(path);
  if (!st) return null;
  if (!st.isFile()) throw new Error('Destination liée ou non régulière : ' + JSON.stringify(path));
  let matches = false;
  if (expected && st.nlink === 1n && st.size === BigInt(expected.length)) {
    const fd = openSync(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | constants.O_NONBLOCK);
    try {
      const opened = fstatSync(fd, {bigint: true});
      if (!opened.isFile() || id(opened) !== id(st)) throw new Error('Fichier remplacé pendant la lecture.');
      matches = readFileSync(fd).equals(expected);
    } finally {
      closeSync(fd);
    }
  }
  return fileStamp(st, matches);
}

function inspect(target: string) {
  const root = targetPath(target);
  const targetId = id(lstatSync(root, {bigint: true}));
  const folder = join(root, directory);
  const dir = stat(folder);
  if (dir && !dir.isDirectory()) throw new Error('Destination réservée liée ou non répertoire.');
  const names = dir ? readdirSync(folder).sort() : [];
  return {
    targetId, dir: dir ? id(dir) : null,
    agents: inspectFile(join(root, agents), dir ? template : undefined),
    manifest: dir ? inspectFile(join(root, manifest), record) : null,
    lock: dir ? inspectFile(join(root, lock)) : null,
    extras: names.filter(n => n !== 'manifest.json' && n !== 'retrait.lock')
  };
}

type State = ReturnType<typeof inspect>;
type Command = 'init' | 'doctor' | 'uninstall';

function diagnosis(s: State) {
  if (!s.dir) return s.agents ? 'AGENTS.md personnel non raccordé (lot 02)' : 'non installé';
  if (s.lock) return 'incomplet : retrait en cours ou interrompu';
  if (!s.manifest) return 'incomplet ou dossier réservé personnel : manifeste absent';
  if (!s.manifest.matches) return 'invalide : manifeste inconnu ou altéré';
  if (s.extras.length) return 'conflit : contenu inconnu dans le dossier géré';
  if (!s.agents) return 'manquant : AGENTS.md';
  if (!s.agents.matches) return 'divergent : AGENTS.md';
  return 'intact';
}

export function plan(op: Command, target: string) {
  const state = inspect(target);
  const status = diagnosis(state);
  const install = op === 'init' && status === 'non installé';
  const remove = op === 'uninstall' && status === 'intact';
  const action = install ? 'install' : remove ? 'remove' : null;
  const personal = !state.dir && Boolean(state.agents);
  const blocked = status !== 'intact' && status !== 'non installé' && !(op === 'doctor' && personal);
  const lines = [`Cible ${JSON.stringify(target)} — ${status}`];
  if (install) lines.push(`Créer ${directory}/, ${agents} et ${manifest}.`, 'Contenu exact de AGENTS.md', template.toString());
  if (remove) lines.push(`Créer le verrou temporaire ${lock}.`,
    `Retirer ${agents}, ${manifest}, ${lock}, puis ${directory}/ vide.`,
    'Un remplacement à contenu identique peut être indétectable. Confirmer autorise aussi son retrait.');
  if (!action) lines.push('Aucune modification.');
  if (personal) lines.push('Conserver AGENTS.md.');
  if (state.dir && blocked) lines.push(`Conserver les ressources présentes et le dossier ${directory}/ pour diagnostic.`);
  for (const name of state.extras) lines.push('Conserver ' + JSON.stringify(directory + '/' + name));
  return { target, state, action, blocked, text: lines.join('\n') } as const;
}

function createFile(path: string, bytes: Buffer, matches: boolean) {
  const fd = openSync(path, 'wx', 0o600);
  try {
    writeFileSync(fd, bytes);
    return fileStamp(fstatSync(fd, {bigint: true}), matches);
  } finally {
    closeSync(fd);
  }
}

export function apply(preview: ReturnType<typeof plan>) {
  const { target, action } = preview;
  const expected = { ...preview.state };
  function verify() {
    if (!isDeepStrictEqual(inspect(target), expected)) {
      throw new Error('Plan périmé : la cible a changé. Relancer doctor.');
    }
  }

  verify();
  if (action === 'install') {
    // mkdir exclusif réserve la cible. Seul le manifeste final valide l'installation.
    const folder = join(target, directory);
    mkdirSync(folder, {mode: 0o700});
    expected.dir = id(lstatSync(folder, {bigint: true}));
    verify();
    expected.agents = createFile(join(target, agents), template, true);
    verify();
    expected.manifest = createFile(join(target, manifest), record, true);
    verify();
  } else if (action === 'remove') {
    expected.lock = createFile(join(target, lock), Buffer.alloc(0), false);
    verify();
    unlinkSync(join(target, agents));
    expected.agents = null;
    verify();
    unlinkSync(join(target, manifest));
    expected.manifest = null;
    verify();
    unlinkSync(join(target, lock));
    expected.lock = null;
    verify();
    rmdirSync(join(target, directory));
    expected.dir = null;
    verify();
  }
}
