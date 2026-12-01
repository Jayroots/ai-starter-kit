#!/bin/bash
# Point d'entrée Linux, macOS et Git Bash. La logique commune vit dans install.mjs.
set -eu
clone=$(cd -- "$(dirname -- "$0")" && pwd -P)
run() { exec "$1" "$clone/install.mjs" "${@:2}"; }
if [[ -n ${AI_KIT_NODE:-} ]]; then
  run "$AI_KIT_NODE" "$@"
fi
if command -v node >/dev/null 2>&1; then
  run "$(command -v node)" "$@"
fi
for candidate in "${NVM_DIR:-$HOME/.nvm}"/versions/node/v22.*/bin/node; do
  if [[ -x $candidate ]]; then
    run "$candidate" "$@"
  fi
done
# --uninstall fonctionne avec n'importe quel Node : repli sur toute version installée.
for candidate in "${NVM_DIR:-$HOME/.nvm}"/versions/node/v*/bin/node; do
  if [[ -x $candidate ]]; then
    run "$candidate" "$@"
  fi
done
echo "Node introuvable. Installez Node 22.x depuis https://nodejs.org (22.20.0 recommandé)" >&2
echo "ou avec nvm (nvm install 22.20.0), puis relancez ./install.sh." >&2
exit 1
