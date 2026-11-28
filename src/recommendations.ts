import type { ApprovedMethod } from './catalog.ts';
import type { ProjectFacts } from './project-facts.ts';

export const needLabels = {
  understand: 'Comprendre un projet existant',
  structure: 'Structurer mes développements',
  quality: 'Améliorer la qualité du code',
  debug: 'Corriger des bugs et écrire des tests',
  features: 'Développer de nouvelles fonctionnalités',
  other: 'Autre besoin',
} as const;

export type Preferences = {
  projectType: ProjectFacts['projectType'];
  needs: (keyof typeof needLabels)[];
  preference: 'guided' | 'core' | 'experimental' | `method:${string}`;
  assistant: 'opencode' | 'other' | 'unknown';
  environment: 'personal' | 'professional' | 'restricted' | 'professional-restricted';
  bootstrap: boolean;
};

// Le catalogue reçu par le CLI contient seulement les méthodes approuvées pour une nouvelle installation.
export function recommend(choices: Preferences, catalog: readonly ApprovedMethod[], installed: string | null) {
  const {projectType, preference, assistant, environment, needs} = choices;
  const restricted = environment.includes('restricted');
  const compatible = catalog.filter(m => m.integration.agent === assistant &&
    !(restricted && m.security.firstResolutionMayUseNetwork));
  let method: ApprovedMethod | undefined;
  let reason = 'Le Core fournit les instructions de base, indépendantes de l’assistant.';
  if (preference === 'core') reason = 'Vous avez choisi le Core uniquement.';
  else if (preference.startsWith('method:')) {
    method = compatible.find(m => preference === 'method:' + m.id);
    reason = method ? 'Vous avez choisi cette méthode approuvée pour OpenCode.' :
      'La méthode choisie ne convient pas à cet assistant ou aux contraintes réseau.';
  } else if (preference === 'guided' && needs.includes('structure')) {
    if (compatible.length === 1) {
      method = compatible[0];
      reason = 'Cette méthode approuvée pour OpenCode propose une démarche structurée.';
    } else reason = compatible.length ? 'Plusieurs méthodes conviennent. Vous pouvez en choisir une dans les préférences.' :
      'Aucune méthode de production adaptée à ce besoin et à cet environnement.';
  }

  const warnings: string[] = [];
  if (environment.startsWith('professional')) warnings.push('Vérifiez les règles du client avant de partager du code ou des données confidentielles avec un modèle.');
  if (restricted) warnings.push('Réseau restreint. Vérifiez les accès autorisés avant toute session avec un modèle.');
  if (assistant !== 'opencode') warnings.push('Le Core est indépendant de l’assistant. La compatibilité spécifique de votre assistant reste à vérifier.');
  if (method) warnings.push('La méthode exécute du code dans OpenCode. Vérifiez la version qualifiée et les conditions de première résolution.');
  if (installed !== null && installed !== (method?.id ?? 'none')) warnings.push('La proposition diffère de la sélection installée. Celle-ci reste en place.');

  const commands: string[] = [];
  if (installed === null) {
    const init = 'ai-kit init --target .' + (method ? ' --method ' + method.id : '');
    commands.push(init + ' --dry-run', init);
  }
  const useBootstrap = choices.bootstrap && assistant === 'opencode';
  let bootstrap: string;
  if (!choices.bootstrap) bootstrap = 'Bootstrap écarté de votre proposition.';
  else if (!useBootstrap) bootstrap = 'Bootstrap disponible avec OpenCode si vous choisissez cet assistant.';
  else {
    const when = projectType === 'existing' ? 'pour documenter les conventions du projet' :
      projectType === 'new' ? 'lorsque les premières conventions seront disponibles' : 'une fois le contexte du projet précisé';
    bootstrap = 'Bootstrap facultatif ' + when + (installed === null ? ', après installation du Core.' : '.');
    commands.push('ai-kit bootstrap --target .');
  }
  const uncovered = needs.filter(need => !(need === 'structure' && method) && !(need === 'understand' && useBootstrap && projectType === 'existing'));
  const information = preference === 'experimental' && !catalog.some(m => m.id === 'superpowers') ?
    'Superpowers est un candidat expérimental, hors sélection de production.' : undefined;
  return {method, reason, commands, warnings, bootstrap, useBootstrap, uncovered, information};
}
