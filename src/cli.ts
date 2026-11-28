#!/usr/bin/env node
const usage = `Usage : ai-kit depuis le projet
  ai-kit catalog
  ai-kit toolbox --target .
  ai-kit bootstrap --target .
  ai-kit init --target . [--method ID|none] [--dry-run] [--verbose]
  ai-kit doctor --target . [--verbose]
  ai-kit uninstall --target . [--dry-run] [--verbose]

Depuis le clone
  node src/cli.ts --help
  node src/cli.ts catalog
  node src/cli.ts toolbox --target CHEMIN
  node src/cli.ts init --target CHEMIN [--method ID|none] [--dry-run] [--verbose]
  node src/cli.ts doctor --target CHEMIN [--verbose]
  node src/cli.ts uninstall --target CHEMIN [--dry-run] [--verbose]

Sans --method, init conserve la sélection installée. Sur cible neuve, le défaut est none.
Consulter catalog pour les méthodes approuvées. Un changement demande un retrait confirmé.`;

function parseArgs(args: string[]) {
  const [op, ...options] = args;
  if (op !== 'init' && op !== 'uninstall' && op !== 'doctor' && op !== 'bootstrap' && op !== 'toolbox') return;
  let target: string | undefined;
  let dry = false;
  let verbose = false;
  let method: string | undefined;
  for (let i = 0; i < options.length; i++) {
    if (options[i] === '--target' && !target) {
      target = options[++i];
      if (!target || target.startsWith('--')) return;
    } else if (op === 'init' && options[i] === '--method' && method === undefined) {
      method = options[++i];
      if (!method || method.startsWith('--')) return;
    } else if (options[i] === '--dry-run' && !dry && (op === 'init' || op === 'uninstall')) dry = true;
    else if (options[i] === '--verbose' && !verbose && op !== 'bootstrap' && op !== 'toolbox') verbose = true;
    else return;
  }
  if (target) return { op, target, dry, method, verbose } as const;
}

async function* answers() {
  let line = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) {
    for (const char of chunk) {
      if (char === '\n') {
        yield line.replace(/\r$/, '');
        line = '';
      } else {
        line += char;
        if (line.length > 8) return;
      }
    }
  }
}

async function main(args: string[]) {
  if (args.length === 1 && args[0] === '--help') {
    console.log(usage);
    return 0;
  }
  if (args.length === 1 && args[0] === 'catalog') {
    const { formatCatalog, productionCatalog } = await import('./catalog.ts').catch(() => {
      throw new Error('Catalogue de distribution illisible.');
    });
    console.log(formatCatalog(productionCatalog()));
    return 0;
  }
  const options = parseArgs(args);
  if (!options) {
    console.error(usage);
    return 2;
  }
  if (options.op === 'toolbox') {
    const { runToolbox } = await import('./toolbox.ts');
    return runToolbox(options.target);
  }
  const { apply, plan } = await import('./installer.ts');
  const { targetPath } = await import('./paths.ts');
  if (options.op === 'bootstrap') {
    const target = targetPath(options.target);
    const core = plan('doctor', target);
    if (core.blocked || !core.state.manifest) {
      console.log(core.text);
      if (!core.blocked) console.log('Installer le Core dans la cible avec ai-kit init --target .');
      return 1;
    }
    const { bootstrapSummary } = await import('./bootstrap.ts');
    console.log(bootstrapSummary(target));
    return 0;
  }
  const preview = plan(options.op, targetPath(options.target), options.method, options.verbose);
  console.log(preview.text);
  if (preview.blocked) return 1;
  if (!preview.action || options.dry) return 0;
  const input = answers();
  if (preview.manualConsent) {
    process.stdout.write('Accepter le raccordement manuel, configuration personnelle conservée ? Saisir manuel [non] > ');
    if ((await input.next()).value !== 'manuel') {
      console.log('Opération annulée.');
      await input.return();
      return 0;
    }
  }
  if (preview.resource.mode === 'block') {
    const change = preview.action === 'install' ? 'l’ajout' : 'le retrait';
    process.stdout.write(`Confirmer ${change} du bloc dans AGENTS.md ? `);
  }
  process.stdout.write('Saisir oui pour confirmer [non] > ');
  const accepted = (await input.next()).value === 'oui';
  await input.return();
  if (!accepted) {
    console.log('Opération annulée.');
    return 0;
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
  return 0;
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  let detail = 'Cible ou distribution inaccessible.';
  if (error instanceof Error) {
    if (!('code' in error)) detail = error.message;
    else if (error.code === 'EACCES' || error.code === 'EPERM') {
      detail = 'Accès refusé. Vérifier les droits de la cible et de ses répertoires parents.';
    } else if (error.code === 'ENOENT') detail = 'Cible ou ressource introuvable. Vérifier le chemin.';
  }
  console.error('Opération refusée.', detail);
  process.exitCode = 1;
}
