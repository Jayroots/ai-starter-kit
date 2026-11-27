import {readFileSync} from 'node:fs';
import {descriptorDigest, type ApprovedMethod} from './catalog.ts';
import {renderOpenCode} from './adapters/opencode/adapter.ts';
import {digest, encode, file, recognize, renderResource, resourceEntry, resourceVariants, template, type Resource} from './resource.ts';

const kitVersion: string = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
const guidance = Buffer.from('- Réponds directement aux questions simples et traite les micro-corrections sans workflow formel. Pour une tâche complexe, applique la méthode Superpowers officielle. Respecte la demande explicite du développeur de travailler sans méthode.\n');

export type NativeChoice = 'none' | 'created' | 'manual';
export type Installation = {
  resource: Resource, record: Buffer, method: ApprovedMethod | undefined, native: NativeChoice
};

function instructions(method: ApprovedMethod | undefined, core: Buffer = template) {
  return method?.id === 'superpowers' ? Buffer.concat([core, guidance]) : core;
}

function validChoice(method: ApprovedMethod | undefined, choice: unknown): choice is NativeChoice {
  return method ? choice === 'created' || choice === 'manual' : choice === 'none';
}

function installation(resource: Resource, method: ApprovedMethod | undefined, native: NativeChoice): Installation {
  let nativeEntry;
  if (native === 'created' && method) {
    const {path, content} = renderOpenCode(method);
    nativeEntry = {path, mode: 'file', sha256: digest(Buffer.from(content)), source: `catalog/methods/${method.id}/descriptor.json`};
  }
  const entry = resourceEntry(resource);
  const record = encode({
    format: 3, kitVersion, state: 'installed', mode: resource.mode,
    method: method ? {id: method.id, ...method.upstream, descriptorSha256: descriptorDigest(method)} : {id: 'none'},
    native: method ? {choice: native, agent: method.integration.agent, configDialect: method.integration.configDialect} : {choice: native},
    resources: nativeEntry ? [entry, nativeEntry] : [entry],
    createdDirectories: ['.ai-starter-kit']
  });
  return {resource, record, method, native};
}

export function buildInstallation(personal: Buffer | null, method: ApprovedMethod | undefined, native: NativeChoice) {
  if (!validChoice(method, native)) throw new Error('Choix natif incompatible avec la méthode.');
  return installation(renderResource(personal, instructions(method)), method, native);
}

export function recognizeInstallation(record: Buffer, methods: readonly ApprovedMethod[]): Installation | undefined {
  if (record.length > 65536) return undefined;
  const legacy = recognize(record);
  if (legacy) return {resource: legacy, record: legacy.record, method: undefined, native: 'none'};

  // Les seules indications reprises de la cible servent à choisir un candidat.
  // Toute propriété, tout chemin et toute empreinte doivent correspondre octet pour octet.
  let doc;
  try {
    doc = JSON.parse(record.toString());
  } catch {
    return undefined;
  }
  if (doc?.format !== 3) return undefined;
  const id = doc.method?.id;
  const method = methods.find(candidate => candidate.id === id);
  const choice = doc.native?.choice;
  if ((!method && id !== 'none') || !validChoice(method, choice)) return undefined;
  // Les premiers v3 reprenaient le Core canonique du lot 02.
  for (const core of [template, file.bytes]) {
    for (const variant of resourceVariants(instructions(method, core))) {
      if (variant.mode !== doc.mode) continue;
      const candidate = installation(variant, method, choice);
      if (candidate.record.equals(record)) return candidate;
    }
  }
}
