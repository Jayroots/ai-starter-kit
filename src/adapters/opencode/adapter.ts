import type { ApprovedMethod } from '../../catalog.ts';
import { observeProject } from './observe.ts';

export function openCodeReference(method: ApprovedMethod) {
  const {repository, commit} = method.upstream;
  return `${method.integration.package}@git+${repository}.git#${commit}`;
}

export function renderOpenCode(method: ApprovedMethod) {
  return {path: 'opencode.json', content: JSON.stringify({plugins: [openCodeReference(method)]}, null, 2) + '\n'};
}

export function manualRemovalOpenCode(method: ApprovedMethod) {
  return 'Si elle est présente, retirez manuellement de plugins la référence ' + openCodeReference(method) +
    '. La configuration personnelle peut continuer à charger le plugin après retrait du Core.' +
    (method.id === 'superpowers' ? ' OpenCode V2 documente aussi la règle ordonnée -superpowers, à vérifier sur votre version.' : '');
}

export function observeOpenCode(target: string, method: ApprovedMethod) {
  return observeProject(target, method, openCodeReference(method));
}
