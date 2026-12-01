#!/usr/bin/env node
// Installateur commun Windows/Linux/macOS. Point d'entrée : install.sh ou install.cmd.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, realpathSync,
  renameSync, statSync, unlinkSync, writeFileSync, openSync, closeSync, readFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, delimiter, dirname, isAbsolute, join, resolve } from 'node:path';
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
  return process.env[ENV_BIN] || join(home(), '.local', 'bin');
}
function cloneDir() {
  return resolve(dirname(fileURLToPath(import.meta.url)));
}
export function isCompatibleVersion(version) {
  const [major, minor] = String(version).split('.').map(Number);
  return major === MIN_MAJOR && minor >= MIN_MINOR;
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
    if (p && isAbsolute(p) && existsSync(p) && statSync(p).isFile() && !found.includes(p)) found.push(p);
  };
  for (const dir of (env.PATH || '').split(delimiter)) {
    if (dir) push(nodeExe(dir));
  }
  if (opts.nvm !== false) {
    const nvmRoot = env.NVM_DIR || join(home(), '.nvm');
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
  return [
    '@echo off',
    `rem ${LAUNCHER_MARKER}`,
    `set "AI_KIT_RUNTIME=${toCmdPath(runtime)}"`,
    `set "AI_KIT_CLI=${toCmdPath(cli)}"`,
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
function launcherState(path) {
  if (!existsSync(path)) return { state: 'absent' };
  let content;
  try {
    content = readFileSync(path, 'utf8');
  } catch {
    return { state: 'foreign' };
  }
  const info = recognizeManagedLauncher(content);
  if (!info) return { state: 'foreign' };
  return { state: 'managed', info, content };
}
function identical(target, content) {
  try {
    return readFileSync(target, 'utf8') === content;
  } catch {
    return false;
  }
}
function writeExclusive(target, content, eol) {
  mkdirSync(dirname(target), { recursive: true });
  for (let attempt = 0; attempt < 100; attempt++) {
    const tmp = join(dirname(target), `.${basename(target)}.${process.pid}.${attempt}.tmp`);
    let fd;
    try {
      fd = openSync(tmp, 'wx');
    } catch (err) {
      if (err && err.code === 'EEXIST') continue;
      throw err;
    }
    try {
      writeFileSync(fd, content);
      if (eol === '\n') chmodSync(tmp, 0o755);
      closeSync(fd);
    } catch (err) {
      try { closeSync(fd); } catch {}
      try { unlinkSync(tmp); } catch {}
      throw err;
    }
    renameSync(tmp, target);
    return;
  }
  throw new Error(`Impossible de créer un fichier temporaire dans ${dirname(target)}`);
}

export function expandEnvRefs(data, env = process.env) {
  return data.replace(/%([^%]+)%/g, (m, name) => (env[name] !== undefined ? env[name] : m));
}
export function pathEntries(data) {
  return String(data).split(';');
}
export function pathHasEntry(data, entry, env = process.env) {
  const target = expandEnvRefs(entry, env).replace(/[\\/]+$/, '').toLowerCase();
  return pathEntries(data).some((p) => {
    const norm = expandEnvRefs(p, env).replace(/[\\/]+$/, '').toLowerCase();
    return norm !== '' && norm === target;
  });
}
export function appendPathEntry(data, entry) {
  const trimmed = String(data).replace(/;+$/, '');
  return trimmed ? `${trimmed};${entry}` : entry;
}
export function removePathEntry(data, entry, env = process.env) {
  const target = expandEnvRefs(entry, env).replace(/[\\/]+$/, '').toLowerCase();
  const kept = pathEntries(data).filter((p) => {
    if (p.trim() === '') return false;
    const norm = expandEnvRefs(p, env).replace(/[\\/]+$/, '').toLowerCase();
    return norm !== target;
  });
  return kept.join(';');
}

function realRegRunner(args, options = {}) {
  const result = spawnSync('reg', args, { encoding: 'utf8', timeout: 15000, ...options });
  return { status: result.status, stdout: result.stdout || '', stderr: result.stderr || '' };
}
export function readUserPath(run = realRegRunner) {
  const result = run(['query', 'HKCU\\Environment', '/v', 'Path']);
  if (result.status !== 0) return null;
  const lines = result.stdout.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const m = /^\s*Path\s+(REG_SZ|REG_EXPAND_SZ)\s*(.*)$/.exec(lines[i]);
    if (!m) continue;
    let data = m[2];
    if (data === '' && lines[i + 1] !== undefined && !/^\s*(Path|HKEY)/.test(lines[i + 1]) && lines[i + 1].startsWith('    ')) {
      data = lines[i + 1].trim();
    }
    return { type: m[1], data };
  }
  return null;
}
export function writeUserPath(type, data, run = realRegRunner) {
  const result = run(['add', 'HKCU\\Environment', '/v', 'Path', '/t', type, '/d', data, '/f']);
  return result.status === 0;
}
export function deleteUserPath(run = realRegRunner) {
  return run(['delete', 'HKCU\\Environment', '/v', 'Path', '/f']).status === 0;
}
function readMachinePath(run = realRegRunner) {
  const result = run(['query', 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Environment', '/v', 'Path']);
  if (result.status !== 0) return '';
  const lines = result.stdout.split(/\r?\n/);
  for (const line of lines) {
    const m = /^\s*Path\s+(?:REG_SZ|REG_EXPAND_SZ)\s*(.*)$/.exec(line);
    if (m) return m[1];
  }
  return '';
}

export function readPathMarker(bin) {
  const marker = join(bin, 'ai-kit-path.json');
  let st;
  try {
    st = lstatSync(marker);
  } catch {
    return null;
  }
  // Mêmes contrôles portables que les lanceurs : fichier ordinaire, lien unique, taille plafonnée.
  if (st.isSymbolicLink() || !st.isFile() || st.nlink > 1 || st.size > 65536) {
    return { marker, invalid: 'type' };
  }
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(marker, 'utf8'));
  } catch {
    return { marker, invalid: 'contenu' };
  }
  if (typeof parsed !== 'object' || parsed === null || typeof parsed.entry !== 'string'
    || typeof parsed.type !== 'string') {
    return { marker, invalid: 'contenu' };
  }
  return { marker, ...parsed };
}
export function planUserPath(bin, run = realRegRunner) {
  const userPath = readUserPath(run);
  const machinePath = readMachinePath(run);
  return {
    needed: !userPath || (!pathHasEntry(userPath.data, bin) && !pathHasEntry(machinePath, bin)),
    type: userPath ? userPath.type : 'REG_EXPAND_SZ',
  };
}
function defaultWriteMarker(bin, payload) {
  writeFileSync(join(bin, 'ai-kit-path.json'), JSON.stringify(payload, null, 2) + '\n');
}
export function applyUserPathAdd(bin, type, run = realRegRunner, writeMarker = defaultWriteMarker) {
  const userPath = readUserPath(run);
  const previous = userPath ? { type: userPath.type, data: userPath.data } : null;
  const data = userPath ? appendPathEntry(userPath.data, bin) : bin;
  if (!writeUserPath(type, data, run)) return { added: false };
  const verify = readUserPath(run);
  if (!verify || !pathHasEntry(verify.data, bin)) {
    rollbackUserPath(previous, run);
    return { added: false };
  }
  try {
    writeMarker(bin, { entry: bin, type, added: new Date().toISOString() });
  } catch {
    // Échec partiel : sans marqueur, la désinstallation ne retrouverait pas l'entrée. Retour arrière.
    rollbackUserPath(previous, run);
    const restored = readUserPath(run);
    const ok = previous
      ? restored && restored.data === previous.data && restored.type === previous.type
      : !restored;
    return { added: false, rollbackFailed: !ok };
  }
  return { added: true };
}
function rollbackUserPath(previous, run) {
  if (previous) return writeUserPath(previous.type, previous.data, run);
  return deleteUserPath(run);
}

const BROADCAST_SCRIPT = [
  "$s='[DllImport(\"user32.dll\",SetLastError=true,CharSet=CharSet.Auto)]public static extern IntPtr SendMessageTimeout(IntPtr hWnd,uint Msg,UIntPtr wParam,string lParam,uint fuFlags,uint uTimeout,out UIntPtr lpdwResult);';",
  "$t=Add-Type -MemberDefinition $s -Name NativeEnv -Namespace AiKit -PassThru;",
  '[UIntPtr]$r=[UIntPtr]::Zero;',
  "[void]$t::SendMessageTimeout([IntPtr]0xffff,0x1A,[UIntPtr]::Zero,'Environment',2,5000,[ref]$r);",
  'exit 0',
].join('');
export function broadcastEnvironmentChange(run) {
  const result = spawnSync('powershell.exe',
    ['-NoProfile', '-NonInteractive', '-Command', BROADCAST_SCRIPT],
    { timeout: 30000, ...(run ? { env: run } : {}) });
  return !result.error && result.status === 0;
}
export function removeUserPathEntry(entry, run = realRegRunner) {
  const userPath = readUserPath(run);
  if (!userPath || !pathHasEntry(userPath.data, entry)) return false;
  const data = removePathEntry(userPath.data, entry);
  if (data.trim() === '') return deleteUserPath(run);
  return writeUserPath(userPath.type, data, run);
}

function parseArgs(argv) {
  const args = { uninstall: false, runtime: '', help: false, noPath: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--uninstall') args.uninstall = true;
    else if (a === '--no-path') args.noPath = true;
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

function confirm(question) {
  return import('./src/ui.ts').then(({ style }) => style('key', question)).catch(() => question).then((q) =>
    new Promise((resolvePromise) => {
      process.stdout.write(q + ' [oui/non] ');
      let buffer = '';
      // Libérer le stdin après la réponse : un flux TTY ou tube resté en lecture
      // garde la boucle d'événements active et empêche la sortie du processus.
      const finish = (answer) => {
        process.stdin.removeListener('data', onData);
        process.stdin.pause();
        process.stdin.unref();
        resolvePromise(answer);
      };
      const onData = (chunk) => {
        buffer += chunk;
        if (!buffer.includes('\n') && !buffer.includes('\r')) return;
        finish(buffer.trim() === 'oui');
      };
      process.stdin.on('data', onData);
      process.stdin.once('end', () => {
        process.stdin.removeListener('data', onData);
        finish(false);
      });
      process.stdin.ref();
      process.stdin.resume();
    }));
}

function guidance() {
  console.error(`Aucun Node ${MIN_MAJOR}.${MIN_MINOR}.0 ou plus récent (22.x) n'a été détecté.`);
  console.error('Installez Node depuis https://nodejs.org (22.20.0 recommandé) ou avec nvm (nvm install 22.20.0),');
  console.error('puis relancez l\'installateur depuis le clone.');
}

function explicitRuntime(args) {
  if (args.runtime && checkRuntime(args.runtime)) return args.runtime;
  const envNode = process.env[ENV_NODE];
  if (!args.runtime && envNode && checkRuntime(envNode)) return envNode;
  return '';
}
async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log('Usage : install.sh | install.cmd | node install.mjs [--runtime CHEMIN] [--no-path] [--uninstall]');
    return;
  }
  if (!isCompatibleVersion(process.versions.node) && !args.uninstall) {
    const rt = explicitRuntime(args) || discoverRuntime();
    if (!rt) {
      if (args.runtime || process.env[ENV_NODE]) {
        console.error(`Runtime incompatible ou introuvable : ${args.runtime || process.env[ENV_NODE]}`);
      }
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

async function install(args) {
  await header();
  const clone = cloneDir();
  const bin = binDir();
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
    const discovered = discoverRuntime();
    try {
      runtime = discovered ? realpathSync(discovered) : '';
    } catch {
      runtime = discovered;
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
    const npm = spawnSync('npm', ['ci', '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund'],
      { cwd: clone, env, stdio: 'inherit', shell: process.platform === 'win32', timeout: 600000 });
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

  for (const [target, content] of [[bashTarget, bashContent], [cmdTarget, cmdContent]]) {
    if (!target) continue;
    const existing = launcherState(target);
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
  const existingMarker = readPathMarker(bin);
  if (existingMarker && existingMarker.invalid) {
    console.error(`Marqueur PATH étranger ou illisible : ${existingMarker.marker}`);
    console.error('Un fichier personnel occupe ce nom. Déplacez-le, examinez-le, puis relancez l\'installateur.');
    process.exitCode = 1;
    return;
  }

  let pathPlan = 'inchangé';
  let pathType = '';
  if (process.platform === 'win32' && !args.noPath) {
    const plan = planUserPath(bin);
    if (plan.needed) {
      pathPlan = `ajout de ${bin} au PATH utilisateur (HKCU\\Environment)`;
      pathType = plan.type;
    }
  } else if (args.noPath) {
    pathPlan = 'ignoré (--no-path)';
  }

  console.log('');
  console.log('Modifications prévues :');
  console.log(`  ${identical(bashTarget, bashContent) ? '=' : '+'} ${bashTarget} (lanceur Bash / Git Bash)`);
  if (cmdTarget) console.log(`  ${identical(cmdTarget, cmdContent) ? '=' : '+'} ${cmdTarget} (lanceur Windows)`);
  console.log(`  PATH : ${pathPlan}`);
  console.log('');
  const ok = await confirm('Appliquer ces modifications ?');
  if (!ok) {
    console.log('Installation annulée. Aucune modification effectuée.');
    return;
  }

  writeExclusive(bashTarget, bashContent, '\n');
  if (cmdTarget) writeExclusive(cmdTarget, cmdContent, '\r\n');

  let newPathAdded = false;
  if (pathType) {
    const outcome = applyUserPathAdd(bin, pathType);
    newPathAdded = outcome.added;
    if (!newPathAdded) {
      console.error('Modification du PATH refusée ou non confirmée. Le lanceur reste utilisable par son chemin complet.');
      if (outcome.rollbackFailed) {
        console.error(`Attention : l'entrée PATH a pu être ajoutée sans marqueur de traçabilité.`);
        console.error(`Vérifiez ${bin} et la valeur Path de HKCU\\Environment avant toute désinstallation.`);
      }
    }
  }

  console.log('');
  console.log('Installation terminée.');
  if (newPathAdded) {
    if (broadcastEnvironmentChange()) {
      console.log('Le système a été notifié du changement de PATH (WM_SETTINGCHANGE).');
    } else {
      console.log('Notification du changement de PATH impossible.');
    }
    console.log('Ouvrez un nouveau terminal pour que le PATH mis à jour soit pris en compte ;');
    console.log('les terminaux déjà ouverts ne sont pas actualisés.');
  }
  const inPath = pathEntries(process.env.PATH || '').some((p) => resolve(p.trim() || '.') === bin);
  if (!newPathAdded && !inPath) {
    console.log(`Le dossier ${bin} n'est pas dans le PATH de ce terminal. Ajoutez-le à vos profils de shell,`);
    console.log(`ou utilisez le chemin complet : ${cmdTarget || bashTarget}.`);
  }
  console.log('Prochaine commande, depuis votre projet : ai-kit toolbox');
}

async function uninstall() {
  await header();
  const bin = binDir();
  let removed = 0;
  for (const name of ['ai-kit', 'ai-kit.cmd']) {
    const target = join(bin, name);
    const existing = launcherState(target);
    if (existing.state === 'absent') continue;
    if (existing.state === 'foreign') {
      console.error(`Fichier étranger ou modifié : ${target}. Retrait refusé.`);
      process.exitCode = 1;
      return;
    }
    unlinkSync(target);
    removed++;
    console.log(`Retiré : ${target}`);
  }
  const marker = readPathMarker(bin);
  if (marker && marker.invalid) {
    console.error(`Marqueur PATH étranger ou illisible : ${marker.marker}. Conservé pour examen.`);
    console.error('Entrée PATH non modifiée. Vérifiez la valeur Path de HKCU\\Environment avant de la retoucher.');
  } else if (marker) {
    if (removeUserPathEntry(marker.entry)) {
      console.log('Entrée PATH ajoutée par le kit retirée.');
    } else {
      console.log('Entrée PATH déjà absente du registre utilisateur.');
    }
    try { unlinkSync(marker.marker); } catch {}
  }
  console.log(removed ? `Désinstallation terminée (${removed} lanceur(s)).` : 'Aucun lanceur géré trouvé.');
  console.log('Les projets hôtes conservent leurs ressources (ai-kit uninstall concerne un projet).');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(err && err.message ? err.message : err);
    process.exitCode = 1;
  });
}
