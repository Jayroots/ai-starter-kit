import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isUtf8 } from 'node:buffer';

export const template = readFileSync(new URL('../templates/AGENTS.md', import.meta.url));
const source = 'templates/AGENTS.md';
const path = 'AGENTS.md';
const begin = '<!-- BEGIN AI STARTER KIT -->';
const end = '<!-- END AI STARTER KIT -->';
const bom = Buffer.from([0xef, 0xbb, 0xbf]);
export const digest = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
export const encode = (value: object) => Buffer.from(JSON.stringify(value, null, 2) + '\n');

type Separator = boolean | 'after-CR';

function fileResource(bytes: Buffer) {
  return { mode: 'file' as const, bytes, hash: digest(bytes) };
}

function block(contents: Buffer, eol: 'LF' | 'CRLF', separator: Separator) {
  const newline = eol === 'LF' ? '\n' : '\r\n';
  const body = contents.subarray(contents.indexOf(10) + 1).toString();
  const text = (separator ? '\n' : '') + begin + '\n## AI Starter Kit\n' + body + end + '\n';
  const bytes = Buffer.from(text.replaceAll('\n', newline));
  return { mode: 'block' as const, eol, separator, bytes, hash: digest(bytes) };
}

export type Resource = ReturnType<typeof fileResource> | ReturnType<typeof block>;

export function resourceVariants(contents: Buffer): Resource[] {
  const blocks = (['LF', 'CRLF'] as const).flatMap(eol => [block(contents, eol, false), block(contents, eol, true)]);
  return [fileResource(contents), ...blocks, block(contents, 'LF', 'after-CR')];
}

export function resourceEntry(resource: Resource) {
  const entry = { path, sha256: resource.hash, source };
  return resource.mode === 'file' ? entry : { ...entry, eol: resource.eol, separator: resource.separator };
}

// Octets publiés en 0.1.0, indépendants du template courant et des fixtures de recette.
const lot01 = Buffer.from(`# Instructions du projet

- Respecter les conventions locales et le périmètre demandé.
- Protéger les secrets et les données du projet.
- Obtenir un accord explicite avant une opération sensible ou irréversible.
- Vérifier les résultats avant d’annoncer la fin du travail.
- Signaler les limites rencontrées et les vérifications non effectuées.
`);
const lot02 = Buffer.from(lot01.toString() +
  '- Pour une question simple et fermée, répondre brièvement par oui ou non lorsque cela est possible. Ajouter uniquement les nuances indispensables et proposer des précisions si nécessaire. Adapter la longueur de la réponse à la complexité de la demande.\n');

function historicalRecord<R extends Resource>(resource: R, format: 1 | 2) {
  const record = encode({ format, kitVersion: '0.1.0', state: 'installed',
    ...(format === 2 ? { mode: resource.mode } : {}), resources: [resourceEntry(resource)] });
  return { ...resource, record };
}

export const file = historicalRecord(fileResource(lot02), 2);
const known = [historicalRecord(fileResource(lot01), 1),
  ...resourceVariants(lot02).map(resource => historicalRecord(resource, 2))];
export const recognize = (record: Buffer) =>
  record.length <= 4096 ? known.find(item => item.record.equals(record)) : undefined;

export function textIssue(bytes: Buffer) {
  if (!isUtf8(bytes)) return 'encodage UTF-8 invalide';
  if (/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(bytes.toString())) return 'contenu binaire ou caractère de contrôle';
}

function markers(bytes: Buffer) {
  // Compter aussi les formes incomplètes / non canoniques et les exemples Markdown.
  return bytes.toString().match(/<!--[ \t]*(?:BEGIN|END)[ \t]+AI[ \t]+STARTER[ \t]+KIT\b/gi) ?? [];
}
export const hasMarker = (bytes: Buffer) => markers(bytes).length > 0;

function addedBlock(bytes: Buffer, contents: Buffer) {
  const text = bytes.toString();
  const onlyCRLF = text.includes('\r\n') && !/[\r\n]/.test(text.replaceAll('\r\n', ''));
  const separator = bytes.length > 0 && !bytes.equals(bom) && bytes.at(-1) !== 10;
  return block(contents, onlyCRLF ? 'CRLF' : 'LF', bytes.at(-1) === 13 ? 'after-CR' : separator);
}

export function renderResource(personal: Buffer | null, contents: Buffer): Resource {
  return personal === null ? fileResource(contents) : addedBlock(personal, contents);
}

export const addition = (bytes: Buffer) => historicalRecord(addedBlock(bytes, lot02), 2);

export function locate(bytes: Buffer, resource: ReturnType<typeof block>) {
  const found = markers(bytes);
  if (!found.length) return { issue: 'bloc manquant' } as const;
  const start = bytes.indexOf(begin);
  if (found.length !== 2 || start < 0 || bytes.indexOf(end) <= start) {
    return { issue: 'marqueurs dupliqués ou malformés' } as const;
  }
  const offset = bytes.indexOf(resource.bytes);
  if (offset < 0) return { issue: 'bloc divergent (contenu ou séparateurs)' } as const;
  // Un LF précédé d'un nouveau CR pourrait appartenir à un séparateur réécrit en CRLF.
  if (resource.eol === 'LF' && resource.separator &&
      (bytes[offset - 1] === 13) !== (resource.separator === 'after-CR')) {
    return { issue: 'bloc divergent (séparateur initial ambigu)' } as const;
  }
  if (!resource.separator && offset > 0 && bytes[offset - 1] !== 10 && !bytes.subarray(0, offset).equals(bom)) {
    return { issue: 'marqueur de début malformé (ligne non dédiée)' } as const;
  }
  return { offset } as const;
}

// Diff de plages d'octets. Chaque ligne JSON rend LF/CRLF et les blancs visibles.
export function byteDiff(offset: number, bytes: Buffer, add: boolean, before: Buffer) {
  const lines = bytes.toString().match(/[^\n]*\n/g)!;
  const eof = before.length && before.at(-1) !== 10 ? 'sans fin de ligne finale' : before.length ? 'avec fin de ligne finale' : 'vide';
  return [`AGENTS.md, octet ${offset} (base 0), ${add ? 'ajout' : 'retrait'} de ${bytes.length} octets. Fichier avant opération : ${eof}.`,
    ...lines.map(line => (add ? '+ ' : '- ') + JSON.stringify(line))].join('\n');
}
