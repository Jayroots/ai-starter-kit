const usage = `Usage depuis le clone
  node src/cli.ts --help
  node src/cli.ts catalog
  node src/cli.ts init --target CHEMIN [--method ID|none] [--dry-run]
  node src/cli.ts doctor --target CHEMIN
  node src/cli.ts uninstall --target CHEMIN [--dry-run]

Sans --method, init conserve la sélection installée. Sur cible neuve, le défaut est none.
Consulter catalog pour les méthodes approuvées. Un changement demande un retrait confirmé.`;

function parseArgs(args: string[]) {
  const [op, ...options] = args;
  if (op !== 'init' && op !== 'uninstall' && op !== 'doctor') return;
  let target: string | undefined;
  let dry = false;
  let method: string | undefined;
  for (let i = 0; i < options.length; i++) {
    if (options[i] === '--target' && !target) {
      target = options[++i];
      if (!target || target.startsWith('--')) return;
    } else if (op === 'init' && options[i] === '--method' && method === undefined) {
      method = options[++i];
      if (!method || method.startsWith('--')) return;
    } else if (options[i] === '--dry-run' && !dry && op !== 'doctor') dry = true;
    else return;
  }
  if (target) return { op, target, dry, method } as const;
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
  const { apply, plan } = await import('./installer.ts');
  const { targetPath } = await import('./paths.ts');
  const preview = plan(options.op, targetPath(options.target), options.method);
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
  console.log('Opération terminée.');
  return 0;
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  const detail = error instanceof Error && !('code' in error) ? error.message : 'Cible ou distribution inaccessible.';
  console.error('Opération refusée.', detail);
  process.exitCode = 1;
}
