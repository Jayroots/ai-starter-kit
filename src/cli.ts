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
  const { targetPath } = await import('./paths.ts');
  const target = targetPath(options.target);
  if (options.op === 'bootstrap') {
    const { runBootstrap } = await import('./bootstrap.ts');
    return runBootstrap(target);
  }
  const { plan } = await import('./installer.ts');
  const { runPlan } = await import('./installer-dialog.ts');
  const preview = plan(options.op, target, options.method, options.verbose);
  const input = answers();
  try {
    const result = await runPlan(preview, async () => (await input.next()).value, options.dry);
    return result === 'blocked' ? 1 : 0;
  } finally { await input.return(); }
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
