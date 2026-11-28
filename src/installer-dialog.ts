import { apply, type plan } from './installer.ts';

export async function runPlan(preview: ReturnType<typeof plan>, readAnswer: () => Promise<string | void>, dry = false) {
  console.log(preview.text);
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
  process.stdout.write('Saisir oui pour confirmer [non] > ');
  const accepted = await readAnswer() === 'oui';
  if (!accepted) {
    console.log('Opération annulée.');
    return 'cancelled';
  }
  try {
    apply(preview);
  } catch (error) {
    console.error('Application interrompue. Consulter doctor avant toute nouvelle tentative.');
    throw error;
  }
  const summary = [];
  const install = preview.action === 'install';
  if (preview.resource.mode === 'block') summary.push('AGENTS.md modifié (texte personnel conservé)');
  else summary.push(install ? 'AGENTS.md créé' : 'AGENTS.md retiré');
  summary.push(install ? 'manifeste créé' : 'manifeste retiré');
  if (preview.installation.native === 'created') summary.push(install ? 'opencode.json créé' : 'opencode.json retiré');
  if (preview.installation.native === 'manual') summary.push('configuration personnelle conservée');
  console.log((install ? 'Installation terminée. ' : 'Retrait terminé. ') + summary.join(', ') + '.');
  if (preview.action === 'install') {
    console.log('Ouvrir un terminal dans la cible indiquée pour lancer votre assistant.'
      + (preview.installation.method ? ' Pour OpenCode, exécuter opencode après vérification de la configuration.' : ''));
  }
  return 'done';
}
