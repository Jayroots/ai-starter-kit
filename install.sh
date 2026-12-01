#!/bin/bash
# Point d'entrée Linux, macOS et Git Bash. La logique commune vit dans install.mjs.
set -eu
source_path=${BASH_SOURCE[0]}
[[ $source_path == */* ]] || source_path=./$source_path
clone=$(CDPATH= cd -P -- "${source_path%/*}" && pwd -P)
run() { exec "$1" "$clone/install.mjs" "${@:2}"; }
if [[ -n ${AI_KIT_NODE:-} ]]; then
  case $AI_KIT_NODE in
    /*) run "$AI_KIT_NODE" "$@" ;;
    [a-zA-Z]:[\\/]*)
      if [[ $OSTYPE == msys* || $OSTYPE == cygwin* ]]; then
        run "$(/usr/bin/cygpath -au -- "$AI_KIT_NODE")" "$@"
      fi
      echo 'AI_KIT_NODE doit désigner un chemin absolu du système.' >&2; exit 1 ;;
    *) echo 'AI_KIT_NODE doit désigner un chemin absolu.' >&2; exit 1 ;;
  esac
fi
project=$(pwd -P)
try_node() {
  local candidate=$1 actual
  shift
  [[ $candidate == /* && -f $candidate && -x $candidate ]] || return 0
  actual=$(/usr/bin/realpath -- "$candidate") || return 0
  [[ $candidate != "$project/"* && $actual != "$project/"* ]] || return 0
  run "$actual" "$@"
}
IFS=: read -r -a dirs <<< "$PATH"
for dir in "${dirs[@]}"; do
  [[ $dir == /* ]] && try_node "$dir/node" "$@"
done
for candidate in "${NVM_DIR:-$HOME/.nvm}"/versions/node/{v22.*,v*}/bin/node; do
  try_node "$candidate" "$@"
done
echo 'Node introuvable. Installez Node 22.x à partir de 22.18.0 (22.20.0 recommandé) ou indiquez son chemin absolu avec AI_KIT_NODE.' >&2
exit 1
