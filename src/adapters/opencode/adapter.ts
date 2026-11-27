import type { ApprovedMethod } from '../../catalog.ts';

export function renderOpenCode(method: ApprovedMethod) {
  const {repository, commit} = method.upstream;
  const reference = `${method.integration.package}@git+${repository}.git#${commit}`;
  return {path: 'opencode.json', content: JSON.stringify({plugins: [reference]}, null, 2) + '\n'};
}
