#!/usr/bin/env node
const usage = `Usage : ai-kit depuis le projet
  ai-kit catalog
  ai-kit toolbox [--target CHEMIN]
  ai-kit bootstrap [--target CHEMIN] [--launch]
  ai-kit init [--target CHEMIN] [--method ID|none] [--dry-run] [--verbose]
  ai-kit doctor [--target CHEMIN] [--verbose]
  ai-kit uninstall [--target CHEMIN] [--dry-run] [--verbose]

bootstrap prépare la session en lecture seule. --launch ouvre OpenCode dans la cible.
Sans --target, la cible est le répertoire courant.
Sans --method, init conserve la sélection installée. Sur une cible neuve, init installe le Core seul (méthode none).
Consulter catalog pour les méthodes approuvées. Un changement demande un retrait confirmé.`;

function parseArgs(args: string[]) {
  const [op, ...options] = args;
  if (op !== 'init' && op !== 'uninstall' && op !== 'doctor' && op !== 'bootstrap' && op !== 'toolbox') return;
  let target: string | undefined;
  let launch = false;
  let dry = false;
  let verbose = false;
  let method: string | undefined;
  for (let i = 0; i < options.length; i++) {
    if (options[i] === '--target' && !target) {
      target = options[++i];
      if (!target || target.startsWith('--')) throw new SyntaxError('Chemin manquant après --target.');
    } else if (op === 'init' && options[i] === '--method' && method === undefined) {
      method = options[++i];
      if (!method || method.startsWith('--')) return;
    } else if (op === 'bootstrap' && options[i] === '--launch' && !launch) launch = true;
    else if (options[i] === '--dry-run' && !dry && (op === 'init' || op === 'uninstall')) dry = true;
    else if (options[i] === '--verbose' && !verbose && op !== 'bootstrap' && op !== 'toolbox') verbose = true;
    else throw new SyntaxError(`Option inconnue, répétée ou incompatible : ${JSON.stringify(options[i])}`);
  }
  return { op, target: target ?? '.', dry, method, verbose, launch } as const;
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
  let options;
  try {
    options = parseArgs(args);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    console.error(error.message, usage);
    return 2;
  }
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
    return runBootstrap(target, options.launch);
  }
  const { plan } = await import('./installer.ts');
  const { runPlan } = await import('./installer-dialog.ts');
  const preview = plan(options.op, target, options.method, options.verbose, options.verbose || options.dry);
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
