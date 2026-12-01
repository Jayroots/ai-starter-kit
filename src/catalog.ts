import { isUtf8 } from 'node:buffer';
import { createHash } from 'node:crypto';
import { closeSync, fstatSync, lstatSync, openSync, readSync, realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { safeOpenFlags, sameFileState, unsafePosix, win32 } from './inspect-file.ts';

type Approval = Readonly<{id: string, repository: string, sha256: string, qualifiedHost?: string}>;
// Seule une décision humaine peut ajouter une entrée à cette liste distribuée.
const productionApprovals: readonly Approval[] = [{
  id: 'superpowers',
  repository: 'https://github.com/obra/superpowers',
  sha256: 'b000dde6f1ead17db45b57f344dccddda436eca12fed0022dd4cb064818d868d',
  qualifiedHost: '2.4.2',
}];
const maxDescriptorBytes = 4096;
const nativeSecurity = Object.freeze({executesHostCode: true, firstResolutionMayUseNetwork: true});

function requireValid(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function closed(value: unknown, keys: string[]): asserts value is Record<string, unknown> {
  requireValid(value !== null && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key)),
    'Structure du descripteur invalide.');
}

function matches(value: unknown, pattern: RegExp): value is string {
  return typeof value === 'string' && value.length <= 200 && pattern.test(value);
}

const identifier = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const repositoryUrl = /^https:\/\/github\.com\/[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*\/[a-zA-Z0-9]+(?:[-_][a-zA-Z0-9]+)*$/;

function validate(bytes: Buffer, approval: Approval) {
  requireValid(createHash('sha256').update(bytes).digest('hex') === approval.sha256, 'Empreinte du descripteur divergente.');
  requireValid(isUtf8(bytes), 'Encodage du descripteur invalide.');
  let doc: unknown;
  try {
    doc = JSON.parse(bytes.toString());
  } catch {
    throw new Error('JSON du descripteur invalide.');
  }
  closed(doc, ['format', 'id', 'kind', 'upstream', 'integration', 'security', 'audit']);
  const {upstream, integration, security} = doc;
  closed(upstream, ['repository', 'release', 'commit', 'license']);
  closed(integration, ['mechanism', 'agent', 'configDialect', 'package']);
  closed(security, ['executesHostCode', 'firstResolutionMayUseNetwork']);
  requireValid(doc.format === 1 && doc.id === approval.id && doc.kind === 'method' &&
    doc.audit === 'reviewed-static', 'Identité ou statut de méthode invalide.');
  requireValid(upstream.repository === approval.repository && matches(upstream.repository, repositoryUrl) &&
    matches(upstream.commit, /^[0-9a-f]{40}$/) && matches(upstream.release, /^v\d+\.\d+\.\d+$/) &&
    matches(upstream.license, /^[A-Za-z0-9]+(?:[.-][A-Za-z0-9]+)*$/), 'Provenance de méthode invalide.');
  requireValid(integration.mechanism === 'native-plugin' && integration.agent === 'opencode' &&
    integration.configDialect === 'v2' && matches(integration.package, identifier), 'Intégration non autorisée.');
  requireValid(security.executesHostCode === nativeSecurity.executesHostCode &&
    security.firstResolutionMayUseNetwork === nativeSecurity.firstResolutionMayUseNetwork, 'Contraintes natives invalides.');
  return Object.freeze({
    format: 1, id: approval.id, kind: 'method', audit: 'reviewed-static',
    upstream: Object.freeze({repository: upstream.repository, release: upstream.release, commit: upstream.commit, license: upstream.license}),
    integration: Object.freeze({mechanism: 'native-plugin', agent: 'opencode', configDialect: 'v2', package: integration.package}),
    security: nativeSecurity
  } as const);
}

export type ApprovedMethod = ReturnType<typeof validate>;
// Métadonnées du fichier effectivement vérifié, distinctes du descripteur déclaratif.
const evidence = new WeakMap<ApprovedMethod, {digest: string, identity: string, qualifiedHost?: string}>();
export function descriptorDigest(method: ApprovedMethod) {
  return evidence.get(method)!.digest;
}
export function descriptorIdentity(method: ApprovedMethod) {
  return evidence.get(method)!.identity;
}
export function qualifiedHost(method: ApprovedMethod) {
  return evidence.get(method)?.qualifiedHost;
}

function descriptorBytes(root: string, id: string) {
  try {
    requireValid(realpathSync(root) === resolve(root), 'Distribution indirecte.');
    const inspectParents = () => {
      let parent = root;
      const parents: string[] = [];
      for (const component of ['', 'catalog', 'methods', id]) {
        parent = join(parent, component);
        const dir = lstatSync(parent, {bigint: true});
        requireValid(dir.isDirectory() && !unsafePosix(dir.mode, 0o7022n), 'Répertoire du catalogue dangereux.');
        // Sous Windows, une jonction de répertoire se crée sans privilège : refuser
        // tout composant du catalogue qui ne résoudrait pas sur lui-même.
        if (win32) requireValid(realpathSync(parent) === resolve(parent), 'Répertoire du catalogue dangereux.');
        parents.push(`${dir.dev}/${dir.ino}/${dir.mode}`);
      }
      return parents.join(':');
    };
    const parents = inspectParents();
    const path = join(root, 'catalog', 'methods', id, 'descriptor.json');
    const before = lstatSync(path, {bigint: true});
    requireValid(before.isFile() && before.nlink === 1n && !unsafePosix(before.mode, 0o7133n) &&
      before.size <= maxDescriptorBytes, 'Fichier de catalogue refusé.');
    const fd = openSync(path, safeOpenFlags);
    try {
      const checkIdentity = () => {
        const opened = fstatSync(fd, {bigint: true});
        requireValid(sameFileState(before, opened) && sameFileState(before, lstatSync(path, {bigint: true})),
          'Fichier de catalogue changé.');
      };
      checkIdentity();
      const bytes = Buffer.alloc(Number(before.size));
      let offset = 0;
      while (offset < bytes.length) {
        const count = readSync(fd, bytes, offset, bytes.length - offset, offset);
        requireValid(count > 0, 'Lecture du catalogue interrompue.');
        offset += count;
      }
      checkIdentity();
      requireValid(inspectParents() === parents, 'Répertoire du catalogue changé.');
      return {bytes, identity: [parents, before.dev, before.ino, before.ctimeNs].join(':')};
    } finally {
      closeSync(fd);
    }
  } catch {
    // Les erreurs système peuvent contenir un chemin privé.
    throw new Error('Lecture du descripteur refusée.');
  }
}

export function readApprovedCatalog(root: string, approvals: readonly Approval[]) {
  requireValid(approvals.length <= 64, 'Trop de méthodes approuvées.');
  const ids = new Set<string>();
  return approvals.map(approval => {
    requireValid(matches(approval.id, identifier) && approval.id !== 'none' && !ids.has(approval.id) &&
      matches(approval.sha256, /^[0-9a-f]{64}$/) && matches(approval.repository, repositoryUrl),
      'Ancrage de confiance invalide ou dupliqué.');
    ids.add(approval.id);
    const {bytes, identity} = descriptorBytes(root, approval.id);
    const method = validate(bytes, approval);
    requireValid(approval.qualifiedHost === undefined || matches(approval.qualifiedHost, /^2\.\d+\.\d+$/),
      'Version OpenCode V2 qualifiée invalide.');
    evidence.set(method, {digest: approval.sha256, identity, qualifiedHost: approval.qualifiedHost});
    return method;
  });
}

export function distributedMethods() {
  return readApprovedCatalog(fileURLToPath(new URL('../', import.meta.url)), productionApprovals);
}

export function productionCatalog() {
  return distributedMethods().filter(qualifiedHost);
}

export function describeMethod({id, upstream, integration, audit}: ApprovedMethod) {
  return [`${id} — ${upstream.repository} ${upstream.release} @ ${upstream.commit} (${upstream.license})`,
    `  ${integration.mechanism} · paquet ${integration.package} · projet ${integration.agent} · dialecte ${integration.configDialect}`,
    `  Audit ${audit} · exécute du code dans l’hôte · première résolution potentiellement en réseau.`].join('\n');
}

export function formatCatalog(methods: readonly ApprovedMethod[]) {
  return ['none — Core seul (par défaut)', ...methods.map(describeMethod)].join('\n');
}
