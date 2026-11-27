const usage = `Usage depuis le clone
  node src/cli.ts --help
  node src/cli.ts catalog
  node src/cli.ts init --target CHEMIN [--dry-run]
  node src/cli.ts doctor --target CHEMIN
  node src/cli.ts uninstall --target CHEMIN [--dry-run]`;

function parseArgs(args: string[]) {
  const [op, ...options] = args;
  if (op !== 'init' && op !== 'uninstall' && op !== 'doctor') return;
  let target: string | undefined;
  let dry = false;
  for (let i = 0; i < options.length; i++) {
    if (options[i] === '--target' && !target) {
      target = options[++i];
      if (!target || target.startsWith('--')) return;
    } else if (options[i] === '--dry-run' && !dry && op !== 'doctor') dry = true;
    else return;
  }
  if (target) return { op, target, dry } as const;
}

async function confirmed() {
  let line = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) {
    const end = chunk.indexOf('\n');
    line += end < 0 ? chunk : chunk.slice(0, end);
    if (end >= 0) return line.replace(/\r$/, '') === 'oui';
    if (line.length > 4) return false;
  }
  return false;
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
  const preview = plan(options.op, targetPath(options.target));
  console.log(preview.text);
  if (preview.blocked) return 1;
  if (!preview.action || options.dry) return 0;
  if (preview.resource.mode === 'block') {
    const change = preview.action === 'install' ? 'l’ajout' : 'le retrait';
    process.stdout.write(`Confirmer ${change} du bloc dans AGENTS.md ? `);
  }
  process.stdout.write('Saisir oui pour confirmer [non] > ');
  if (!await confirmed()) {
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
  console.error('Opération refusée.', error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
