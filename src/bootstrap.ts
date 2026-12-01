import { spawnSync } from 'node:child_process';
import { constants } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { plan } from './installer.ts';
import { stat, win32 } from './inspect-file.ts';
import { qualifiedHost } from './catalog.ts';
import { detectProjectFacts, technologies } from './project-facts.ts';

import { style, showPath } from './ui.ts';

function quote(value: string) {
  return "'" + value.replaceAll("'", "'\\''") + "'";
}

function quotePowerShell(value: string) {
  return "'" + value.replaceAll("'", "''") + "'";
}

export type OpencodeCommand = { command: string, version: string | null };

function pathDirectories(env: NodeJS.ProcessEnv) {
  return String(env.PATH ?? '').split(win32 ? ';' : ':').map(entry => entry.trim()).filter(Boolean);
}

// Shim npm reconnu : délégation unique à un exécutable .exe via %dp0%.
// Toute autre forme est refusée, sans interprétation générique.
export function npmShimTarget(shim: string) {
  let content;
  try { content = readFileSync(shim, 'utf8'); } catch { return null; }
  const lines = content.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const m = /^"%dp0%\\([^"]+\.exe)"\s+%\*$/.exec(lines.at(-1) ?? '');
  return m && m[1] ? join(dirname(shim), m[1]) : null;
}

// Résolution limitée aux répertoires du PATH : jamais un binaire du projet hôte.
function* opencodeCandidates(env: NodeJS.ProcessEnv) {
  for (const dir of pathDirectories(env)) {
    const base = resolve(dir);
    if (win32) {
      const exe = join(base, 'opencode.exe');
      if (stat(exe)?.isFile()) yield exe;
      const target = npmShimTarget(join(base, 'opencode.cmd'));
      if (target) yield target;
    } else {
      const exe = join(base, 'opencode');
      if (stat(exe)?.isFile()) yield exe;
    }
  }
}

export function findOpencode(env = process.env): OpencodeCommand | null {
  const deadline = Date.now() + 3000;
  for (const command of opencodeCandidates(env)) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    const probe = spawnSync(command, ['--version'], { timeout: remaining, windowsHide: true, encoding: 'utf8' });
    if (probe.error || probe.status !== 0) continue;
    return { command, version: /^opencode v(\S+)/m.exec(probe.stdout ?? '')?.[1] ?? null };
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

export function bashLaunchCommand(target: string, config: string, prompt: string) {
  const cd = target === process.cwd() ? '' : 'cd ' + quote(target) + ' && ';
  return cd + 'OPENCODE_CONFIG_CONTENT=' + quote(config) + ' opencode --standalone --prompt ' + quote(prompt);
}

export function powerShellLaunchCommand(exe: string, target: string, config: string, prompt: string) {
  const lines = [];
  if (target !== process.cwd()) lines.push('Set-Location -LiteralPath ' + quotePowerShell(target));
  lines.push('$previous = $env:OPENCODE_CONFIG_CONTENT');
  lines.push('$env:OPENCODE_CONFIG_CONTENT = ' + quotePowerShell(config));
  lines.push('try { & ' + quotePowerShell(exe) + ' --standalone --prompt ' + quotePowerShell(prompt) +
    " } finally { if ($null -eq $previous) { Remove-Item Env:OPENCODE_CONFIG_CONTENT -ErrorAction SilentlyContinue } " +
    'else { $env:OPENCODE_CONFIG_CONTENT = $previous } }');
  return lines.join('\n');
}

export function bootstrapResume(target: string) {
  return target === process.cwd() ? 'ai-kit bootstrap' : 'ai-kit bootstrap --target ' + quote(target);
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
    console.log('Configuration de session existante. Ajouter ce chemin à skills : ' + JSON.stringify(directory));
    console.log('Depuis la cible, avec cette configuration : opencode --standalone --prompt ' + quote(prompt));
    return launch ? 1 : 0;
  }
  const config = JSON.stringify({skills: [directory]});
  const opencode = findOpencode();
  const qualified = core.installation.method ? qualifiedHost(core.installation.method) : null;
  const signal = opencodeVersionSignal(opencode?.version ?? null, qualified ?? null);
  if (!launch) {
    if (process.platform === 'win32') {
      console.log('Pour démarrer l’analyse, exécutez l’une de ces commandes :');
      console.log('');
      console.log('Variante PowerShell :');
      console.log(powerShellLaunchCommand(opencode?.command ?? 'opencode', target, config, prompt));
      console.log('');
      console.log('Variante Git Bash :');
      console.log(bashLaunchCommand(target, config, prompt));
    } else {
      console.log('Pour démarrer l’analyse, exécutez cette commande :');
      console.log(bashLaunchCommand(target, config, prompt));
    }
    if (signal) console.log(style('warning', signal));
    return 0;
  }
  if (!opencode) {
    if (process.platform === 'win32') {
      console.error('Ouverture impossible : opencode introuvable dans le PATH de ce terminal.');
      console.error('Après une installation npm, ouvrir un nouveau terminal puis vérifier « opencode --version ».');
    } else {
      console.error('Ouverture impossible (ENOENT). Vérifier command -v opencode dans le terminal du projet.');
    }
    console.error('Toolbox appliquée. Pour reprendre : ' + bootstrapResume(target));
    return 127;
  }
  if (signal) console.log(style('warning', signal));
  console.log(style('active', 'Lancement d’OpenCode pour analyser le projet…'));
  const child = spawnSync(opencode.command, ['--standalone', '--prompt', prompt], {
    cwd: target, stdio: 'inherit', shell: false, env: {...process.env, OPENCODE_CONFIG_CONTENT: config},
  });
  if (child.error) {
    const code = (child.error as NodeJS.ErrnoException).code;
    console.error(process.platform === 'win32'
      ? 'Ouverture impossible (' + code + '). Vérifier « opencode --version » dans ce terminal.'
      : 'Ouverture impossible (' + code + '). Vérifier command -v opencode dans le terminal du projet.');
    console.error('Toolbox appliquée. Pour reprendre : ' + bootstrapResume(target));
    return code === 'ENOENT' ? 127 : code === 'EACCES' ? 126 : 1;
  }
  const status = child.status ?? (child.signal ? 128 + constants.signals[child.signal] : 1);
  if (status) console.error('Session interrompue (code ' + status + '). Toolbox appliquée. Pour reprendre : ' + bootstrapResume(target));
  return status;
}
