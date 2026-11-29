import { spawnSync } from 'node:child_process';
import { constants } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { plan } from './installer.ts';
import { stat } from './inspect-file.ts';
import { detectProjectFacts, technologies } from './project-facts.ts';

import { style } from './ui.ts';

function quote(value: string) {
  return "'" + value.replaceAll("'", "'\\''") + "'";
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
  console.log('Cible ' + JSON.stringify(target) + '\n' + summary.join('\n'));
  for (const parent of ['.agents', '.opencode', '.claude']) {
    let current = target;
    for (const part of [parent, 'skills', 'project-bootstrap']) {
      current = join(current, part);
      const found = stat(current);
      if (!found) break;
      if (!found.isDirectory() || part === 'project-bootstrap') {
        throw new Error('Découverte du skill ambiguë. Vérifier le chemin personnel ' + JSON.stringify(current));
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
  if (!launch) {
    console.log('Pour démarrer l’analyse, exécutez cette commande :');
    const cd = target === process.cwd() ? '' : 'cd ' + quote(target) + ' && ';
    console.log(cd + 'OPENCODE_CONFIG_CONTENT=' + quote(config) + ' opencode --standalone --prompt ' + quote(prompt));
    return 0;
  }
  console.log(style('active', 'Lancement d’OpenCode pour analyser le projet…'));
  const child = spawnSync('opencode', ['--standalone', '--prompt', prompt], {
    cwd: target, stdio: 'inherit', shell: false, env: {...process.env, OPENCODE_CONFIG_CONTENT: config},
  });
  if (child.error) {
    const code = (child.error as NodeJS.ErrnoException).code;
    console.error('Ouverture impossible (' + code + '). Vérifier command -v opencode dans le terminal du projet.');
    console.error('Toolbox appliquée. Pour reprendre : ' + bootstrapResume(target));
    return code === 'ENOENT' ? 127 : code === 'EACCES' ? 126 : 1;
  }
  const status = child.status ?? (child.signal ? 128 + constants.signals[child.signal] : 1);
  if (status) console.error('Session interrompue (code ' + status + '). Toolbox appliquée. Pour reprendre : ' + bootstrapResume(target));
  return status;
}
