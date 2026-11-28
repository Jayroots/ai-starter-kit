import { createInterface } from 'node:readline';
import { Transform } from 'node:stream';
import { productionCatalog, qualifiedHost, type ApprovedMethod } from './catalog.ts';
import { plan } from './installer.ts';
import { targetPath } from './paths.ts';
import { detectProjectFacts, type ProjectFacts } from './project-facts.ts';
import { needLabels, recommend, type Preferences } from './recommendations.ts';

const types = {new: 'neuf', existing: 'existant', unknown: 'indéterminé'};
const assistants = {opencode: 'OpenCode', other: 'Autre assistant', unknown: 'Je ne sais pas encore'};
const environments = {personal: 'Personnel', professional: 'Professionnel / client',
  restricted: 'Personnel avec réseau restreint', 'professional-restricted': 'Professionnel / client avec réseau restreint'};
const levels = ['Débutant', 'Intermédiaire', 'Avancé'] as const;
const cancelled = Symbol('annulation');
const maxLength = 240;
const control = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u;

// Borner avant readline et ne transmettre que les lignes terminées par Entrée.
// Le marqueur interne conserve la position d’une réponse refusée dans le dialogue.
function boundedInput() {
  let pending = '';
  return new Transform({
    decodeStrings: false,
    transform(chunk: string, _, done) {
      const parts = chunk.split('\n');
      for (const [index, part] of parts.entries()) {
        pending += part.slice(0, Math.max(0, maxLength + 2 - pending.length));
        if (index === parts.length - 1) break;
        const line = pending.replace(/\r$/, '');
        this.push((line.length > maxLength || control.test(line) ? '\0' : line) + '\n');
        pending = '';
      }
      done();
    },
  });
}

function numbered(labels: readonly string[]) {
  return labels.map((label, i) => `${i + 1}. ${label}`).join('\n');
}

function keys<K extends string>(labels: Record<K, string>) {
  return Object.keys(labels) as K[];
}

function technologies(facts: ProjectFacts) {
  const grouped = new Map<string, string[]>();
  for (const {id, source, declaredVersion} of facts.technologies) {
    const sources = grouped.get(id) ?? [];
    sources.push((declaredVersion ? declaredVersion + ' dans ' : '') + source);
    grouped.set(id, sources);
  }
  return [...grouped].map(([id, sources]) => ({id, label: id + ' — ' + sources.join(', ')}));
}

async function questionnaire(facts: ProjectFacts, catalog: ApprovedMethod[], installed: string | null) {
  const bounded = boundedInput();
  const reader = createInterface({input: bounded, terminal: false});
  const lines = reader[Symbol.asyncIterator]();
  let interrupted = false;
  const interrupt = () => { interrupted = true; reader.close(); };
  process.once('SIGINT', interrupt);
  process.stdin.setEncoding('utf8').pipe(bounded);

  async function ask(prompt: string) {
    while (true) {
      process.stdout.write(prompt + ' > ');
      const {done, value} = await lines.next();
      if (interrupted || done || value.trim().toLowerCase() === 'annuler') throw cancelled;
      if (value !== '\0') return value.trim();
      console.log('Saisissez au plus 240 caractères, sans caractère de contrôle.');
    }
  }

  async function one(labels: readonly string[], prompt: string, defaultIndex?: number) {
    console.log(numbered(labels));
    while (true) {
      const answer = await ask(prompt + (defaultIndex === undefined ? '' : ` [Entrée = ${defaultIndex + 1}]`));
      if (!answer && defaultIndex !== undefined) return defaultIndex;
      const index = Number(answer) - 1;
      if (/^[1-9]\d*$/.test(answer) && index < labels.length) return index;
      console.log('Saisissez un numéro de 1 à ' + labels.length + '.');
    }
  }

  async function several(labels: readonly string[], prompt: string, keepAll = false) {
    console.log(numbered(labels));
    while (true) {
      const answer = await ask(prompt);
      if (!answer) return keepAll ? labels.map((_, i) => i) : [];
      if (keepAll && answer === '0') return [];
      const numbers = answer.split(/ *, *| +/);
      if (numbers.every(n => /^[1-9]\d*$/.test(n) && Number(n) <= labels.length)) {
        return [...new Set(numbers.map(n => Number(n) - 1))];
      }
      console.log('Indiquez les numéros voulus séparés par des virgules, par exemple 1,2.');
    }
  }

  const choices: Preferences = {projectType: facts.projectType, needs: [], preference: 'guided',
    assistant: 'unknown', environment: 'personal', bootstrap: true};
  let level = 0;
  const detected = technologies(facts);
  let confirmed: string[] = [];
  let declared = '';
  let otherNeed = '';

  async function experience() {
    console.log('\nMaîtrise des assistants IA');
    level = await one(['Débutant — je découvre les assistants IA', 'Intermédiaire — je code déjà avec leur aide',
      'Avancé — je maîtrise assistants, skills et outils'], 'Votre niveau');
    if (level === 0) {
      console.log('Le Core est un ensemble d’instructions que votre assistant peut lire dans AGENTS.md. Une méthode peut compléter ces instructions.');
      console.log('Le bootstrap aide à préparer un document sur les conventions du projet, avec votre accord.');
    }
  }
  async function project() {
    console.log('\nProjet et technologies');
    console.log('Projet apparent — ' + types[facts.projectType] + ' (indices limités à quelques fichiers et chemins usuels).');
    const typeOptions = keys(types);
    const typeIndex = await one(Object.values(types), 'Confirmer ou corriger le type', typeOptions.indexOf(facts.projectType));
    choices.projectType = typeOptions[typeIndex]!;
    if (detected.length) {
      console.log('Indices détectés — version déclarée si connue et source locale');
      const selected = await several(detected.map(t => t.label), 'Technologies à retenir [Entrée = toutes, 0 = aucune, ou numéros]', true);
      confirmed = selected.map(i => detected[i]!.id);
    } else console.log('Aucune technologie reconnue.');
    declared = await ask((choices.projectType === 'new' ? 'Technologies envisagées' : 'Technologies à ajouter ou à corriger') + ' [texte libre, Entrée = passer]');
  }
  async function needs() {
    console.log('\nBesoins prioritaires');
    const selected = await several(Object.values(needLabels), 'Un ou plusieurs numéros [Entrée = passer]');
    choices.needs = selected.map(i => keys(needLabels)[i]!);
    otherNeed = choices.needs.includes('other') ? await ask('Précisez cet autre besoin [facultatif]') : '';
  }
  async function method() {
    console.log('\nPréférence méthodologique');
    if (level !== 2) console.log(catalog.length ? 'Une méthode propose des étapes pour organiser votre travail.' :
      'La distribution propose actuellement le Core seul. Les méthodes expérimentales sont présentées pour information.');
    const index = await one(['Me laisser guider', 'Core uniquement', 'Découvrir les méthodes expérimentales',
      ...catalog.map(m => m.id + ' — OpenCode ' + qualifiedHost(m))], 'Votre préférence', 0);
    choices.preference = (['guided','core','experimental'] as const)[index] ?? `method:${catalog[index - 3]!.id}`;
  }
  async function assistant() {
    console.log('\nAssistant utilisé\nOpenCode est l’assistant de référence qualifié techniquement.');
    choices.assistant = keys(assistants)[await one(Object.values(assistants), 'Votre assistant')]!;
  }
  async function environment() {
    console.log('\nEnvironnement\nCe choix adapte les rappels. Tout accès au réseau, aux données ou à un modèle nécessite sa propre autorisation.');
    choices.environment = keys(environments)[await one(Object.values(environments), 'Votre cadre de travail')]!;
  }

  const sections = [project, needs, method, assistant, environment];
  try {
    await experience();
    for (const section of sections) await section();
    while (true) {
      const result = recommend(choices, catalog, installed);
      const needText = (id: keyof typeof needLabels) => id === 'other' && otherNeed ? otherNeed : needLabels[id];
      console.log('\nSynthèse de votre toolbox');
      console.log('Projet — ' + types[choices.projectType] + (choices.projectType === facts.projectType ? ' (confirmé)' : ' (corrigé)'));
      console.log('Technologies confirmées — ' + (confirmed.join(', ') || 'aucune'));
      if (declared) console.log((choices.projectType === 'new' ? 'Technologies envisagées' : 'Technologies déclarées') + ' — ' + declared);
      console.log('Besoins prioritaires — ' + (choices.needs.map(needText).join(' · ') || 'non précisés'));
      console.log(`Assistant — ${assistants[choices.assistant]} · ${levels[level]} · ${environments[choices.environment]}`);
      console.log('Installation observée — ' + (installed === null ? 'Core absent.' : 'Core déjà installé (méthode enregistrée : ' + installed + ').'));
      console.log('Disponible en production — ' + ['Core', ...catalog.map(m => m.id)].join(', '));
      console.log('Recommandation — ' + (result.method ? 'Core + ' + result.method.id : 'Core seul') + '. ' + result.reason);
      console.log(result.bootstrap);
      if (result.information) console.log('Pour information — ' + result.information);
      if (result.uncovered.length) console.log('Non couverts par une ressource dédiée — ' + result.uncovered.map(needText).join(' · '));
      for (const warning of [...facts.warnings, ...result.warnings]) console.log('À vérifier — ' + warning);
      if (result.commands.length) {
        console.log('Depuis la cible, si vous retenez la proposition, dans cet ordre' + (installed === null ? ' (examinez l’aperçu avant de lancer init)' : '') + ' :');
        for (const command of result.commands) console.log('  ' + command);
      } else console.log('Aucune commande nécessaire pour votre sélection.');
      console.log('\nRevoir la proposition');
      const review = await one(['Terminer', 'Projet et technologies', 'Besoins', 'Méthode', 'Assistant',
        'Environnement', 'Maîtrise de l’IA', (choices.bootstrap ? 'Écarter' : 'Inclure') + ' le bootstrap'], 'Votre choix');
      if (review === 0) {
        console.log('Questionnaire terminé. Aucune modification.');
        return 0;
      }
      if (review === 7) choices.bootstrap = !choices.bootstrap;
      else if (review === 6) await experience();
      else await sections[review - 1]!();
    }
  } catch (error) {
    if (error !== cancelled) throw error;
    console.log('\nQuestionnaire annulé. Aucune modification.');
    return 0;
  } finally {
    process.removeListener('SIGINT', interrupt);
    process.stdin.unpipe(bounded).pause();
    reader.close();
    bounded.destroy();
  }
}

function terminalText(line: string) {
  return line.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, '�');
}

export async function runToolbox(input: string) {
  console.log('Toolbox du projet — questionnaire local en lecture seule. Les réponses restent en mémoire. Saisissez « annuler » pour quitter.');
  const target = targetPath(input);
  try {
    const core = plan('doctor', target);
    // doctor cite des chemins locaux. Écarter aussi les contrôles Unicode du terminal.
    const diagnostic = core.blocked || core.installation.method ? core.text : core.text.split('\n', 1)[0]!;
    console.log(diagnostic.split('\n').map(terminalText).join('\n'));
    if (core.blocked) {
      console.log('Depuis la cible, examiner ai-kit doctor --target . et résoudre le problème avec le propriétaire.');
      return 1;
    }
    const facts = detectProjectFacts(target);
    for (const warning of facts.warnings) console.log('À vérifier — ' + warning);
    const installed = core.state.manifest ? core.installation.method?.id ?? 'none' : null;
    return await questionnaire(facts, productionCatalog(), installed);
  } catch (error) {
    console.error('Vérifiez le diagnostic depuis la cible avec ai-kit doctor --target .');
    if (error instanceof Error && !('code' in error)) {
      throw new Error(terminalText(error.message));
    }
    throw error;
  }
}
