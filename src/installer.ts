import { randomUUID } from 'node:crypto';
import { accessSync, closeSync, constants, fchmodSync, fstatSync, linkSync, lstatSync, mkdirSync,
  openSync, readSync, readdirSync, renameSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import type { BigIntStats } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { targetPath } from './paths.ts';
import { addition, byteDiff, digest, file, hasMarker, locate, recognize, template, textIssue } from './resource.ts';

const agents = 'AGENTS.md';
const directory = '.ai-starter-kit';
const manifest = directory + '/manifest.json';
const lock = directory + '/retrait.lock';
const maxBytes = 1024 * 1024;
const id = (st: BigIntStats) => st.dev + '/' + st.ino;
const stat = (path: string) => lstatSync(path, { bigint: true, throwIfNoEntry: false });

function stamp(st: BigIntStats, bytes: Buffer | null) {
  return { id: id(st), changed: st.ctimeNs, links: st.nlink, mode: Number(st.mode & 0o7777n),
    uid: st.uid, gid: st.gid, bytes };
}
type Entry = ReturnType<typeof stamp>;

function inspectFile(path: string, limit: number, linked: boolean) {
  const st = stat(path);
  if (!st) return null;
  if (!st.isFile()) throw new Error('Destination liée ou non régulière : ' + JSON.stringify(path));
  if (st.size > limit || (st.nlink !== 1n && !linked)) return stamp(st, null);
  const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const same = () => {
      const opened = fstatSync(fd, { bigint: true });
      if (id(opened) !== id(st) || opened.ctimeNs !== st.ctimeNs) throw new Error('Fichier changé pendant la lecture.');
    };
    same();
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

type Slots = { next: string, previous: string };
function inspect(target: string, slots?: Slots, linked = false) {
  const root = targetPath(target);
  const targetId = id(lstatSync(root, {bigint: true}));
  const folder = join(root, directory);
  const dir = stat(folder);
  if (dir && !dir.isDirectory()) throw new Error('Destination réservée liée ou non répertoire.');
  const names = dir ? readdirSync(folder).sort() : [];
  const reserved = ['manifest.json', 'retrait.lock'];
  if (slots) reserved.push(slots.next, slots.previous);
  return {
    targetId, dir: dir ? id(dir) : null,
    agents: inspectFile(join(root, agents), maxBytes, linked),
    manifest: dir ? inspectFile(join(root, manifest), 4096, false) : null,
    lock: dir ? inspectFile(join(root, lock), 0, false) : null,
    next: dir && slots ? inspectFile(join(folder, slots.next), maxBytes, linked) : null,
    previous: dir && slots ? inspectFile(join(folder, slots.previous), maxBytes, false) : null,
    extras: names.filter(n => !reserved.includes(n))
  };
}

type State = ReturnType<typeof inspect>;
type Resource = NonNullable<ReturnType<typeof recognize>>;
type Command = 'init' | 'doctor' | 'uninstall';
type Diagnosis = { status: string, resource?: Resource, offset?: number };

function diagnosis(s: State): Diagnosis {
  if (s.lock) return { status: 'incomplet : retrait en cours ou interrompu' };
  if (s.dir && !s.manifest) return { status: 'incomplet ou dossier réservé personnel : manifeste absent' };
  const resource = s.manifest?.bytes && recognize(s.manifest.bytes);
  if (s.manifest && !resource) return { status: 'invalide : manifeste inconnu ou altéré' };
  if (s.extras.length) return { status: 'conflit : contenu inconnu dans le dossier géré' };
  if (!s.agents) return { status: resource ? 'manquant : AGENTS.md' : 'non installé' };
  if (s.agents.links !== 1n) return { status: 'AGENTS.md à liens physiques multiples' };
  const bytes = s.agents.bytes;
  if (!bytes) return { status: 'AGENTS.md : taille excessive' };
  if (resource?.mode === 'file') {
    return digest(bytes) === resource.hash ? { status: 'intact (fichier)', resource } : { status: 'divergent : AGENTS.md' };
  }
  const issue = textIssue(bytes);
  if (issue) return { status: 'AGENTS.md : ' + issue };
  if (s.agents.mode & 0o7000) return { status: 'permissions spéciales non prises en charge' };
  if (resource) {
    const location = locate(bytes, resource);
    if (location.issue) return { status: location.issue };
    return { status: 'intact (bloc)', resource, offset: location.offset };
  }
  if (hasMarker(bytes)) return { status: 'conflit : marqueurs préexistants sans manifeste' };
  const proposed = addition(bytes);
  if (bytes.length + proposed.bytes.length > maxBytes) return { status: 'taille excessive après ajout du bloc' };
  return { status: 'AGENTS.md personnel raccordable', resource: proposed, offset: bytes.length };
}

export function plan(op: Command, target: string) {
  const state = inspect(target);
  const { status, resource = file, offset = 0 } = diagnosis(state);
  const intact = status.startsWith('intact');
  const personal = status === 'AGENTS.md personnel raccordable';
  const vacant = status === 'non installé';
  const install = op === 'init' && (vacant || personal);
  const remove = op === 'uninstall' && intact;
  const action = install ? 'install' : remove ? 'remove' : null;
  const blocked = !(intact || vacant || (personal && op !== 'uninstall'));
  const lines = [`Cible ${JSON.stringify(target)} — ${status}`];
  if (action && resource.mode === 'block') {
    accessSync(join(target, agents), constants.W_OK);
    lines.push((install ? 'Ajouter' : 'Retirer') + ' uniquement le bloc dans AGENTS.md.',
      byteDiff(offset, resource.bytes, install, state.agents!.bytes!),
      'Remplacement avec temporaires privés dans ' + directory + '/.');
  }
  if (install) {
    lines.push(`Créer ${directory}/ et ${manifest}.`);
    if (resource.mode === 'file') lines.push('Créer AGENTS.md. Contenu exact de AGENTS.md', template.toString());
  }
  if (remove) {
    lines.push(`Créer le verrou temporaire ${lock}.`);
    if (resource.mode === 'file') lines.push('Retirer AGENTS.md.');
    lines.push(`Retirer ${manifest}, ${lock}, puis ${directory}/ vide.`,
      'Un remplacement à contenu identique peut être indétectable. Confirmer autorise aussi son retrait.');
  }
  if (!action) lines.push('Aucune modification.');
  if (state.dir && blocked) lines.push(`Conserver les ressources présentes et le dossier ${directory}/ pour diagnostic.`);
  for (const name of state.extras) lines.push('Conserver ' + JSON.stringify(directory + '/' + name));
  return { target, state, action, blocked, resource, offset, text: lines.join('\n') } as const;
}

function createFile(path: string, bytes: Buffer, personal?: Entry) {
  const fd = openSync(path, 'wx', 0o600);
  try {
    writeFileSync(fd, bytes);
    if (personal) {
      const st = fstatSync(fd, {bigint: true});
      if (st.uid !== personal.uid || st.gid !== personal.gid) throw new Error('Propriétaire ou groupe non préservable.');
      fchmodSync(fd, personal.mode);
    }
    return stamp(fstatSync(fd, {bigint: true}), bytes);
  } finally {
    closeSync(fd);
  }
}

export function apply(preview: ReturnType<typeof plan>) {
  const { target, action, resource, offset } = preview;
  if (!action || preview.blocked) return;
  const expected = { ...preview.state };
  const folder = join(target, directory);
  const path = join(target, agents);
  let slots: Slots | undefined;
  function verify() {
    if (!isDeepStrictEqual(inspect(target, slots, expected.next?.links === 2n), expected)) {
      throw new Error('Plan périmé : la cible a changé. Relancer doctor.');
    }
  }
  verify();
  if (action === 'install') {
    mkdirSync(folder, {mode: 0o700});
    expected.dir = id(lstatSync(folder, {bigint: true}));
  } else {
    expected.lock = createFile(join(target, lock), Buffer.alloc(0));
  }
  verify();

  if (resource.mode === 'block') {
    const original = expected.agents!;
    const bytes = original.bytes!;
    const after = action === 'install' ? Buffer.concat([bytes, resource.bytes]) :
      Buffer.concat([bytes.subarray(0, offset), bytes.subarray(offset + resource.bytes.length)]);
    slots = { next: 'nouveau.tmp', previous: 'original-' + randomUUID() + '.tmp' };
    const next = join(folder, slots.next);
    const previous = join(folder, slots.previous);
    verify();
    if (lstatSync(folder, {bigint: true}).dev !== lstatSync(path, {bigint: true}).dev) {
      throw new Error('Remplacement impossible entre deux systèmes de fichiers.');
    }
    expected.next = createFile(next, after, original);
    verify();
    // Déplacer l'original à l'abri. Ne jamais renommer par-dessus AGENTS.md.
    renameSync(path, previous);
    expected.previous = { ...original, changed: lstatSync(previous, {bigint: true}).ctimeNs };
    expected.agents = null;
    verify();
    linkSync(next, path); // EEXIST si un tiers a occupé le nom libéré.
    expected.next = { ...expected.next, changed: lstatSync(next, {bigint: true}).ctimeNs, links: 2n };
    expected.agents = expected.next;
    verify();
    unlinkSync(next);
    expected.agents = { ...expected.agents, changed: lstatSync(path, {bigint: true}).ctimeNs, links: 1n };
    expected.next = null;
    verify();
    unlinkSync(previous);
    expected.previous = null;
  } else if (action === 'install') {
    expected.agents = createFile(path, template);
  } else {
    unlinkSync(path);
    expected.agents = null;
  }
  verify();
  if (action === 'install') {
    expected.manifest = createFile(join(target, manifest), resource.record);
  } else {
    unlinkSync(join(target, manifest));
    expected.manifest = null;
    verify();
    unlinkSync(join(target, lock));
    expected.lock = null;
    verify();
    rmdirSync(folder);
    expected.dir = null;
  }
  verify();
}
