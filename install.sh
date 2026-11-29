#!/bin/bash
set -eu
die() { echo "$*" >&2; exit 1; }
confirm() { local answer; read -r -p "$1 [oui/non] " answer && [[ $answer == oui ]]; }

clone=$(cd -- "$(dirname -- "$0")" && pwd -P)
bin=$HOME/.local/bin
launcher=$bin/ai-kit
managed=false
if [[ -e $launcher || -L $launcher ]]; then
  [[ -f $launcher && ! -L $launcher && -O $launcher ]] || die "Destination étrangère : $launcher"
  # Le dernier commentaire protège un lanceur modifié à la main.
  digest=$(sed '$d' "$launcher" | sha256sum)
  [[ $(sed -n '2p' "$launcher") == '# AI Starter Kit launcher v1' &&
     $(tail -n1 "$launcher") == "# sha256 $digest" ]] || die "Fichier étranger ou modifié : $launcher"
  managed=true
fi
if [[ $# == 1 && $1 == --uninstall ]]; then
  if $managed; then rm -- "$launcher"; fi
  exit 0
fi
[[ $# == 0 ]] || die 'Usage : ./install.sh [--uninstall]'
[[ :$PATH: == *":$bin:"* ]] || die "Ajoutez $bin au PATH de vos terminaux puis relancez ./install.sh."
compatible() {
  [[ -x $1 ]] && "$1" -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a===22 && b>=18 ? 0 : 1)'
}
runtime=$(type -P node || true)
if ! compatible "$runtime"; then
  runtime=''
  while IFS= read -r candidate; do
    if compatible "$candidate"; then runtime=$candidate; break; fi
  done < <(printf '%s\n' "${NVM_DIR:-$HOME/.nvm}"/versions/node/v22.*/bin/node | sort -Vr)
fi
[[ -n $runtime ]] || die 'Installez Node 22.20.0 (avec nvm : nvm install 22.20.0), puis relancez ./install.sh.'
runtime=$(realpath -- "$runtime")
echo "Runtime du kit : $runtime ($("$runtime" -v))"
cd -- "$clone"
if [[ ! -d node_modules ]]; then
  confirm 'Préparer les dépendances du clone avec npm ci (téléchargement possible) ?' || die 'Installation annulée.'
  PATH="$(dirname "$runtime"):$PATH" npm ci --omit=dev --ignore-scripts --no-audit --no-fund
fi
"$runtime" --input-type=module -e 'await import("@clack/prompts")' 2>/dev/null ||
  die 'Dépendances du clone incomplètes. Vérifiez votre installation npm puis relancez ./install.sh.'
mkdir -p -- "$bin"
tmp=$(mktemp "$bin/.ai-kit.XXXXXXXX")
trap 'rm -f -- "$tmp"' EXIT
{
  printf '%s\n' '#!/bin/bash' '# AI Starter Kit launcher v1'
  printf 'runtime=%q\ncli=%q\n' "$runtime" "$clone/src/cli.mjs"
  cat <<'LAUNCH'
if [[ ! -x $runtime || ! -f $cli ]]; then
  echo 'Runtime ou clone introuvable. Relancez ./install.sh depuis le clone stable.' >&2
  exit 1
fi
exec "$runtime" "$cli" "$@"
LAUNCH
} > "$tmp"
digest=$(sha256sum < "$tmp")
echo "# sha256 $digest" >> "$tmp"
chmod 755 "$tmp"
if ! $managed; then
  ln -T -- "$tmp" "$launcher"
elif ! cmp -s "$tmp" "$launcher"; then
  sed -n '3,4p' "$launcher"
  confirm "Remplacer ces anciens chemins par $runtime et $clone/src/cli.mjs ?" || die 'Installation annulée.'
  mv -T -- "$tmp" "$launcher"
fi
resolved=$(type -P ai-kit || true)
[[ $resolved == "$launcher" ]] || die "Lanceur installé dans $launcher mais $resolved est prioritaire. Vérifiez l’ordre du PATH."
echo "Commande disponible : $launcher"
