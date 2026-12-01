import { apply, type plan } from './installer.ts';

import { style } from './ui.ts';

export async function runPlan(preview: ReturnType<typeof plan>, readAnswer: () => Promise<string | void>, dry = false) {
  if (preview.action && !preview.blocked) console.log(style('title', preview.action === 'install' ? 'Aperçu de l’installation' : 'Aperçu du retrait'));
  console.log(preview.blocked ? style('warning', preview.text) : preview.text);
  if (preview.blocked) return 'blocked';
  if (!preview.action || dry) return 'done';
  if (preview.manualConsent) {
    process.stdout.write('Accepter le raccordement manuel, configuration personnelle conservée ? Saisir manuel [non] > ');
    if (await readAnswer() !== 'manuel') {
      console.log('Opération annulée.');
      return 'cancelled';
    }
  }
  if (preview.resource.mode === 'block') {
    const change = preview.action === 'install' ? 'l’ajout' : 'le retrait';
    process.stdout.write(`Confirmer ${change} du bloc dans AGENTS.md ? `);
  }
  const canInspect = preview.resource.mode === 'file' && preview.action === 'install';
  if (canInspect) console.log('Contenu exact de AGENTS.md · saisir « détail » pour le lire.');
  process.stdout.write('Saisir oui pour confirmer [non] > ');
  let answer = await readAnswer();
  while (canInspect && answer === 'détail') {
    console.log(preview.resource.bytes.toString());
    process.stdout.write('Saisir oui pour confirmer [non] > ');
    answer = await readAnswer();
  }
  const accepted = answer?.toLowerCase() === 'oui';
  if (!accepted) {
    console.log('Opération annulée.');
    return 'cancelled';
  }
  try {
    apply(preview);
  } catch (error) {
    console.error(style('warning', 'Application interrompue. Consulter doctor avant toute nouvelle tentative.'));
    throw error;
  }
  const summary = [];
  const install = preview.action === 'install';
  if (preview.resource.mode === 'block') summary.push('AGENTS.md modifié (texte personnel conservé)');
  else summary.push(install ? 'AGENTS.md créé' : 'AGENTS.md retiré');
  summary.push(install ? 'manifeste créé' : 'manifeste retiré');
  if (preview.installation.native === 'created') summary.push(install ? 'opencode.json créé' : 'opencode.json retiré');
  if (preview.installation.native === 'manual') summary.push('configuration personnelle conservée');
  console.log(style('success', (install ? 'Installation terminée. ' : 'Retrait terminé. ') + summary.join(', ') + '.'));
  if (preview.action === 'install') {
    console.log('Vous pouvez lancer votre assistant depuis la cible.'
      + (preview.installation.method ? ' Pour OpenCode, exécuter opencode après vérification de la configuration.' : ''));
  }
  return 'done';
}
