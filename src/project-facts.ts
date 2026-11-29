import { opendirSync } from 'node:fs';
import { join } from 'node:path';
import { inspectFile, stat } from './inspect-file.ts';
import { targetPath } from './paths.ts';

export type DetectedTechnology = { id: string; source: string; declaredVersion?: string };
export type ProjectFacts = {
  projectType: 'new' | 'existing' | 'unknown';
  technologies: DetectedTechnology[];
  warnings: string[];
};

export function detectProjectFacts(input: string): ProjectFacts {
  const root = targetPath(input);
  const technologies: DetectedTechnology[] = [];
  const warnings: string[] = [];
  function read(name: string) {
    const entry = inspectFile(join(root, name), 256 * 1024, false);
    if (entry && !entry.bytes) warnings.push(name + ' ignoré (taille ou liens multiples).');
    return entry?.bytes?.toString('utf8');
  }
  function add(id: string, source: string, version?: unknown) {
    // Une spécification de paquet peut aussi être une URL privée ou un chemin local.
    const safe = typeof version === 'string' && /^[0-9xX*~^<>=|. -]{1,80}$/.test(version);
    technologies.push(safe ? { id, source, declaredVersion: version } : { id, source });
  }
  const pkg = read('package.json');
  if (pkg !== undefined) {
    try {
      const data = JSON.parse(pkg);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error();
      add('nodejs', 'package.json', data.engines?.node);
      for (const [name,id] of [['react','react'],['vite','vite'],['@angular/core','angular'],['typescript','typescript']] as const) {
        const version = data.dependencies?.[name] ?? data.devDependencies?.[name];
        if (typeof version === 'string') add(id, 'package.json', version);
      }
    } catch {
      warnings.push('package.json invalide.');
    }
  }
  for (const [file,id] of [['tsconfig.json','typescript'],['angular.json','angular'],
    ['vite.config.ts','vite'],['vite.config.js','vite'],['index.js','javascript'],
    ['index.mjs','javascript'],['index.ts','typescript']] as const) {
    const marker = stat(join(root, file));
    if (!marker) continue;
    if (!marker.isFile()) throw new Error('Configuration liée ou non régulière : ' + file);
    add(id, file);
  }
  // Quelques entrées conventionnelles suffisent, sans descendre dans une arborescence liée.
  const source = stat(join(root, 'src'));
  if (source?.isDirectory()) {
    for (const [file,id] of [['main.jsx','javascript'], ['main.js','javascript'],
      ['main.tsx','typescript'], ['main.ts','typescript']] as const) {
      if (stat(join(root, 'src', file))?.isFile()) add(id, 'src/' + file);
    }
    if (stat(join(root, 'src/main'))?.isDirectory() && stat(join(root, 'src/main/java'))?.isDirectory()) {
      add('java', 'src/main/java');
    }
  }
  for (const file of ['pom.xml','build.gradle','build.gradle.kts']) {
    const content = read(file);
    if (content === undefined) continue;
    const maven = file === 'pom.xml';
    const declarations = maven ? content.replace(/<!--[\s\S]*?-->/g, '') :
      content.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
    if (maven && !/<project(?:\s[^>]*)?>[\s\S]*<\/project>/.test(declarations)) {
      warnings.push('pom.xml sans déclaration de projet reconnue.');
      continue;
    }
    add(maven ? 'maven' : 'gradle', file);
    const spring = maven ? /<groupId>\s*org\.springframework\.boot\s*<\/groupId>/.test(declarations) :
      /['"]org\.springframework\.boot(?:['"]|:spring-boot)/.test(declarations);
    if (spring) {
      // Une version voisine peut appartenir à un autre plugin ou à une dépendance.
      const parent = declarations.match(/<parent>([\s\S]*?)<\/parent>/)?.[1];
      const bootParent = parent && /<groupId>\s*org\.springframework\.boot\s*<\/groupId>/.test(parent)
        && /<artifactId>\s*spring-boot-starter-parent\s*<\/artifactId>/.test(parent);
      const version = maven
        ? (bootParent ? parent.match(/<version>\s*([^<]+?)\s*<\/version>/)?.[1] : undefined)
        : declarations.match(/\bid\s*\(?\s*['"]org\.springframework\.boot['"]\s*\)?\s*version\s*['"]([^'"]+)['"]/)?.[1];
      add('spring-boot', file, version);
    }
    if (/maven-compiler-plugin|['"]java(?:-library)?['"]/.test(declarations)) add('java', file);
  }
  let projectType: ProjectFacts['projectType'] = technologies.length ? 'existing' : 'new';
  if (!technologies.length) {
    const dir = opendirSync(root);
    try {
      let item;
      while ((item = dir.readSync())) {
        if (!['.git','.ai-starter-kit','AGENTS.md'].includes(item.name)) {
          projectType = 'unknown';
          break;
        }
      }
    } finally { dir.closeSync(); }
  }
  return { projectType, technologies, warnings };
}

export function technologies(facts: ProjectFacts) {
  const grouped = new Map<string, string[]>();
  for (const {id, source, declaredVersion} of facts.technologies) {
    const sources = grouped.get(id) ?? [];
    sources.push((declaredVersion ? declaredVersion + ' dans ' : '') + source);
    grouped.set(id, sources);
  }
  return [...grouped].map(([id, sources]) => ({id, label: id + ' — ' + sources.join(', ')}));
}
