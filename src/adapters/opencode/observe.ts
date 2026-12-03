import { isUtf8 } from 'node:buffer';
import { createHash } from 'node:crypto';
import { opendirSync, realpathSync } from 'node:fs';
import type { BigIntStats } from 'node:fs';
import { join } from 'node:path';
import type { ApprovedMethod } from '../../catalog.ts';
import { inspectFile, sameFileState, stat, unsafePosix, win32 } from '../../inspect-file.ts';

const configLimit = 1024 * 1024;
const directoryLimit = 1024;
const superpowersSkills = new Set([
  'superpowers', 'using-superpowers', 'brainstorming', 'writing-plans', 'executing-plans',
  'subagent-driven-development', 'dispatching-parallel-agents', 'using-git-worktrees',
  'finishing-a-development-branch', 'test-driven-development', 'systematic-debugging',
  'verification-before-completion', 'receiving-code-review', 'requesting-code-review',
  'writing-skills', 'diagnosing-superpowers', 'ask-sp-brainstorming', 'ask-sp-writing-plans',
  'ask-sp-test-driven-development', 'ask-sp-systematic-debugging', 'ask-sp-verification-before-completion'
]);
type Observation = {
  kind: 'absent' | 'pending' | 'exact' | 'divergent' | 'ambiguous' | 'unsafe';
  reason: string;
};

function ambiguous(reason: string): Observation { return {kind: 'ambiguous', reason}; }

function inspectConfig(bytes: Buffer, method: ApprovedMethod, reference: string): Observation {
  const unreadable = ambiguous('configuration à vérifier manuellement');
  if (!isUtf8(bytes)) return unreadable;
  const text = bytes.toString().replace(/^\uFEFF/, '');
  let config;
  try {
    config = JSON.parse(text);
  } catch {
    // Commentaires et extensions JSONC : ne pas inférer une configuration effective.
    return unreadable;
  }
  if (!config || typeof config !== 'object' || Array.isArray(config) || Object.hasOwn(config, 'plugin')) return unreadable;

  // JSON.parse garde uniquement la dernière valeur d'une clé répétée. Inspecter les
  // clés natives racine dans le texte validé, en décodant également les échappements.
  let depth = 0;
  let pluginKeys = 0;
  const tokens = /"(?:\\[\s\S]|[^"\\])*"|[[\]{}]/g;
  for (const match of text.matchAll(tokens)) {
    const token = match[0];
    if (token === '[' || token === '{') depth++;
    else if (token === ']' || token === '}') depth--;
    else {
      const value: string = JSON.parse(token);
      if (/\{(?:env|file):|\$\{/.test(value)) return unreadable;
      if (value === 'plugins' && depth === 1 && /^\s*:/.test(text.slice(match.index + token.length))) pluginKeys++;
    }
  }
  if (pluginKeys > 1) return ambiguous('clé plugins dupliquée');
  const entries: unknown = Object.hasOwn(config, 'plugins') ? config.plugins : [];
  if (!Array.isArray(entries)) return unreadable;
  const slug = method.upstream.repository.substring('https://github.com/'.length).toLowerCase();
  const names = [method.id, method.integration.package];
  // IDs du catalogue validés : seulement lettres, chiffres et traits d’union.
  const related = new RegExp('(?:^|[/@:~#=\\\\-])(?:' + names.join('|') + ')(?:$|[@/.:#\\\\])', 'i');
  let exact = 0;
  for (const entry of entries) {
    if (entry === reference) exact++;
    else if (typeof entry !== 'string') return unreadable;
    else if (related.test(entry) || entry.toLowerCase().includes(slug)) {
      return {kind: 'divergent', reason: 'autre référence, alias ou règle de désactivation'};
    } else if (!/^(?:@[a-z0-9-]+\/)?[a-z0-9][a-z0-9._-]*(?:@[a-z0-9.-]+)?$/i.test(entry)) {
      return ambiguous('entrée de plugin à identifier manuellement');
    }
  }
  if (exact > 1) return ambiguous('référence dupliquée');
  return exact ? {kind: 'exact', reason: 'référence exacte observée'} :
    {kind: 'pending', reason: 'référence absente de la configuration personnelle'};
}

function metadata(st: BigIntStats, root = false) {
  // Les créations du CLI modifient les dates et le nombre de liens de la racine.
  // Sous Windows, NTFS met à jour l'heure de changement d'état (ctimeNs) de
  // façon différée : la même entrée relue peut diverger entre l'aperçu et
  // l'application.
  return [st.dev, st.ino, st.mode, st.uid, st.gid,
    ...(root ? [] : [st.nlink, ...(win32 ? [] : [st.ctimeNs])])].join(':');
}
const hash = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');

function checkDirectory(st: BigIntStats) {
  if (!st.isDirectory() || unsafePosix(st.mode, 0o7022n)) throw new Error('répertoire non sûr');
}

function inspectDiscovery(target: string, path: string, method: ApprovedMethod, context: string[]) {
  const parent = stat(join(target, path));
  if (!parent) return;
  checkDirectory(parent);
  const directory = opendirSync(join(target, path));
  const entries: string[] = [];
  let conflict: Observation | undefined;
  try {
    for (let entry = directory.readSync(); entry; entry = directory.readSync()) {
      if (entries.length >= directoryLimit) throw new Error('trop d’entrées');
      const st = stat(join(target, path, entry.name));
      if (!st || (!st.isFile() && !st.isDirectory()) || unsafePosix(st.mode, 0o7022n) || (st.isFile() && st.nlink !== 1n)) {
        throw new Error('entrée de découverte non sûre');
      }
      entries.push(JSON.stringify([entry.name, metadata(st)]));
      const name = entry.name.toLowerCase();
      if (path.endsWith('/plugins') || path.endsWith('/plugin')) {
        if (st.isDirectory() || /\.(?:[cm]?[jt]s)$/i.test(name)) {
          const stem = st.isFile() ? name.replace(/\.[^.]+$/, '') : name;
          if (stem === method.id || stem === method.integration.package) {
            conflict = {kind: 'divergent', reason: 'plugin homonyme ou historique dans ' + path};
          } else {
            conflict ??= ambiguous('plugin local, identité à vérifier');
          }
        }
      } else if (name === method.id || name === method.integration.package ||
          (method.id === 'superpowers' && superpowersSkills.has(name))) {
        conflict = {kind: 'divergent', reason: 'skill homonyme ou historique dans ' + path};
      }
    }
  } finally {
    directory.closeSync();
  }
  const after = stat(join(target, path));
  if (!after || metadata(after) !== metadata(parent)) throw new Error('découverte modifiée');
  context.push(JSON.stringify([path, metadata(parent), entries.sort()]));
  return conflict;
}

export function observeProject(target: string, method: ApprovedMethod, reference: string) {
  const context: string[] = [];
  let managed: string | null = null;
  let location = 'racine du projet';
  let result: Observation = {kind: 'absent', reason: 'aucune configuration locale applicable observée'};
  try {
    if (realpathSync(target) !== target) throw new Error('cible indirecte');
    const root = stat(target);
    if (!root) throw new Error('cible disparue');
    // Sous Windows, les bits de mode ne reflètent pas les ACL : ne pas déduire
    // une racine « non sûre » du seul mode ; les autres contrôles restent actifs.
    if (!win32 && root.isDirectory() && (root.mode & 0o020n)) {
      const mode = (root.mode & 0o7777n).toString(8);
      return {kind: 'unsafe' as const,
        reason: `racine du projet (mode ${mode}) — écriture autorisée au groupe. Vérifier les accès avec le propriétaire avant le raccordement OpenCode.`,
        snapshot: {context: hash(metadata(root, true)), managed}};
    }
    checkDirectory(root);
    context.push(metadata(root, true));
    const parents = new Map<string, string>();
    for (const path of ['.opencode', '.agents']) {
      location = path;
      const st = stat(join(target, path));
      if (st) {
        checkDirectory(st);
        parents.set(path, metadata(st));
        context.push(JSON.stringify([path, metadata(st)]));
      }
    }
    const configs: Observation[] = [];
    for (const path of ['opencode.json', 'opencode.jsonc', '.opencode/opencode.json', '.opencode/opencode.jsonc']) {
      if (path.startsWith('.opencode/') && !parents.has('.opencode')) continue;
      location = path;
      const fullPath = join(target, path);
      const st = stat(fullPath);
      if (!st) continue;
      if (!st.isFile() || unsafePosix(st.mode, 0o7133n) || st.nlink !== 1n || st.size > configLimit) throw new Error('configuration non sûre');
      const entry = inspectFile(fullPath, configLimit, false);
      if (!entry?.bytes || entry.changed !== st.ctimeNs || entry.id !== st.dev + '/' + st.ino ||
          !sameFileState(st, stat(fullPath))) throw new Error('configuration changée');
      const stamp = hash(metadata(st) + ':' + hash(entry.bytes));
      if (path === 'opencode.json') managed = stamp;
      else context.push(JSON.stringify([path, stamp]));
      const observation = inspectConfig(entry.bytes, method, reference);
      configs.push({...observation, reason: path + ' — ' + observation.reason});
    }
    if (configs.length === 1) result = configs[0]!;
    if (configs.length > 1) result = ambiguous('plusieurs configurations locales, priorité à vérifier');
    for (const path of ['.opencode/plugins', '.opencode/plugin', '.opencode/skills', '.opencode/skill', '.agents/skills']) {
      if (!parents.has(path.split('/')[0]!)) continue;
      location = path;
      const issue = inspectDiscovery(target, path, method, context);
      if (issue && result.kind !== 'divergent') result = issue;
    }
    const afterRoot = stat(target);
    if (!afterRoot || metadata(root) !== metadata(afterRoot)) throw new Error('racine modifiée');
    for (const [path, stamp] of parents) {
      location = path;
      const after = stat(join(target, path));
      if (!after || metadata(after) !== stamp) throw new Error('parent changé');
    }
  } catch {
    // Aucun message système, nom de plugin personnel ou contenu de config dans la sortie.
    result = {kind: 'unsafe', reason: location + ' — chemin, accès, taille, permissions ou identité non sûrs'};
  }
  return {...result, snapshot: {context: hash(JSON.stringify(context)), managed}};
}
