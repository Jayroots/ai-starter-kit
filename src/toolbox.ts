import { createInterface } from 'node:readline';
import { Transform } from 'node:stream';
import { productionCatalog, qualifiedHost, type ApprovedMethod } from './catalog.ts';
import { bootstrapResume, runBootstrap } from './bootstrap.ts';
import { runPlan } from './installer-dialog.ts';
import { plan } from './installer.ts';
import { targetPath } from './paths.ts';
import { technologies, detectProjectFacts, type ProjectFacts } from './project-facts.ts';
import { needLabels, recommend, type Preferences } from './recommendations.ts';

function paint(code: string, text: string) {
  const color = process.stdin.isTTY && process.stdout.isTTY && process.stdout.hasColors() &&
    process.env.TERM !== 'dumb' && process.env.NO_COLOR === undefined;
  return color ? `\x1b[${code}m${text}\x1b[0m` : text;
}

function step(index: number, title: string) {
  const bar = '━'.repeat(index) + '─'.repeat(6 - index);
  console.log('\n' + paint('1;36', `${bar}  ${index}/6`) + ' · ' + title);
}

function menuOptions(labels: readonly string[]) {
  return labels.map((label, value) => ({
    value, label: paint('22', label), hint: paint('22;30;46', ' ❯ '),
  }));
}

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

async function questionnaire(target: string, facts: ProjectFacts, catalog: ApprovedMethod[], installed: string | null, diagnosticOnly: boolean) {
  const interactive = process.stdin.isTTY && process.stdout.isTTY && process.env.TERM !== 'dumb';
  const ui = interactive ? await import('@clack/prompts').catch((error: NodeJS.ErrnoException) => {
    if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
    console.log('Mode texte. Pour activer les flèches, exécutez npm ci --ignore-scripts dans le clone du kit.');
    return undefined;
  }) : undefined;
  ui?.updateSettings({aliases: {'\x04': 'cancel'}, messages: {cancel: 'Annulé'}, withGuide: false});
  const bounded = boundedInput();
  const reader = createInterface({input: bounded, terminal: false});
  const lines = reader[Symbol.asyncIterator]();
  const abort = new AbortController();
  const interrupt = () => { abort.abort(); reader.close(); };
  process.once('SIGINT', interrupt);
  if (ui) process.stdin.once('end', interrupt);
  if (!ui) process.stdin.setEncoding('utf8').pipe(bounded);
  if (!ui) console.log('Saisissez les numéros ou « annuler » pour quitter.');
  if (ui) {
    const navigate = paint('36', '↑/↓ : naviguer');
    const confirm = 'Entrée : valider';
    ui.SELECT_INSTRUCTIONS.splice(0, ui.SELECT_INSTRUCTIONS.length, navigate, confirm);
    ui.MULTISELECT_INSTRUCTIONS.splice(0, ui.MULTISELECT_INSTRUCTIONS.length, navigate, 'Espace : cocher/décocher', confirm);
    console.log('Ctrl+C pour quitter');
  }

  function selected<T>(answer: T | symbol): T {
    if (typeof answer === 'symbol' || abort.signal.aborted) throw cancelled;
    return answer;
  }
  async function readAnswer() {
    if (ui) process.stdin.setEncoding('utf8').pipe(bounded);
    try {
      const {done, value} = await lines.next();
      if (abort.signal.aborted || done) return;
      return value;
    } finally { if (ui) process.stdin.unpipe(bounded).pause(); }
  }
  async function ask(prompt: string, previous = '') {
    while (true) {
      process.stdout.write(prompt + (ui ? '\nEntrée : valider' : '') + (previous ? ' [Entrée = ' + previous + ', - = effacer]' : '') + ' > ');
      const value = await readAnswer();
      if (value === undefined || value.trim().toLowerCase() === 'annuler') throw cancelled;
      if (value !== '\0') return previous && value.trim() === '-' ? '' : value.trim() || previous;
      console.log('Saisissez au plus 240 caractères, sans caractère de contrôle.');
    }
  }

  async function one(labels: readonly string[], prompt: string, defaultIndex?: number) {
    if (ui) return selected<number>(await ui.select({message: prompt, showInstructions: true, initialValue: defaultIndex,
      options: menuOptions(labels), signal: abort.signal}));
    console.log(numbered(labels));
    while (true) {
      const answer = await ask(prompt + (defaultIndex === undefined ? '' : ` [Entrée = ${defaultIndex + 1}]`));
      if (!answer && defaultIndex !== undefined) return defaultIndex;
      const index = Number(answer) - 1;
      if (/^[1-9]\d*$/.test(answer) && index < labels.length) return index;
      console.log('Saisissez un numéro de 1 à ' + labels.length + '.');
    }
  }

  async function several(labels: readonly string[], prompt: string, initial: number[] = []) {
    if (ui) {
      const values = selected<number[]>(await ui.multiselect({message: prompt, showInstructions: true, initialValues: initial, required: false,
      options: menuOptions(labels), signal: abort.signal}));
      console.log(paint('32', `✓ ${values.length} sélection(s)`));
      return values;
    }
    console.log(numbered(labels));
    while (true) {
      const answer = await ask(prompt + (initial.length ? ' [Entrée = ' + initial.map(i => i + 1).join(',') + ', 0 = aucune]' : ' [Entrée = passer]'));
      if (!answer) return initial;
      if (answer === '0') return [];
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
  let confirmed = detected.map(t => t.id);
  let declared = '';
  let otherNeed = '';

  async function experience() {
    step(1, 'Maîtrise des assistants IA');
    level = await one(['Débutant — je découvre les assistants IA', 'Intermédiaire — je code déjà avec leur aide',
      'Avancé — je maîtrise assistants, skills et outils'], 'Votre niveau', level);
    if (level === 0) {
      console.log('Le Core est un ensemble d’instructions que votre assistant peut lire dans AGENTS.md. Une méthode peut compléter ces instructions.');
      console.log('Le bootstrap documente le projet avec votre accord.');
    }
  }
  async function project() {
    step(2, 'Projet et technologies');
    console.log('Projet apparent — ' + types[facts.projectType] + ' (indices locaux).');
    const typeOptions = keys(types);
    const typeIndex = await one(Object.values(types), 'Confirmer ou corriger le type', typeOptions.indexOf(choices.projectType));
    choices.projectType = typeOptions[typeIndex]!;
    if (choices.projectType === 'new') choices.needs = choices.needs.filter(id => id !== 'understand');
    if (detected.length) {
      console.log('Indices détectés — version déclarée si connue et source locale');
      const selected = await several(detected.map(t => t.label), 'Technologies à retenir', detected.flatMap((t,i) => confirmed.includes(t.id) ? [i] : []));
      confirmed = selected.map(i => detected[i]!.id);
    } else console.log('Aucune technologie reconnue.');
    declared = await ask((choices.projectType === 'new' ? 'Technologies envisagées' : paint('34', '◆') + ' Technologies à ajouter ou à corriger') + ' (facultatif)', declared);
  }
  async function needs() {
    step(3, 'Besoins prioritaires');
    const options = keys(needLabels).filter(id => choices.projectType !== 'new' || id !== 'understand');
    const selected = await several(options.map(id => needLabels[id]), 'Vos priorités',
      options.flatMap((id,i) => choices.needs.includes(id) ? [i] : []));
    choices.needs = selected.map(i => options[i]!);
    otherNeed = choices.needs.includes('other') ? await ask('Précisez cet autre besoin [facultatif]', otherNeed) : '';
  }
  let methodIndex = 0;
  async function method() {
    step(4, 'Préférence méthodologique');
    if (!reviewing && level !== 2) console.log(catalog.length ? 'Une méthode propose des étapes pour organiser votre travail.' :
      'La distribution propose actuellement le Core seul. Les méthodes expérimentales sont présentées pour information.');
    const index = await one(['Me laisser guider', 'Core uniquement', 'Découvrir les méthodes expérimentales',
      ...catalog.map(m => m.id + ' — OpenCode ' + qualifiedHost(m))], 'Votre préférence', methodIndex);
    methodIndex = index;
    choices.preference = (['guided','core','experimental'] as const)[index] ?? `method:${catalog[index - 3]!.id}`;
  }
  async function assistant() {
    step(5, 'Assistant utilisé\nOpenCode est l’assistant de référence qualifié techniquement.');
    choices.assistant = keys(assistants)[await one(Object.values(assistants), 'Votre assistant', reviewing ? keys(assistants).indexOf(choices.assistant) : undefined)]!;
  }
  async function environment() {
    step(6, 'Environnement\nLes autorisations de votre organisation restent applicables.');
    choices.environment = keys(environments)[await one(Object.values(environments), 'Votre cadre de travail', reviewing ? keys(environments).indexOf(choices.environment) : undefined)]!;
  }

  let reviewing = false;
  const sections = [project, needs, method, assistant, environment];
  try {
    await experience();
    for (const section of sections) await section();
    reviewing = true;
    let previousGroups: string[] = [];
    while (true) {
      const result = recommend(choices, catalog, installed);
      const needText = (id: keyof typeof needLabels) => id === 'other' && otherNeed ? otherNeed : needLabels[id];
      console.log(ui && previousGroups.length ? '\nProposition actualisée' : '\nSynthèse de votre toolbox');
      const groups: string[][] = [[], [], [], []];
      let group = groups[0]!;
      group.push('Projet — ' + types[choices.projectType] + (choices.projectType === facts.projectType ? ' (confirmé)' : ' (corrigé)'));
      group.push('Technologies confirmées — ' + (confirmed.join(', ') || 'aucune'));
      if (declared) group.push((choices.projectType === 'new' ? 'Technologies envisagées' : 'Technologies déclarées') + ' — ' + declared);
      group.push('Besoins prioritaires — ' + (choices.needs.map(needText).join(' · ') || 'non précisés'));
      group.push(`Assistant — ${assistants[choices.assistant]} · ${levels[level]} · ${environments[choices.environment]}`);
      group = groups[1]!;
      group.push('Installation observée — ' + (diagnosticOnly ? 'Installation non vérifiée.' : installed === null ? 'Core absent.' : 'Core déjà installé (méthode enregistrée : ' + installed + ').'));
      group.push('✓ Disponible en production — ' + ['Core', ...catalog.map(m => m.id)].join(', '));
      group.push('◆ Recommandation — ' + (result.method ? 'Core + ' + result.method.id : 'Core seul') + '. ' + result.reason);
      if (!diagnosticOnly) group.push(result.bootstrap);
      if (result.information) group.push('◇ Pour information — ' + result.information);
      group = groups[2]!;
      if (result.uncovered.length) group.push('Non couverts par une ressource dédiée — ' + result.uncovered.map(needText).join(' · '));
      for (const warning of [...facts.warnings, ...result.warnings]) group.push('À vérifier — ' + warning);
      group = groups[3]!;
      if (diagnosticOnly) group.push('Depuis la cible : ai-kit doctor --target .');
      else if (result.commands.length) {
        group.push(installed === null ? 'Depuis la cible, examiner d’abord l’aperçu.' : 'Depuis la cible');
        for (const command of result.commands) group.push('  ' + command);
      } else group.push('Aucune commande nécessaire pour votre sélection.');
      const titles = ['Mon projet', 'Ma toolbox recommandée', 'Besoins non couverts et avertissements', 'Prochaines étapes'];
      previousGroups = groups.map((items,i) => {
        const content = items.join('\n') || 'Aucun.';
        if (!ui || previousGroups[i] !== content) console.log('\n' + paint(i === 2 ? '1;33' : i === 1 ? '1;32' : '1;36', titles[i]!) + '\n' + content);
        return content;
      });
      const sectionsMenu = ['Projet et technologies', 'Besoins', 'Méthode', 'Assistant', 'Environnement', 'Maîtrise de l’IA'];
      const toggle = (choices.bootstrap ? 'Écarter' : 'Inclure') + ' le bootstrap';
      const applyOption = diagnosticOnly ? [] : ['Appliquer ma toolbox'];
      let review: number;
      if (ui) {
        const action = await one(['Terminer sans installation', 'Modifier mes réponses', 'Personnaliser les ressources', 'Annuler', ...applyOption], 'Votre choix');
        if (action === 3) throw cancelled;
        if (action === 1) review = 1 + await one(sectionsMenu, 'Rubrique à modifier');
        else if (action === 2) review = await one(['Choisir la méthode', toggle], 'Ressources') === 0 ? 3 : 7;
        else review = action === 4 ? 9 : 0;
      } else review = await one(['Terminer sans installation', ...sectionsMenu, toggle, 'Annuler', ...applyOption], 'Votre choix');
      if (review === 9) {
        const outcome = await runPlan(plan('init', target, result.method?.id ?? 'none'), readAnswer);
        if (outcome === 'blocked') return 1;
        if (outcome === 'cancelled' || !result.useBootstrap) return 0;
        try {
          console.log('OpenCode peut analyser ce projet et proposer un document de contexte. Vous pourrez le corriger avant toute écriture.');
          const manual = 'Afficher la commande manuelle';
          const later = 'Plus tard';
          const launch = 'Lancer OpenCode et analyser mon projet';
          const options = interactive ? [launch, manual, later] : [later, manual];
          const choice = options[await one(options, 'Votre prochaine action', options.indexOf(later))];
          if (choice === launch) return 'launch';
          if (choice === manual) return runBootstrap(target);
          console.log('Pour reprendre : ' + bootstrapResume(target));
        } catch (error) {
          if (error !== cancelled) throw error;
        }
        return 0;
      }
      if (review === 0) {
        console.log('Questionnaire terminé. Aucune modification.');
        return 0;
      }
      if (review === 8) throw cancelled;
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
    process.stdin.removeListener('end', interrupt);
    reader.close();
    bounded.destroy();
  }
}

function terminalText(line: string) {
  return line.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, '�');
}

export async function runToolbox(input: string) {
  console.log(paint('1;30;46', ' AI STARTER KIT ') + ' · Toolbox locale');
  const target = targetPath(input);
  try {
    const core = plan('doctor', target);
    // doctor cite des chemins locaux. Écarter aussi les contrôles Unicode du terminal.
    const diagnostic = core.blocked || core.installation.method ? core.text : core.text.split('\n', 1)[0]!;
    console.log(diagnostic.split('\n').map(terminalText).join('\n'));
    const diagnosticOnly = core.status === 'invalide : manifeste inconnu ou altéré';
    if (diagnosticOnly) console.log(paint('33', 'Mode diagnostic — installation suspendue.'));
    if (core.blocked && !diagnosticOnly) {
      console.log('Depuis la cible, examiner ai-kit doctor --target . et résoudre le problème avec le propriétaire.');
      return 1;
    }
    const facts = detectProjectFacts(target);
    for (const warning of facts.warnings) console.log(paint('33', 'À vérifier — ' + warning));
    const installed = !diagnosticOnly && core.state.manifest ? core.installation.method?.id ?? 'none' : null;
    const outcome = await questionnaire(target, facts, productionCatalog(), installed, diagnosticOnly);
    return outcome === 'launch' ? runBootstrap(target, true) : outcome;
  } catch (error) {
    console.error('Vérifiez le diagnostic depuis la cible avec ai-kit doctor --target .');
    if (error instanceof Error && !('code' in error)) {
      throw new Error(terminalText(error.message));
    }
    throw error;
  }
}
