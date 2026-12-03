#!/usr/bin/env node
// Installateur commun Windows/Linux/macOS. Point d'entrée : install.sh ou install.cmd.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { accessSync, constants, existsSync, fchmodSync, fstatSync, linkSync, lstatSync, mkdirSync, mkdtempSync,
  readdirSync, realpathSync, renameSync, rmdirSync, statSync, unlinkSync, writeFileSync,
  openSync, closeSync, readSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, dirname, isAbsolute, join, parse, relative, resolve, sep } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { pathToFileURL, fileURLToPath } from 'node:url';

const MIN_MAJOR = 22;
const MIN_MINOR = 18;
const VERSION_CHECK = `const [a,b]=process.versions.node.split('.').map(Number);process.exit(a===${MIN_MAJOR}&&b>=${MIN_MINOR}?0:1)`;
const LAUNCHER_MARKER = 'AI Starter Kit launcher v2';
const BASH_HEADER = '#!/bin/bash';
const ENV_NODE = 'AI_KIT_NODE';
const ENV_BIN = 'AI_KIT_BIN_DIR';
const ENV_HOME = 'AI_KIT_HOME';

function home() {
  return process.env[ENV_HOME] || homedir();
}
function binDir() {
  const bin = process.env[ENV_BIN] || join(home(), '.local', 'bin');
  if (!absolutePath(bin)) throw new Error('Dossier d’installation absolu requis.');
  return resolve(bin);
}
function binParents(bin) {
  let parent = parse(bin).root;
  const parents = [];
  for (const part of bin.slice(parent.length).split(sep)) {
    if (!part) continue;
    parent = join(parent, part);
    const st = lstatSync(parent, {bigint: true, throwIfNoEntry: false});
    if (!st) break;
    if (!st.isDirectory()) throw new Error(`Dossier d’installation indirect ou non régulier : ${parent}`);
    parents.push([st.dev, st.ino, st.mode]);
  }
  return parents;
}
function verifyParents(bin, parents) {
  if (!isDeepStrictEqual(binParents(bin), parents)) throw new Error('Dossier d’installation changé depuis l’aperçu.');
}
function cloneDir() {
  return resolve(dirname(fileURLToPath(import.meta.url)));
}
export function isCompatibleVersion(version) {
  const [major, minor] = String(version).split('.').map(Number);
  return major === MIN_MAJOR && minor >= MIN_MINOR;
}
function absolutePath(p) {
  return typeof p === 'string' && isAbsolute(p) && (process.platform !== 'win32' || /^[a-z]:[\\/]/i.test(p));
}
function trustedCandidate(path) {
  if (!absolutePath(path)) return null;
  try {
    const file = realpathSync(path);
    for (const candidate of [path, file]) {
      const rest = relative(process.cwd(), candidate);
      if (!isAbsolute(rest) && rest !== '..' && !rest.startsWith('..' + sep)) return null;
    }
    return statSync(file).isFile() ? file : null;
  } catch { return null; }
}
function checkRuntime(rt) {
  const result = spawnSync(rt, ['-e', VERSION_CHECK], { timeout: 15000 });
  return !result.error && result.status === 0;
}
function nodeExe(dir) {
  const name = process.platform === 'win32' ? 'node.exe' : 'node';
  return join(dir, name);
}
export function findRuntimeCandidates(env = process.env, opts = {}) {
  const found = [];
  const push = (p) => {
    if (trustedCandidate(p) && !found.includes(p)) found.push(p);
  };
  for (const dir of (env.PATH || '').split(delimiter)) {
    if (absolutePath(dir)) push(nodeExe(dir));
  }
  if (opts.nvm !== false) {
    const nvmRoot = env.NVM_DIR || (process.platform === 'win32' && env.NVM_HOME) || join(home(), '.nvm');
    for (const base of [join(nvmRoot, 'versions', 'node'), nvmRoot]) {
      if (!existsSync(base)) continue;
      let dirs;
      try {
        dirs = readdirSync(base).filter((d) => /^v22\./.test(d));
      } catch {
        continue;
      }
      dirs.sort((a, b) => {
        const pa = a.slice(1).split('.').map(Number);
        const pb = b.slice(1).split('.').map(Number);
        return pb[0] - pa[0] || pb[1] - pa[1] || pb[2] - pa[2];
      });
      for (const d of dirs) {
        push(nodeExe(join(base, d)));
        push(nodeExe(join(base, d, 'bin')));
      }
    }
  }
  return found;
}
export function discoverRuntime(env = process.env) {
  for (const candidate of findRuntimeCandidates(env)) {
    if (isCompatibleVersion(runNodeVersion(candidate))) return candidate;
  }
  return '';
}
function runNodeVersion(rt) {
  const result = spawnSync(rt, ['-p', 'process.versions.node'], { timeout: 15000, encoding: 'utf8' });
  return result.status === 0 ? result.stdout.trim() : '';
}

function bashQuote(p) {
  return `'${p.replaceAll("'", `'\\''`)}'`;
}
function toCmdPath(p) {
  const native = process.platform === 'win32' ? p.replaceAll('/', '\\') : p;
  // Dans un fichier batch, %% produit un % littéral ; évite l'expansion de %VAR% dans le chemin.
  return native.replaceAll('%', '%%');
}
function toBashPath(p) {
  return p.replaceAll('\\', '/');
}

export function launcherBashLines(runtime, cli) {
  return [
    BASH_HEADER,
    `# ${LAUNCHER_MARKER}`,
    `runtime=${bashQuote(runtime)}`,
    `cli=${bashQuote(cli)}`,
    `if [[ ! -x $runtime || ! -f $cli ]]; then`,
    `  echo 'Runtime ou clone introuvable. Relancez ./install.sh depuis le clone stable.' >&2`,
    `  exit 1`,
    `fi`,
    `exec "$runtime" "$cli" "$@"`,
  ];
}
export function launcherCmdLines(runtime, cli) {
  const unicode = /[^\x00-\x7f]/.test(runtime + cli);
  const chcp = '"%SystemRoot%\\System32\\chcp.com"';
  return [
    '@echo off',
    `rem ${LAUNCHER_MARKER}`,
    'setlocal DisableDelayedExpansion',
    ...(unicode ? ['set "kit_cp="', `for /f "tokens=2 delims=:" %%C in ('${chcp}') do set "kit_cp=%%C"`,
      'if not defined kit_cp exit /b 1', `${chcp} 65001 >nul || exit /b 1`] : []),
    `set "AI_KIT_RUNTIME=${toCmdPath(runtime)}"`,
    `set "AI_KIT_CLI=${toCmdPath(cli)}"`,
    ...(unicode ? [`${chcp} %kit_cp% >nul || exit /b 1`] : []),
    `if not exist "%AI_KIT_RUNTIME%" goto :missing`,
    `if not exist "%AI_KIT_CLI%" goto :missing`,
    `"%AI_KIT_RUNTIME%" "%AI_KIT_CLI%" %*`,
    `exit /b %errorlevel%`,
    `:missing`,
    `echo Runtime ou clone introuvable. Relancez install.cmd depuis le clone stable. 1>&2`,
    `exit /b 1`,
  ];
}
export function serializeLauncher(lines, eol = '\n') {
  const body = lines.join(eol) + eol;
  const digest = createHash('sha256').update(body, 'utf8').digest('hex');
  const last = lines[0] === BASH_HEADER ? `# sha256 ${digest}` : `rem sha256 ${digest}`;
  return body + last + eol;
}
export function recognizeManagedLauncher(content) {
  if (content.length > 4096) return null;
  const eol = content.endsWith('\r\n') ? '\r\n' : '\n';
  if (!content.endsWith(eol)) return null;
  const trimmed = content.slice(0, -eol.length);
  const nl = trimmed.lastIndexOf('\n');
  if (nl < 0) return null;
  const body = trimmed.slice(0, nl + 1);
  const last = trimmed.slice(nl + 1);
  // Les lanceurs v1 reprennent le suffixe de mode de sha256sum : « *- » (binaire, Git Bash) ou «  - » (texte, Linux).
  const m = /^(?:#|rem) sha256 ([0-9a-f]{64})(?: {2}-| \*-)?$/.exec(last);
  if (!m) return null;
  const digest = createHash('sha256').update(body, 'utf8').digest('hex');
  if (m[1] !== digest) return null;
  const header = (body.split(eol)[1] || '').trim();
  const v = /^#? ?(?:rem )?AI Starter Kit launcher v([12])$/.exec(header);
  if (!v) return null;
  return { version: Number(v[1]), digest };
}
// L’amorçage doit aussi fonctionner avec un Node antérieur au support direct de TS.
function inspectResource(path, limit) {
  const stat = () => lstatSync(path, { bigint: true, throwIfNoEntry: false });
  const before = stat();
  if (!before) return { state: 'absent' };
  if (!before.isFile() || before.nlink !== 1n || before.size > limit ||
      (process.getuid && before.uid !== BigInt(process.getuid()))) return { state: 'foreign' };
  const flags = constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0);
  const fd = openSync(path, flags);
  // libuv antérieur à 1.50 (Node 22.13.1) laisse st_dev à zéro dans lstat sous
  // Windows (FileFsVolumeInformation répond STATUS_NOT_IMPLEMENTED) alors que
  // fstat sur le descripteur ouvert rapporte le numéro de série du volume.
  // Comparé à l'aperçu lstat, fstat ignore alors dev ; l'identité reste portée
  // par ino, mtimeNs, taille, mode et liens, et la relecture lstat compare
  // toujours dev. Sans ce contournement, toute inspection croisée échoue sous
  // un tel Node d'amorçage (recette W4.2 : « Destination changée. » immédiat).
  const identity = ['ino', 'ctimeNs', 'mtimeNs', 'size', 'mode', 'nlink', 'uid'];
  // La liste sans dev ne s'applique qu'au croisement lstat/fstat : la relecture
  // lstat garde toujours dev (cf. commentaire au-dessus).
  const matches = fields => st =>
    st?.isFile() && fields.every(field => st[field] === before[field]);
  const cross = process.platform === 'win32' && before.dev === 0n
    ? matches(identity)
    : matches(['dev', ...identity]);
  const relit = matches(['dev', ...identity]);
  try {
    if (!cross(fstatSync(fd, {bigint: true}))) throw new Error('Destination changée.');
    const bytes = Buffer.alloc(Number(before.size));
    let offset = 0;
    while (offset < bytes.length) {
      const count = readSync(fd, bytes, offset, bytes.length - offset, offset);
      if (!count) throw new Error('Lecture interrompue.');
      offset += count;
    }
    if (!cross(fstatSync(fd, {bigint: true})) || !relit(stat())) throw new Error('Destination changée.');
    if (!bytes.equals(Buffer.from(bytes.toString('utf8')))) return {state: 'foreign'};
    return {state: 'file', content: bytes.toString('utf8'), dev: before.dev, ino: before.ino,
      mode: before.mode, changed: before.ctimeNs};
  } finally { closeSync(fd); }
}
function launcherState(path) {
  const file = inspectResource(path, 4096);
  if (file.state !== 'file') return file;
  const info = recognizeManagedLauncher(file.content);
  return info ? {...file, state: 'managed', info} : {state: 'foreign'};
}
function verifyResource(path, expected, inspect) {
  const current = inspect(path);
  // NTFS met à jour l'heure de changement d'état (ctimeNs) de façon différée :
  // deux lectures du même fichier non modifié peuvent diverger. Sous Windows, la
  // comparaison ignore ce champ ; l'identité, le mode et le contenu suffisent (le
  // contrôle après remplacement neutralise déjà « changed » de la même manière).
  // Limitation acceptée : une modification purement horodatée (utimes, sans
  // autre changement) n'invalide plus le contrôle sous Windows.
  const neutralise = f => process.platform === 'win32' && f && 'changed' in f ? {...f, changed: 0n} : f;
  if (!isDeepStrictEqual(neutralise(current), neutralise(expected))) throw new Error(`Destination changée depuis l’aperçu : ${path}`);
}

// Déplacer d’abord le nom dans un répertoire privé. Si son identité a changé,
// conserver les octets déplacés même si un autre fichier occupe déjà la destination.
function changeResource(path, expected, inspect, content, mode) {
  verifyResource(path, expected, inspect);
  if (content !== undefined && expected.content === content) return;
  const stage = mkdtempSync(join(dirname(path), '.ai-kit-'));
  const saved = join(stage, 'original');
  const next = join(stage, 'nouveau');
  let moved = false;
  try {
    if (content !== undefined) {
      const fd = openSync(next, 'wx', 0o600);
      try {
        writeFileSync(fd, content);
        if (mode && process.platform !== 'win32') fchmodSync(fd, mode);
      } finally { closeSync(fd); }
    }
    verifyResource(path, expected, inspect);
    if (expected.state !== 'absent') {
      renameSync(path, saved);
      moved = true;
      const actual = inspect(saved);
      // Un renommage peut modifier ctime. Les autres champs doivent correspondre.
      if (!isDeepStrictEqual({...actual, changed: expected.changed}, expected)) throw new Error('Destination remplacée.');
    }
    if (content !== undefined) linkSync(next, path);
    if (moved) { unlinkSync(saved); moved = false; }
  } catch (error) {
    if (moved) {
      try { linkSync(saved, path); unlinkSync(saved); moved = false; }
      catch { throw new Error(`Opération interrompue. Original conservé dans ${saved}`, {cause: error}); }
    }
    throw error;
  } finally {
    if (existsSync(next)) unlinkSync(next);
    if (!moved) rmdirSync(stage);
  }
}

// Compatibilité avec les installations Windows qui consignaient leur ajout au PATH.
const userKey = 'HKCU\\Environment';
function systemTool(name) {
  const root = process.env.SystemRoot;
  if (process.platform !== 'win32' || !absolutePath(root)) throw new Error('Répertoire système Windows introuvable.');
  return join(root, 'System32', name);
}
function powerShell() { return systemTool('WindowsPowerShell\\v1.0\\powershell.exe'); }
function realRegRunner(args) {
  if (args[0] !== 'query') return spawnSync(systemTool('reg.exe'), args, {timeout: 15000, windowsHide: true});
  // Le registre peut contenir de l’Unicode, des %variables% et une valeur vide.
  // Une lecture .NET typée évite le texte localisé et la page de codes de reg query.
  const script = [
    "$ErrorActionPreference='Stop'", '[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)',
    '$k=[Microsoft.Win32.Registry]::CurrentUser.OpenSubKey("Environment")',
    "if ($null -eq $k) {throw 'Clé inaccessible'}",
    "if ($k.GetValueNames() -notcontains 'Path') {[Console]::Write('null');exit}",
    "$t=$k.GetValueKind('Path').ToString()",
    "$v=$k.GetValue('Path',$null,'DoNotExpandEnvironmentNames')",
    "[Console]::Write((ConvertTo-Json -Compress @{type=$t;data=$v}))",
  ].join(';');
  return spawnSync(powerShell(), ['-NoProfile', '-NonInteractive', '-Command', script],
    {encoding: 'utf8', windowsHide: true, timeout: 15000});
}
export function readUserPath(run = realRegRunner) {
  const result = run(['query', userKey, '/v', 'Path']);
  if (result.status !== 0) throw new Error(`Lecture du registre impossible : ${userKey}`);
  const raw = JSON.parse(result.stdout);
  if (raw === null) return null;
  const type = {String: 'REG_SZ', ExpandString: 'REG_EXPAND_SZ'}[raw.type];
  if (!['REG_SZ', 'REG_EXPAND_SZ'].includes(type) || typeof raw.data !== 'string')
    throw new Error('Type de PATH non pris en charge.');
  return {type, data: raw.data};
}

function markerInfo(bin, file) {
  const marker = join(bin, 'ai-kit-path.json');
  if (file.state === 'absent') return null;
  if (file.state !== 'file') return {marker, invalid: 'type'};
  try {
    const data = JSON.parse(file.content);
    if (Object.keys(data).every(key => ['entry', 'type', 'added', 'createdValue'].includes(key)) &&
        data.entry === bin && absolutePath(bin) && ['REG_SZ', 'REG_EXPAND_SZ'].includes(data.type) &&
        typeof data.added === 'string' && new Date(data.added).toISOString() === data.added &&
        (data.createdValue === undefined || typeof data.createdValue === 'boolean')) {
      return {entry: bin, type: data.type, added: data.added, createdValue: data.createdValue === true};
    }
  } catch { /* JSON ou date invalide. */ }
  return {marker, invalid: 'contenu'};
}
const markerState = path => inspectResource(path, 65536);
export function readPathMarker(bin) { return markerInfo(bin, markerState(join(bin, 'ai-kit-path.json'))); }
const BROADCAST_SCRIPT = [
  "$ErrorActionPreference='Stop';",
  "$s='[DllImport(\"user32.dll\",SetLastError=true,CharSet=CharSet.Auto)]public static extern IntPtr SendMessageTimeout(IntPtr hWnd,uint Msg,UIntPtr wParam,string lParam,uint fuFlags,uint uTimeout,out UIntPtr lpdwResult);';",
  "$t=Add-Type -MemberDefinition $s -Name NativeEnv -Namespace AiKit -PassThru;",
  '[UIntPtr]$r=[UIntPtr]::Zero;',
  "if ($t::SendMessageTimeout([IntPtr]0xffff,0x1A,[UIntPtr]::Zero,'Environment',2,5000,[ref]$r) -eq [IntPtr]::Zero) {exit 1};",
  'exit 0',
].join('');
function broadcastEnvironmentChange() {
  const result = spawnSync(powerShell(),
    ['-NoProfile', '-NonInteractive', '-Command', BROADCAST_SCRIPT],
    { timeout: 30000 });
  return !result.error && result.status === 0;
}
export function removeUserPathEntry(entry, run = realRegRunner, createdValue = false) {
  const before = readUserPath(run);
  const entries = before?.data.split(';') ?? [];
  const index = entries.indexOf(entry);
  if (index < 0) return 'absent';
  if (entries.lastIndexOf(entry) !== index) return 'error';
  entries.splice(index, 1);
  const data = entries.join(';');
  const removeValue = createdValue && before.data === entry;
  const ok = run(removeValue ? ['delete', userKey, '/v', 'Path', '/f']
    : ['add', userKey, '/v', 'Path', '/t', before.type, '/d', data, '/f']).status === 0;
  const expected = removeValue ? null : {type: before.type, data};
  return ok && isDeepStrictEqual(expected, readUserPath(run)) ? 'removed' : 'error';
}

function parseArgs(argv) {
  const args = { uninstall: false, runtime: '', help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--uninstall') args.uninstall = true;
    else if (a === '--runtime') {
      if (i + 1 >= argv.length) throw new Error('Usage : --runtime CHEMIN');
      args.runtime = argv[++i];
    } else if (a === '-h' || a === '--help') args.help = true;
    else throw new Error(`Option inconnue : ${a}\nUsage : install.mjs [--runtime CHEMIN] [--uninstall]`);
  }
  return args;
}

function header() {
  return import('./src/ui.ts').then(({ style }) => {
    console.log('');
    console.log(style('identity', ' AI STARTER KIT ') + ' ' + style('title', 'V1 Preview'));
    console.log('');
  }).catch(() => {
    console.log('AI STARTER KIT · V1 Preview');
    console.log('');
  });
}

async function* inputLines() {
  let buffer = '';
  for await (const chunk of process.stdin) {
    buffer += chunk;
    let end;
    while ((end = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, end).replace(/\r$/, '');
      buffer = buffer.slice(end + 1);
      yield line;
    }
    if (buffer.length > 1024) return;
  }
}
const answers = inputLines();
async function confirm(question) {
  process.stdout.write(question + ' [oui/non] ');
  const answer = await answers.next();
  return !answer.done && answer.value?.toLowerCase() === 'oui';
}

function guidance() {
  console.error(`Aucun Node ${MIN_MAJOR}.${MIN_MINOR}.0 ou plus récent (22.x) n'a été détecté.`);
  console.error('Installez Node depuis https://nodejs.org (22.20.0 recommandé) ou avec nvm (nvm install 22.20.0),');
  console.error('puis relancez l\'installateur depuis le clone.');
}

function explicitRuntime(args) {
  if (absolutePath(args.runtime) && checkRuntime(args.runtime)) return args.runtime;
  const envNode = process.env[ENV_NODE];
  if (!args.runtime && absolutePath(envNode) && checkRuntime(envNode)) return envNode;
  return '';
}

// W4.3 — Reprise : relire le runtime épinglé dans les lanceurs gérés du
// dossier bin, pour qu'une réinstallation depuis un autre environnement
// (PATH différent entre PowerShell et Git Bash) conserve le runtime existant.
// L'empreinte SHA-256 du lanceur atteste l'intégrité du contenu depuis son
// écriture, pas son auteur : quiconque peut recalculer un sha256. Le chemin
// relu n'est donc pas une donnée de confiance — voir etatRuntimeEpinglable.
function sameRuntimePath(a, b) {
  return process.platform === 'win32'
    ? a.replaceAll('/', '\\').toLowerCase() === b.replaceAll('/', '\\').toLowerCase()
    : a === b;
}
function pinnedRuntimePath(bin, name) {
  const existing = launcherState(join(bin, name));
  if (existing.state !== 'managed') return null;
  const line = existing.content.split('\n').map(l => l.replace(/\r$/, '')).find(l =>
    l.startsWith('runtime=') || l.startsWith('set "AI_KIT_RUNTIME='));
  const m = line && (/^runtime='(.*)'$/.exec(line) || /^set "AI_KIT_RUNTIME=(.*)"$/.exec(line));
  // Revenir aux conventions d'écriture du lanceur : slashes natifs pour Bash
  // (toBashPath), apostrophes dé-échappées (bashQuote) et % dé-doublés pour
  // cmd (toCmdPath).
  if (!m) return {name, runtime: ''};
  let runtime = m[1].replaceAll(`'\\''`, `'`);
  if (process.platform === 'win32') {
    runtime = name === 'ai-kit.cmd' ? runtime.replaceAll('%%', '%')
      : runtime.replaceAll('/', '\\');
  }
  return {name, runtime};
}
// Retour : {kind: 'none'|'pinned'|'divergent', pinned: [{name, runtime}]}.
function pinnedRuntime(bin) {
  const names = process.platform === 'win32' ? ['ai-kit', 'ai-kit.cmd'] : ['ai-kit'];
  const pinned = [];
  for (const name of names) {
    const found = pinnedRuntimePath(bin, name);
    if (!found) continue;
    if (pinned.length && !sameRuntimePath(pinned[0].runtime, found.runtime)) {
      pinned.push(found);
      return {kind: 'divergent', pinned};
    }
    pinned.push(found);
  }
  return {kind: pinned.length ? 'pinned' : 'none', pinned};
}
function refuserDivergents(pin) {
  console.error('Lanceurs gérés divergents : runtimes épinglés différents.');
  for (const {name, runtime: value} of pin.pinned) console.error(`  ${name} : ${value || 'illisible'}`);
  console.error('Le kit ne choisit pas à votre place. Relancez avec --runtime CHEMIN pour fixer le runtime, ou désinstallez avant de réinstaller.');
  process.exitCode = 1;
}
function refuserHorsDecouverte(runtime) {
  console.error(`Runtime épinglé hors des emplacements de découverte : ${runtime}`);
  console.error('Le kit ne l\'exécute pas automatiquement. Relancez avec --runtime CHEMIN pour conserver ce runtime ou en choisir un autre.');
  process.exitCode = 1;
}
// Contrôle d'un chemin relu d'un lanceur, sans nouveau mécanisme de confiance :
// mêmes primitives que la découverte existante. Le fichier doit d'abord être
// un fichier régulier hors du répertoire courant (trustedCandidate) et
// correspondre à un emplacement que findRuntimeCandidates aurait retenu ;
// seule une telle correspondance autorise la sonde de version de la découverte
// (runNodeVersion + isCompatibleVersion). Sinon rien n'est exécuté.
// Retour : {kind: 'ok', path} | {kind: 'indisponible'} |
// {kind: 'incompatible'} | {kind: 'horsDecouverte'}.
function etatRuntimeEpinglable(path) {
  const fichier = trustedCandidate(path);
  if (fichier === null) {
    // La découverte écarte aussi ce chemin : absent, non régulier ou sous le
    // répertoire courant. Un fichier absent est indisponible ; s'il existe,
    // il est hors découverte et demandera un choix explicite (--runtime).
    let stat = null;
    try { stat = statSync(path); } catch { /* absent */ }
    return stat && stat.isFile() ? {kind: 'horsDecouverte'} : {kind: 'indisponible'};
  }
  const candidat = findRuntimeCandidates(process.env)
    .some(c => sameRuntimePath(c, fichier));
  if (!candidat) return {kind: 'horsDecouverte'};
  return isCompatibleVersion(runNodeVersion(fichier))
    ? {kind: 'ok', path: fichier}
    : {kind: 'incompatible'};
}
async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log('Usage : install.sh | install.cmd | node install.mjs [--runtime CHEMIN] [--uninstall]');
    return;
  }
  if (!isCompatibleVersion(process.versions.node) && !args.uninstall) {
    let rt = '';
    if (args.runtime || process.env[ENV_NODE]) {
      rt = explicitRuntime(args);
      if (!rt) {
        console.error(`Runtime incompatible ou introuvable : ${args.runtime || process.env[ENV_NODE]}`);
        guidance();
        process.exitCode = 1;
        return;
      }
    } else {
      // Réutilisation du runtime épinglé avant la découverte, pour que
      // l'amorçage ne change pas le runtime selon l'environnement appelant.
      try {
        const pin = pinnedRuntime(binDir());
        if (pin.kind === 'divergent') {
          refuserDivergents(pin);
          return;
        }
        if (pin.kind === 'pinned') {
          const etat = etatRuntimeEpinglable(pin.pinned[0].runtime);
          if (etat.kind === 'horsDecouverte') {
            refuserHorsDecouverte(pin.pinned[0].runtime);
            return;
          }
          if (etat.kind === 'ok') rt = etat.path;
        }
      } catch { /* Dossier bin indisponible : passer par la découverte. */ }
      if (!rt) rt = discoverRuntime();
    }
    if (!rt) {
      guidance();
      process.exitCode = 1;
      return;
    }
    console.error(`Node ${process.versions.node} détecté pour l'amorçage. Relance via ${rt}.`);
    const result = spawnSync(rt, [fileURLToPath(import.meta.url), ...process.argv.slice(2)], { stdio: 'inherit' });
    process.exitCode = result.status === null ? 1 : result.status;
    return;
  }
  if (args.uninstall) {
    await uninstall();
    return;
  }
  await install(args);
}

function launcherOnPath(target) {
  const windows = process.platform === 'win32';
  const names = windows
    ? (process.env.PATHEXT ?? '.COM;.EXE;.BAT;.CMD').split(';').filter(Boolean).map(ext => 'ai-kit' + ext)
    : ['ai-kit'];
  for (const dir of (process.env.PATH ?? '').split(delimiter)) {
    for (const name of names) {
      const file = join(windows ? dir.replace(/^"(.*)"$/, '$1') : dir, name);
      try {
        if (!statSync(file).isFile()) continue;
        accessSync(file, constants.X_OK);
        return relative(realpathSync(target), realpathSync(file)) === '';
      } catch { /* Continuer la recherche si le candidat est inaccessible. */ }
    }
  }
  return false;
}

async function install(args) {
  await header();
  const clone = cloneDir();
  const bin = binDir();
  const parents = binParents(bin);
  const cli = join(clone, 'src', 'cli.mjs');

  let runtime = '';
  if (args.runtime || process.env[ENV_NODE]) {
    runtime = explicitRuntime(args);
    if (!runtime) {
      if (args.runtime) console.error(`Runtime incompatible ou introuvable : ${args.runtime}`);
      else console.error(`Runtime incompatible ou introuvable (${ENV_NODE}) : ${process.env[ENV_NODE]}`);
      process.exitCode = 1;
      return;
    }
  } else {
    // Aucun remplacement explicite demandé : conserver le runtime épinglé
    // dans les lanceurs gérés plutôt que de redécouvrir un runtime dépendant
    // de l'environnement appelant. Sans lanceur géré (installation neuve),
    // la découverte actuelle s'applique.
    const pin = pinnedRuntime(bin);
    if (pin.kind === 'divergent') {
      refuserDivergents(pin);
      return;
    }
    if (pin.kind === 'pinned') {
      const etat = etatRuntimeEpinglable(pin.pinned[0].runtime);
      if (etat.kind === 'ok') {
        runtime = etat.path;
        console.log(`Runtime épinglé conservé : ${runtime}`);
      } else if (etat.kind === 'horsDecouverte') {
        refuserHorsDecouverte(pin.pinned[0].runtime);
        return;
      } else {
        console.log(`Runtime épinglé indisponible ou incompatible : ${pin.pinned[0].runtime}`);
        const discovered = discoverRuntime();
        try {
          runtime = discovered ? realpathSync(discovered) : '';
        } catch {
          runtime = discovered;
        }
      }
    } else {
      const discovered = discoverRuntime();
      try {
        runtime = discovered ? realpathSync(discovered) : '';
      } catch {
        runtime = discovered;
      }
    }
  }
  if (runtime) {
    try {
      runtime = realpathSync(runtime);
    } catch {}
  }
  if (!runtime) {
    guidance();
    process.exitCode = 1;
    return;
  }
  const version = runNodeVersion(runtime);
  console.log(`Runtime du kit : ${runtime} (Node ${version}) — compatible.`);
  console.log(`Clone du kit  : ${clone}`);

  let depsReady = existsSync(join(clone, 'node_modules', '@clack', 'prompts'));
  if (depsReady) {
    const probe = spawnSync(runtime, ['--input-type=module', '-e', 'await import("@clack/prompts")'],
      { cwd: clone, timeout: 30000 });
    depsReady = probe.status === 0;
  }
  console.log(`Dépendances du clone : ${depsReady ? 'présentes' : 'absentes'}`);
  if (!depsReady) {
    const ok = await confirm('Préparer les dépendances du clone avec npm ci (téléchargement possible) ?');
    if (!ok) {
      console.log('Installation annulée.');
      return;
    }
    const env = { ...process.env, PATH: `${dirname(runtime)}${delimiter}${process.env.PATH || ''}` };
    const npmCli = [join(dirname(runtime), 'node_modules/npm/bin/npm-cli.js'),
      join(dirname(runtime), '../lib/node_modules/npm/bin/npm-cli.js'),
      join(dirname(runtime), '../share/nodejs/npm/bin/npm-cli.js')].map(trustedCandidate).find(Boolean);
    if (!npmCli) throw new Error('npm-cli.js introuvable dans la distribution du runtime sélectionné.');
    const npm = spawnSync(runtime, [npmCli, 'ci', '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund'],
      { cwd: clone, env, stdio: 'inherit', shell: false, timeout: 600000 });
    if (npm.status !== 0) {
      console.error('Préparation des dépendances impossible. Vérifiez l\'accès réseau puis relancez.');
      process.exitCode = 1;
      return;
    }
    const probe = spawnSync(runtime, ['--input-type=module', '-e', 'await import("@clack/prompts")'],
      { cwd: clone, timeout: 30000 });
    if (probe.status !== 0) {
      console.error('Dépendances du clone incomplètes. Vérifiez votre installation npm puis relancez.');
      process.exitCode = 1;
      return;
    }
  }

  const bashTarget = join(bin, 'ai-kit');
  const cmdTarget = process.platform === 'win32' ? join(bin, 'ai-kit.cmd') : null;
  const bashContent = serializeLauncher(launcherBashLines(
    process.platform === 'win32' ? toBashPath(runtime) : runtime,
    process.platform === 'win32' ? toBashPath(cli) : cli));
  const cmdContent = cmdTarget ? serializeLauncher(launcherCmdLines(runtime, cli), '\r\n') : null;

  const launchers = [];
  for (const [target, content] of [[bashTarget, bashContent], [cmdTarget, cmdContent]]) {
    if (!target) continue;
    if (Buffer.byteLength(content) > 4096) throw new Error('Chemins trop longs pour un lanceur géré.');
    const existing = launcherState(target);
    launchers.push({target, content, existing});
    if (existing.state === 'foreign') {
      console.error(`Impossible d'installer le lanceur : ${target} existe déjà et n'a pas été créé par ce kit.`);
      console.error('Le kit ne remplace pas vos fichiers. Vérifiez son contenu, renommez-le ou déplacez-le, puis relancez l\'installateur.');
      process.exitCode = 1;
      return;
    }
    if (existing.state === 'managed' && existing.info.version === 1) {
      console.log(`Lanceur historique (v1) détecté : ${target}. Il sera remplacé.`);
    }
  }
  const markerPath = join(bin, 'ai-kit-path.json');
  const marker = markerState(markerPath);
  const existingMarker = markerInfo(bin, marker);
  if (existingMarker && existingMarker.invalid) {
    console.error(`Marqueur PATH étranger ou illisible : ${existingMarker.marker}`);
    console.error('Un fichier personnel occupe ce nom. Déplacez-le, examinez-le, puis relancez l\'installateur.');
    process.exitCode = 1;
    return;
  }

  if (launchers.every(({existing, content}) => existing.content === content)) {
    console.log(depsReady ? 'Installation déjà à jour' : 'Installation terminée.');
  } else {
    console.log('');
    console.log('Modifications prévues :');
    for (const {target, content, existing} of launchers) console.log(`  ${existing.content === content ? '=' : '+'} ${target}`);
    console.log('');
    const ok = await confirm('Appliquer ces modifications ?');
    if (!ok) {
      console.log('Installation annulée. Aucune modification effectuée.');
      return;
    }

    verifyParents(bin, parents);
    verifyResource(markerPath, marker, markerState);
    for (const {target, existing} of launchers) verifyResource(target, existing, launcherState);
    mkdirSync(bin, {recursive: true});
    for (const {target, existing, content} of launchers) {
      changeResource(target, existing, launcherState, content, target === bashTarget ? 0o755 : undefined);
    }

    console.log('');
    console.log('Installation terminée.');
  }
  console.log(`Lanceur : ${cmdTarget || bashTarget}`);
  if (!launcherOnPath(cmdTarget || bashTarget)) {
    if (cmdTarget) {
      console.log(`Pour utiliser ai-kit par son nom, placer ${bin} avant toute commande ai-kit homonyme dans le Path utilisateur dans les Variables d’environnement Windows, puis ouvrir un nouveau terminal.`);
    } else {
      console.log(`Pour utiliser ai-kit par son nom, ajouter si nécessaire cette ligne au profil Bash ou Zsh :\nexport PATH=${bashQuote(bin)}:"$PATH"`);
    }
  }
  console.log('Prochaine commande, depuis votre projet : ai-kit toolbox');
}

// L'entrée PATH du dossier peut servir des outils personnels : seuls les noms
// gérés par le kit n'empêchent pas son retrait. Une lecture impossible vaut
// refus de précaution (null).
const KIT_BIN_NAMES = new Set(['ai-kit', 'ai-kit.cmd', 'ai-kit-path.json']);
function personalEntries(bin) {
  let names;
  try { names = readdirSync(bin); } catch { return null; }
  return names.filter(name => !KIT_BIN_NAMES.has(name));
}
function decrisNoms(names) {
  return names.length > 5
    ? `${names.slice(0, 5).join(', ')} et ${names.length - 5} autre(s)`
    : names.join(', ');
}

async function uninstall() {
  await header();
  const bin = binDir();
  const parents = binParents(bin);
  const launchers = ['ai-kit', 'ai-kit.cmd'].map(name => {
    const path = join(bin, name);
    const existing = launcherState(path);
    if (existing.state === 'foreign') throw new Error(`Fichier étranger ou modifié : ${path}. Retrait refusé.`);
    return {path, existing};
  });
  const path = join(bin, 'ai-kit-path.json');
  const marker = markerState(path);
  const info = markerInfo(bin, marker);
  if (info?.invalid) throw new Error(`Marqueur PATH étranger ou illisible : ${path}. Conservé pour examen.`);
  if (info && process.platform !== 'win32') throw new Error('Retrait du marqueur PATH à effectuer sous Windows.');
  if (info) readUserPath(); // Vérifier l’accès avant de présenter le retrait.
  const managed = launchers.filter(item => item.existing.state === 'managed');
  if (!managed.length && !info) { console.log('Aucun lanceur géré trouvé.'); return; }
  accessSync(bin, constants.W_OK | constants.X_OK);
  if (process.platform === 'win32' && [...managed.map(item => item.existing), marker]
    .some(file => file.mode !== undefined && !(file.mode & 0o200n))) throw new Error('Retrait refusé : fichier en lecture seule.');
  console.log('Retrait prévu :', ...managed.map(item => item.path));
  if (info) console.log(`Marqueur ${path} et entrée PATH utilisateur ${bin}`);
  const apercuPersonnels = info ? personalEntries(bin) : null;
  if (apercuPersonnels?.length) {
    console.log(`Entrée PATH également utilisée par : ${decrisNoms(apercuPersonnels)}.`);
  }
  if (managed.length && !await confirm('Appliquer ce retrait ?')) { console.log('Désinstallation annulée.'); return; }
  // Le nettoyage du PATH utilisateur et du marqueur demande un consentement
  // explicite et distinct : sans accord, la désinstallation standard les
  // préserve et une reprise pourra les retirer plus tard.
  const retraitPath = !info || await confirm('Retirer aussi le marqueur et l\'entrée PATH utilisateur ? D\'autres outils utilisent peut-être ce répertoire partagé : conservez cette entrée en cas de doute.');
  if (!managed.length && !retraitPath) {
    console.log('Marqueur et PATH conservés. Aucun retrait effectué.');
    return;
  }
  verifyParents(bin, parents);
  for (const item of launchers) verifyResource(item.path, item.existing, launcherState);
  // L'entrée PATH peut servir des outils personnels : le retrait confirmé
  // n'aboutit que si le dossier ne contient plus que des fichiers gérés. Le
  // marqueur reste alors en place et une reprise restera possible.
  const personnels = info && retraitPath ? personalEntries(bin) : null;
  const retirePath = info && retraitPath && personnels !== null && personnels.length === 0;
  if (info && retraitPath && !retirePath) {
    console.log(personnels === null
      ? `Entrée PATH conservée : le contenu de ${bin} est illisible.`
      : `Entrée PATH conservée : le dossier ${bin} est également utilisé par ${decrisNoms(personnels)}.`);
  }
  if (retirePath) {
    verifyResource(path, marker, markerState);
    const outcome = removeUserPathEntry(bin, realRegRunner, info.createdValue);
    if (outcome === 'error') throw new Error('Retrait PATH non confirmé. Marqueur conservé pour la reprise.');
    if (outcome === 'removed' && !broadcastEnvironmentChange()) console.error('Notification du changement de PATH impossible.');
  }
  for (const item of managed) {
    changeResource(item.path, item.existing, launcherState);
    console.log(`Retiré : ${item.path}`);
  }
  if (info && retirePath) changeResource(path, marker, markerState);
  else if (info) console.log('Marqueur et entrée PATH conservés.');
  console.log(`Désinstallation terminée (${managed.length} lanceur(s)).`);
  console.log('Les projets hôtes conservent leurs ressources (ai-kit uninstall concerne un projet).');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().finally(() => answers.return()).catch((err) => {
    console.error(err && err.message ? err.message : err);
    process.exitCode = 1;
  });
}
