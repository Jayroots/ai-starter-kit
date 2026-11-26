import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isUtf8 } from 'node:buffer';

export const template = readFileSync(new URL('../templates/AGENTS.md', import.meta.url));
const kitVersion = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
const source = 'templates/AGENTS.md';
const path = 'AGENTS.md';
const begin = '<!-- BEGIN AI STARTER KIT -->';
const end = '<!-- END AI STARTER KIT -->';
const bom = Buffer.from([0xef, 0xbb, 0xbf]);
const historicalHash = '44d775f1ff4d21188a9f8cf7015a1b5351b5dda2dd2bbd99d86bc1c41b0b73df';
export const digest = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
const encode = (value: object) => Buffer.from(JSON.stringify(value, null, 2) + '\n');

const historical = {
  mode: 'file' as const, hash: historicalHash,
  record: encode({ format: 1, kitVersion: '0.1.0', state: 'installed',
    resources: [{ path, sha256: historicalHash, source }] })
};
export const file = {
  mode: 'file' as const, hash: digest(template),
  record: encode({ format: 2, kitVersion, state: 'installed', mode: 'file',
    resources: [{ path, sha256: digest(template), source }] })
};

type Separator = boolean | 'after-CR';
function block(eol: 'LF' | 'CRLF', separator: Separator) {
  const newline = eol === 'LF' ? '\n' : '\r\n';
  const body = template.subarray(template.indexOf(10) + 1).toString();
  const text = (separator ? '\n' : '') + begin + '\n## AI Starter Kit\n' + body + end + '\n';
  const bytes = Buffer.from(text.replaceAll('\n', newline));
  const record = encode({ format: 2, kitVersion, state: 'installed', mode: 'block',
    resources: [{ path, sha256: digest(bytes), source, eol, separator }] });
  return { mode: 'block' as const, eol, separator, bytes, record };
}

const blocks = (['LF', 'CRLF'] as const).flatMap(eol => [block(eol, false), block(eol, true)]);
const known = [historical, file, ...blocks, block('LF', 'after-CR')];
export const recognize = (record: Buffer) => known.find(item => item.record.equals(record));

export function textIssue(bytes: Buffer) {
  if (!isUtf8(bytes)) return 'encodage UTF-8 invalide';
  if (/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(bytes.toString())) return 'contenu binaire ou caractère de contrôle';
}

function markers(bytes: Buffer) {
  // Compter aussi les formes incomplètes / non canoniques et les exemples Markdown.
  return bytes.toString().match(/<!--[ \t]*(?:BEGIN|END)[ \t]+AI[ \t]+STARTER[ \t]+KIT\b/gi) ?? [];
}
export const hasMarker = (bytes: Buffer) => markers(bytes).length > 0;

export function addition(bytes: Buffer) {
  const text = bytes.toString();
  const onlyCRLF = text.includes('\r\n') && !/[\r\n]/.test(text.replaceAll('\r\n', ''));
  const separator = bytes.length > 0 && !bytes.equals(bom) && bytes.at(-1) !== 10;
  return block(onlyCRLF ? 'CRLF' : 'LF', bytes.at(-1) === 13 ? 'after-CR' : separator);
}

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
