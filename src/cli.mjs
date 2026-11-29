#!/usr/bin/env node
const [major, minor] = process.versions.node.split('.').map(Number);
if (major !== 22 || minor < 18) {
  console.error(`Node ${process.versions.node} détecté. Activez Node 22.x à partir de 22.18.0 puis relancez ai-kit.`);
  process.exitCode = 1;
} else {
  await import('./cli.ts');
}
