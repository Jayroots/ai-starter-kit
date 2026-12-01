import { spawnSync } from 'node:child_process';
import { constants } from 'node:os';
import { fileURLToPath } from 'node:url';
import { delimiter, dirname, isAbsolute, join } from 'node:path';
import { accessSync, closeSync, constants as fsConstants, fstatSync, openSync, readSync, realpathSync } from 'node:fs';
import { plan } from './installer.ts';
import { inspectFile, safeOpenFlags, sameFileState, stat, win32 } from './inspect-file.ts';
import { contains } from './paths.ts';
import { qualifiedHost } from './catalog.ts';
import { detectProjectFacts, technologies } from './project-facts.ts';

import { style, showPath, terminalControls } from './ui.ts';

function quote(value: string) {
  return "'" + value.replaceAll("'", "'\\''") + "'";
}

function quotePowerShell(value: string) {
  // PowerShell reconnaît aussi les apostrophes typographiques comme délimiteurs.
  const parts = value.split(/([\u2018-\u201b])/u);
  const literal = (text: string) => "'" + text.replaceAll("'", "''") + "'";
  return parts.length === 1 ? literal(value) : '(' + parts.map((part, i) =>
    i % 2 ? '[char]' + part.charCodeAt(0) : literal(part)).join(' + ') + ')';
}

const shimBin = ['node_modules', '@opencode', 'cli', 'bin', 'opencode.exe'];
const shimHeader = ['@ECHO off', 'GOTO start', ':find_dp0', 'SET dp0=%~dp0', 'EXIT /b',
  ':start', 'SETLOCAL', 'CALL :find_dp0'].join('\n') + '\n';

export function npmShimTarget(shim: string) {
  try {
    const content = inspectFile(shim, 4096, false)?.bytes?.toString('utf8').replaceAll('\r\n', '\n');
    if (content !== shimHeader + '"%dp0%\\' + shimBin.join('\\') + '"   %*\n') return null;
    const target = join(dirname(shim), ...shimBin);
    return realpathSync(target) === target ? target : null;
  } catch { return null; }
}

// La découverte Windows vérifie le format PE sans exécuter une sonde ni lire tout le binaire.
function windowsExecutable(path: string) {
  const before = stat(path);
  if (!before?.isFile() || before.size < 64n) return false;
  const fd = openSync(path, safeOpenFlags);
  try {
    if (!sameFileState(before, fstatSync(fd, {bigint: true}))) return false;
    const dos = Buffer.alloc(64);
    if (readSync(fd, dos, 0, dos.length, 0) !== dos.length || dos.readUInt16LE(0) !== 0x5a4d) return false;
    const offset = dos.readUInt32LE(60);
    const coff = Buffer.alloc(24);
    if (offset < 64 || BigInt(offset + coff.length) > before.size ||
        readSync(fd, coff, 0, coff.length, offset) !== coff.length) return false;
    const flags = coff.readUInt16LE(22);
    return coff.readUInt32LE(0) === 0x4550 && (flags & 0x0002) !== 0 && (flags & 0x2000) === 0 &&
      sameFileState(before, fstatSync(fd, {bigint: true})) && sameFileState(before, stat(path));
  } finally { closeSync(fd); }
}

export function findOpencode(env = process.env, project = process.cwd()) {
  const roots = [project, process.cwd()].map(p => realpathSync(p));
  const local = (path: string) => roots.some(root => contains(root, path));
  for (const dir of (env.PATH ?? '').split(delimiter)) {
    if (!isAbsolute(dir) || terminalControls.test(dir) || dir !== dir.trim() || local(dir) ||
        dir.split(win32 ? /[\\/]/ : '/').some(part => part === '.' || part === '..')) continue;
    if (win32 && (!/^[a-z]:[\\/]/i.test(dir) || /[:"<>|?*]/.test(dir.slice(2)) ||
        dir.slice(2).split(/[\\/]/).some(part => /[. ]$/.test(part)))) continue;
    try {
      const base = realpathSync(dir);
      if (local(base)) continue;
      for (const name of win32 ? ['opencode.exe', 'opencode.cmd'] : ['opencode']) {
        const path = join(base, name);
        const entry = stat(path);
        if (!entry || (win32 && !entry.isFile())) continue;
        const command = name === 'opencode.cmd' ? npmShimTarget(path) : realpathSync(path);
        if (!command || terminalControls.test(command) || local(command) || !stat(command)?.isFile()) continue;
        if (win32 && !windowsExecutable(command)) continue;
        accessSync(command, fsConstants.X_OK);
        return { command };
      }
    } catch { /* Entrée absente ou inaccessible, essayer le répertoire suivant. */ }
  }
  return null;
}

// Disponibilité et compatibilité sont distinctes : la version détectée peut
// différer de la version qualifiée de la méthode installée.
export function opencodeVersionSignal(version: string | null, qualified: string | null) {
  if (!qualified) return null;
  if (!version) return 'Version d’OpenCode indéterminée ; la version qualifiée est ' + qualified + '. Vérifier les conditions avant la première résolution.';
  if (version !== qualified) return 'OpenCode ' + version + ' détecté ; la version qualifiée est ' + qualified + '. Vérifier les conditions avant la première résolution.';
  return null;
}

export function resumeCommand(command: 'doctor' | 'bootstrap --launch', target: string, shell?: 'bash' | 'powershell'): string {
  const base = 'ai-kit ' + command;
  if (target === process.cwd()) return base;
  if (terminalControls.test(target)) return 'Depuis le dossier ' + showPath(target) + ', exécuter ' + base;
  const path = win32 ? target.replaceAll('\\', '/') : target;
  if (win32 && /^[a-z]:\/[\p{L}\p{N}/._ -]+$/iu.test(path)) return base + ' --target ' + quote(path);
  if (!shell && win32) return 'PowerShell :\n' + resumeCommand(command, target, 'powershell') +
    '\nGit Bash :\n' + resumeCommand(command, target, 'bash');
  if (shell === 'powershell') {
    // Le chemin reste une donnée PowerShell. Le relayer à un .cmd réinterpréterait les %.
    // Les cmdlets de localisation refusent un chemin portant un composant court 8.3
    // (« Un objet n'existe pas à l'emplacement spécifié ») ; GetFullPath le développe
    // en forme longue, sans I/O ni exigence d'existence.
    return '& { Push-Location -LiteralPath ([IO.Path]::GetFullPath(' + quotePowerShell(target) +
      ')) -ErrorAction Stop; try { ' + base + ' } finally { Pop-Location } }';
  }
  return base + ' --target ' + quote(path);
}

export function runBootstrap(target: string, launch = false) {
  const core = plan('doctor', target);
  if (core.blocked || !core.state.manifest) {
    console.log(core.text);
    if (!core.blocked) console.log('Depuis la cible, installer le Core avec ai-kit init');
    return 1;
  }
  console.log(style('title', 'Préparation du bootstrap'));
  const facts = detectProjectFacts(target);
  const types = { new: 'neuf apparent', existing: 'existant', unknown: 'indéterminé' };
  const summary = ['Projet ' + types[facts.projectType] + '.', ...technologies(facts).map(x => '- ' + x.label)];
  if (!facts.technologies.length) summary.push('Aucune technologie reconnue à la racine.');
  summary.push(...facts.warnings);
  console.log('Cible ' + showPath(target) + '\n' + summary.join('\n'));
  for (const parent of ['.agents', '.opencode', '.claude']) {
    let current = target;
    for (const part of [parent, 'skills', 'project-bootstrap']) {
      current = join(current, part);
      const found = stat(current);
      if (!found) break;
      if (!found.isDirectory() || part === 'project-bootstrap') {
        throw new Error('Découverte du skill ambiguë. Vérifier le chemin personnel ' + showPath(current));
      }
    }
  }
  const directory = fileURLToPath(new URL('../templates/skills/', import.meta.url));
  if (!stat(join(directory, 'project-bootstrap', 'SKILL.md'))?.isFile()) throw new Error('Skill project-bootstrap absent du clone.');
  const prompt = ['Appelle le skill project-bootstrap.',
    'Si l’appel échoue, indique que le bootstrap est interrompu et termine sans proposer de contexte ni écrire. Pour reprendre, indique de relancer ai-kit bootstrap depuis le projet puis d’exécuter la commande affichée.',
    'Si l’appel réussit, propose le contexte et attends ma validation avant toute écriture.', 'Synthèse locale à vérifier :', ...summary].join('\n');
  if (process.env.OPENCODE_CONFIG_CONTENT) {
    console.log('Configuration de session personnelle. Dans une session configurée par vos soins, ajouter à skills le chemin ' +
      showPath(directory) + ', ouvrir OpenCode depuis la cible puis transmettre cette demande :\n' + prompt);
    return launch ? 1 : 0;
  }
  const opencode = findOpencode(process.env, target);
  const qualified = core.installation.method ? qualifiedHost(core.installation.method) : null;
  if (!launch) {
    console.log('Le skill project-bootstrap proposera le contexte et attendra votre validation avant toute écriture.');
    if (!opencode) console.log('Vérifier le chemin d’OpenCode dans le PATH avant le lancement.');
    if (qualified) console.log('Version d’OpenCode qualifiée : ' + qualified);
    console.log('Pour démarrer l’analyse :');
    console.log(resumeCommand('bootstrap --launch', target));
    return 0;
  }
  const config = JSON.stringify({skills: [directory]});
  if (!opencode) {
    if (process.platform === 'win32') {
      console.error('Ouverture impossible : opencode introuvable dans le PATH de ce terminal.');
      console.error('Après une installation npm, ouvrir un nouveau terminal puis vérifier « opencode --version ».');
    } else {
      console.error('Ouverture impossible (ENOENT). Vérifier command -v opencode dans le terminal du projet.');
    }
    console.error('Pour reprendre : ' + resumeCommand('bootstrap --launch', target));
    return 127;
  }
  if (qualified) {
    const probe = spawnSync(opencode.command, ['--version'], {cwd: target, timeout: 3000, killSignal: 'SIGKILL', encoding: 'utf8', windowsHide: true});
    const version = probe.status === 0 ? /^opencode v([0-9]+\.[0-9]+\.[0-9]+)\s*$/m.exec(probe.stdout)?.[1] : null;
    const signal = opencodeVersionSignal(version ?? null, qualified);
    if (signal) console.log(style('warning', signal));
  }
  console.log(style('active', 'Lancement d’OpenCode pour analyser le projet…'));
  const child = spawnSync(opencode.command, ['--standalone', '--prompt', prompt], {
    cwd: target, stdio: 'inherit', shell: false, env: {...process.env, OPENCODE_CONFIG_CONTENT: config},
  });
  if (child.error) {
    const code = (child.error as NodeJS.ErrnoException).code;
    console.error(process.platform === 'win32'
      ? 'Ouverture impossible (' + code + '). Vérifier « opencode --version » dans ce terminal.'
      : 'Ouverture impossible (' + code + '). Vérifier command -v opencode dans le terminal du projet.');
    console.error('Pour reprendre : ' + resumeCommand('bootstrap --launch', target));
    return code === 'ENOENT' ? 127 : code === 'EACCES' ? 126 : 1;
  }
  const status = child.status ?? (child.signal ? 128 + constants.signals[child.signal] : 1);
  if (status) console.error('Session interrompue (code ' + status + '). Pour reprendre : ' + resumeCommand('bootstrap --launch', target));
  return status;
}
