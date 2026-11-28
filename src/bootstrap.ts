import { plan } from './installer.ts';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { stat } from './inspect-file.ts';
import { detectProjectFacts } from './project-facts.ts';

export function bootstrapSummary(target: string) {
  const facts = detectProjectFacts(target);
  const types = { new: 'neuf apparent', existing: 'existant', unknown: 'indéterminé' };
  const lines = [`Cible ${JSON.stringify(target)} — projet ${types[facts.projectType]}.`];
  for (const tech of facts.technologies) {
    lines.push(`- ${tech.id}${tech.declaredVersion ? ' (déclaré : ' + tech.declaredVersion + ')' : ''} — ${tech.source}`);
  }
  if (!facts.technologies.length) lines.push('Aucune technologie reconnue à la racine.');
  lines.push(...facts.warnings);
  const prompt = ['Utilise le skill project-bootstrap pour proposer le contexte de ce projet. Attends ma validation avant toute écriture.',
    'Synthèse locale (à vérifier) :', ...lines.slice(1)].join(' ');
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
  lines.push('Depuis la cible, ouvrir OpenCode avec le skill du clone (shell Unix) :');
  if (!process.env.OPENCODE_CONFIG_CONTENT) {
    const config = JSON.stringify({ skills: [directory] }).replaceAll("'", "'\\''");
    lines.push(`OPENCODE_CONFIG_CONTENT='${config}' opencode --prompt '${prompt.replaceAll("'", "'\\''")}'`);
  } else {
    lines.push('La session a déjà une configuration explicite. Y ajouter ce chemin de skills : ' + JSON.stringify(directory));
    lines.push(prompt);
  }
  return lines.join('\n');
}

export function runBootstrap(target: string) {
  const core = plan('doctor', target);
  if (core.blocked || !core.state.manifest) {
    console.log(core.text);
    if (!core.blocked) console.log('Installer le Core dans la cible avec ai-kit init --target .');
    return 1;
  }
  console.log(bootstrapSummary(target));
  return 0;
}
