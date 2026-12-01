import { randomUUID } from 'node:crypto';
import { accessSync, closeSync, constants, fchmodSync, fstatSync, linkSync, lstatSync, mkdirSync,
  openSync, readdirSync, renameSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import type { BigIntStats } from 'node:fs';
import { targetPath, distributionRoot, underHome } from './paths.ts';
import { byteDiff, digest, hasMarker, locate, textIssue } from './resource.ts';
import { descriptorIdentity, describeMethod, distributedMethods, qualifiedHost, type ApprovedMethod } from './catalog.ts';
import { manualRemovalOpenCode, observeOpenCode, renderOpenCode } from './adapters/opencode/adapter.ts';
import { buildInstallation, recognizeInstallation } from './manifest.ts';
import type { Installation } from './manifest.ts';
import { id, inspectFile, stamp, stat, unsafePosix, win32 } from './inspect-file.ts';
import type { Entry } from './inspect-file.ts';
import { showPath } from './ui.ts';

const agents = 'AGENTS.md';
const directory = '.ai-starter-kit';
const manifest = directory + '/manifest.json';
const lock = directory + '/retrait.lock';
const maxBytes = 1024 * 1024;
const directoryStamp = (st: BigIntStats) => [id(st), st.mode, st.uid, st.gid].join('/');
type Slots = { next: string, previous: string };
function inspect(target: string, slots?: Slots, linked = false) {
  const parents: string[] = [];
  const root = targetPath(target, parents);
  if (unsafePosix(lstatSync(root).mode, 0o7002)) throw new Error('Permissions dangereuses sur la cible.');
  const folder = join(root, directory);
  const dir = stat(folder);
  if (dir && !dir.isDirectory()) throw new Error('Destination réservée liée ou non répertoire.');
  if (dir && unsafePosix(dir.mode, 0o7002n)) throw new Error('Permissions dangereuses sur le dossier réservé.');
  const names = dir ? readdirSync(folder).sort() : [];
  const reserved = ['manifest.json', 'retrait.lock'];
  if (slots) reserved.push(slots.next, slots.previous);
  return {
    parents, dir: dir ? directoryStamp(dir) : null,
    agents: inspectFile(join(root, agents), maxBytes, linked),
    manifest: dir ? inspectFile(join(root, manifest), 65536, false, true) : null,
    lock: dir ? inspectFile(join(root, lock), 0, false) : null,
    next: dir && slots ? inspectFile(join(folder, slots.next), maxBytes, linked) : null,
    previous: dir && slots ? inspectFile(join(folder, slots.previous), maxBytes, false) : null,
    extras: names.filter(n => !reserved.includes(n))
  };
}

type State = ReturnType<typeof inspect>;
type Command = 'init' | 'doctor' | 'uninstall';

function diagnosis(s: State, installed?: Installation) {
  if (s.lock) return { status: 'incomplet : retrait en cours ou interrompu' };
  if (s.dir && !s.manifest) return { status: 'incomplet ou dossier réservé personnel : manifeste absent' };
  if (s.manifest && !installed) return { status: 'invalide : manifeste inconnu ou altéré' };
  if (s.manifest && unsafePosix(s.manifest.mode, 0o7113)) return { status: 'permissions dangereuses sur le manifeste' };
  if (s.extras.length) return { status: 'conflit : contenu inconnu dans le dossier géré' };
  if (!s.agents) return { status: installed ? 'manquant : AGENTS.md' : 'non installé' };
  if (s.agents.links !== 1n) return { status: 'AGENTS.md à liens physiques multiples' };
  const bytes = s.agents.bytes;
  if (!bytes) return { status: 'AGENTS.md : taille excessive' };
  if (unsafePosix(s.agents.mode, 0o7002)) return { status: 'permissions dangereuses sur AGENTS.md' };
  const resource = installed?.resource;
  if (resource?.mode === 'file') {
    return { status: digest(bytes) === resource.hash ? 'intact (fichier)' : 'divergent : AGENTS.md' };
  }
  const issue = textIssue(bytes);
  if (issue) return { status: 'AGENTS.md : ' + issue };
  if (resource) {
    const location = locate(bytes, resource);
    if (location.issue) return { status: location.issue };
    return { status: 'intact (bloc)', offset: location.offset };
  }
  if (hasMarker(bytes)) return { status: 'conflit : marqueurs préexistants sans manifeste' };
  return { status: 'AGENTS.md personnel raccordable', offset: bytes.length };
}

function planNative(target: string, method: ApprovedMethod | undefined, installed: Installation | undefined,
  action: 'install' | 'remove' | null) {
  const observed = method ? observeOpenCode(target, method) : null;
  const rendered = method ? renderOpenCode(method) : null;
  const native = installed?.native ?? (!observed ? 'none' : observed.kind === 'absent' ? 'created' : 'manual');
  const install = action === 'install';
  const remove = action === 'remove';
  let blocked = false;
  const lines: string[] = [];
  let nativeFile: Entry | null = null;
  if (method && observed && rendered) {
    lines.push(describeMethod(method),
      `OpenCode V2, version prévue par cette distribution : ${qualifiedHost(method) ?? 'qualification retirée'}. Vérifier les sources parentes et globales, les surcharges et le service actif.`,
      'Chargement non vérifié. Activation non vérifiée.');
    const conflict = ['divergent', 'ambiguous', 'unsafe'].includes(observed.kind);
    if (observed.kind === 'unsafe' || (conflict && !(remove && native === 'manual'))) blocked = true;
    if (native === 'created' && installed && observed.kind !== 'unsafe') {
      nativeFile = inspectFile(join(target, rendered.path), 65536, false);
      if (!nativeFile?.bytes?.equals(Buffer.from(rendered.content))) {
        lines.push((nativeFile ? 'Ressource divergente' : 'Ressource manquante') + ' : ' + rendered.path);
        blocked = true;
      }
    }
    const labels = {absent: installed && native === 'manual' ? 'en attente' : 'absente', pending: native === 'manual' ? 'en attente' : 'absente',
      exact: native === 'created' && nativeFile ? 'présente (gérée)' : 'présente (externe)',
      divergent: 'divergente', ambiguous: 'ambiguë', unsafe: 'à vérifier (chemin ou permissions dangereux)'};
    lines.push('Référence native ' + labels[observed.kind] + '. ' + observed.reason);
    if (blocked) lines.push('Raccordement suspendu. Examiner les sources locales avec le propriétaire.');
    if (action && !blocked) {
      lines.push('Arrêter l’hôte et ses services avant toute mutation. Un service actif pourrait charger du code dès l’écriture.',
        install ? 'Confirmer uniquement après vérification de la version exacte et de ces conditions. Si la version est inconnue, choisir none.' :
          'Confirmer après arrêt du service.');
      if (native === 'manual') {
        lines.push(remove ? manualRemovalOpenCode(method) :
          'Raccordement manuel dans la configuration personnelle. Seul le propriétaire peut y inscrire la référence.',
          rendered.content);
      } else lines.push((install ? 'Créer exclusivement ' : 'Retirer le fichier géré intact ') + rendered.path, rendered.content);
    }
  }
  return {native, observed, rendered, nativeFile, blocked, lines};
}

export function plan(op: Command, target: string, selection?: string, verbose = false, showContent = true) {
  const methods = distributedMethods();
  const selected = methods.find(method => method.id === selection);
  if (selection && selection !== 'none' && !selected) throw new Error('Méthode inconnue ou non approuvée. Consulter catalog pour les choix disponibles.');
  const state = inspect(target);
  const installed = state.manifest?.bytes ? recognizeInstallation(state.manifest.bytes, methods) : undefined;
  if (selected && !qualifiedHost(selected) && installed?.method !== selected) {
    throw new Error('Méthode sans version hôte qualifiée pour une nouvelle installation.');
  }
  const { status, offset = 0 } = diagnosis(state, installed);
  const intact = status.startsWith('intact');
  const personal = status === 'AGENTS.md personnel raccordable';
  const vacant = status === 'non installé';
  const install = op === 'init' && (vacant || personal);
  const remove = op === 'uninstall' && intact;
  const action = install ? 'install' : remove ? 'remove' : null;
  let blocked = !(intact || vacant || (personal && op !== 'uninstall'));
  const lines = [`Cible ${showPath(target)} — ${intact ? 'AGENTS.md ' : ''}${status}`];
  if (installed && selection && selection !== (installed.method?.id ?? 'none')) {
    blocked = true;
    lines.push('Changement de méthode refusé. Retirer d’abord l’installation intacte.');
  }
  const method = installed?.method ?? (install ? selected : undefined);
  const integration = planNative(target, method, installed, action);
  const {native, observed, rendered, nativeFile} = integration;
  lines.push(...integration.lines);
  blocked ||= integration.blocked;
  if (!method && (!state.dir || installed)) lines.push('Méthode : none (Core seul).');
  const installation = installed ?? buildInstallation(personal ? state.agents!.bytes : null, method, native);
  const resource = installation.resource;
  const manualConsent = install && native === 'manual';
  if (personal && state.agents!.bytes!.length + resource.bytes.length > maxBytes) {
    blocked = true;
    lines.push('AGENTS.md : taille excessive après ajout du bloc.');
  }
  if (action && !blocked && resource.mode === 'block') {
    accessSync(join(target, agents), constants.W_OK);
    lines.push((install ? 'Ajouter' : 'Retirer') + ' uniquement le bloc dans AGENTS.md. Conserver le texte personnel.',
      byteDiff(offset, resource.bytes, install, state.agents!.bytes!),
      'Remplacement avec temporaires privés dans ' + directory + '/.');
    if (process.platform === 'win32') {
      lines.push('Sous Windows, le nouveau fichier est créé dans .ai-starter-kit. Vérifier ses ACL avant et après remplacement si AGENTS.md porte des autorisations spécifiques.');
    }
  }
  if (install && !blocked) {
    lines.push('Fichiers à créer', `  ${manifest}`);
    if (resource.mode === 'file') {
      lines.push('  AGENTS.md');
      if (showContent) lines.push('Contenu exact de AGENTS.md', resource.bytes.toString());
    }
  }
  if (remove && !blocked) {
    lines.push(`Créer le verrou temporaire ${lock}.`);
    if (resource.mode === 'file') lines.push('Retirer AGENTS.md.');
    lines.push(`Retirer ${manifest}, ${lock}, puis ${directory}/ vide.`,
      'Un remplacement à contenu identique peut être indétectable. Confirmer autorise aussi son retrait.');
  }
  if (verbose && (installed || (install && !blocked))) {
    lines.push(installed ? 'Manifeste installé' : 'Manifeste prévu', installation.record.toString());
  }
  if (!action || blocked) lines.push('Aucune modification.');
  if (state.dir && blocked) lines.push(`Conserver les ressources présentes et le dossier ${directory}/ pour diagnostic.`);
  for (const name of state.extras) lines.push('Conserver ' + JSON.stringify(directory + '/' + name));
  if (op === 'doctor' && process.platform === 'win32') {
    // Aucune lecture d'ACL NTFS : l'avis rappelle l'hypothèse de confiance, sans bloquer.
    lines.push('Avis Windows : les ACL NTFS ne sont pas vérifiées. Utiliser uniquement des emplacements de confiance, non modifiables par des utilisateurs non autorisés.');
    if (!underHome(resolve(target)) || !underHome(distributionRoot)) {
      lines.push('Cible ou distribution hors du profil utilisateur : vérifier les droits d’accès avec le propriétaire.');
    }
  }
  return { target, state, status, action, blocked, resource, offset, installation, rendered, observed,
    nativeFile, manualConsent, text: lines.join('\n') } as const;
}

function createFile(path: string, bytes: Buffer, personal?: Entry) {
  const fd = openSync(path, 'wx', 0o600);
  try {
    writeFileSync(fd, bytes);
    if (personal) {
      const st = fstatSync(fd, {bigint: true});
      if (st.uid !== personal.uid || st.gid !== personal.gid) throw new Error('Propriétaire ou groupe non préservable.');
      if (Number(st.mode & 0o7777n) !== personal.mode) fchmodSync(fd, personal.mode);
    }
    return stamp(fstatSync(fd, {bigint: true}), bytes);
  } finally {
    closeSync(fd);
  }
}

// Sous Windows, NTFS met à jour l'heure de changement d'état (ctimeNs) de façon
// différée : deux lectures d'un même fichier non modifié peuvent diverger. Les
// comparaisons d'état entre l'aperçu et l'application neutralisent donc ce champ
// sur les seules entrées d'identité (agents, manifest, lock, next, previous) ;
// l'identité (dev/ino), le mode, les liens et le contenu suffisent à détecter un
// changement réel. Limitation acceptée : une modification purement horodatée
// (utimes, sans autre changement) n'invalide plus le plan sous Windows.
const sansHorodatage = (entry: Entry | null) => win32 && entry ? {...entry, changed: 0n} : entry;

function comparable(state: State) {
  if (!win32) return state;
  return {...state, agents: sansHorodatage(state.agents), manifest: sansHorodatage(state.manifest),
    lock: sansHorodatage(state.lock), next: sansHorodatage(state.next), previous: sansHorodatage(state.previous)};
}

export function apply(preview: ReturnType<typeof plan>) {
  const { target, action, resource, offset } = preview;
  if (!action || preview.blocked) return;
  const expected = { ...preview.state };
  const folder = join(target, directory);
  const path = join(target, agents);
  const {method, native} = preview.installation;
  const nativePath = preview.rendered && join(target, preview.rendered.path);
  let nativeFile = preview.nativeFile;
  let slots: Slots | undefined;
  function nativeUnchanged() {
    if (!method || !preview.observed || !nativePath) return true;
    const current = distributedMethods().find(item => item.id === method.id);
    if (!current || descriptorIdentity(current) !== descriptorIdentity(method)) return false;
    const {snapshot, kind} = observeOpenCode(target, current);
    const before = preview.observed.snapshot;
    if (native === 'manual') return kind === preview.observed.kind && isDeepStrictEqual(snapshot, before);
    return snapshot.context === before.context && kind === (nativeFile ? 'exact' : 'absent') &&
      // Même neutralisation que l'état : le ChangeTime NTFS du fichier natif peut
      // être actualisé de façon différée entre l'aperçu et l'application.
      isDeepStrictEqual(sansHorodatage(inspectFile(nativePath, 65536, false)), sansHorodatage(nativeFile));
  }
  function verify() {
    if (!isDeepStrictEqual(comparable(inspect(target, slots, expected.next?.links === 2n)), comparable(expected)) || !nativeUnchanged()) {
      throw new Error('Plan périmé : la cible a changé. Relancer doctor.');
    }
  }
  verify();
  if (action === 'install') {
    mkdirSync(folder, {mode: 0o700});
    expected.dir = directoryStamp(lstatSync(folder, {bigint: true}));
  } else {
    expected.lock = createFile(join(target, lock), Buffer.alloc(0));
  }
  verify();

  if (action === 'remove' && native === 'created' && nativePath) {
    unlinkSync(nativePath);
    nativeFile = null;
    verify();
  }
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
    expected.agents = createFile(path, resource.bytes);
  } else {
    unlinkSync(path);
    expected.agents = null;
  }
  verify();
  if (action === 'install') {
    if (native === 'created' && nativePath && preview.rendered) {
      nativeFile = createFile(nativePath, Buffer.from(preview.rendered.content));
      verify();
    }
    expected.manifest = createFile(join(target, manifest), preview.installation.record);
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
