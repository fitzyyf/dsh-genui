#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'EOF'
Usage: ./install.sh [profile]

Install dsh-genui into a DeepSeek Harness profile in offline mode.

Arguments:
  profile          Profile name to install into. Default: web
                   Common values: web, headless, desktop

Environment:
  DSH_BIN          Path to dsh executable. Default: dsh
  DSH_PROFILE      Profile name. Default: web

Examples:
  ./install.sh
  ./install.sh headless
  DSH_BIN=/usr/local/bin/dsh ./install.sh web
EOF
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  usage
  exit 0
fi

DSH_BIN="${DSH_BIN:-dsh}"
PROFILE="${1:-${DSH_PROFILE:-web}}"
PKG_TGZ=""
PKG_DIR="$(cd "$(dirname "$0")" && pwd)"

for candidate in "$PKG_DIR"/*.tgz "$PKG_DIR"/*.tar.gz; do
  if [[ -f "$candidate" ]]; then
    PKG_TGZ="$candidate"
    break
  fi
done

if [[ -z "$PKG_TGZ" ]]; then
  echo "error: no plugin tarball (*.tgz or *.tar.gz) found next to install.sh" >&2
  echo "hint: keep install.sh and the packaged plugin tarball in the same directory." >&2
  exit 1
fi

if [[ ! -x "$(command -v "$DSH_BIN" 2>/dev/null)" ]]; then
  echo "error: dsh not found. Set DSH_BIN or install DeepSeek Harness first." >&2
  exit 1
fi

echo "Installing dsh-genui from: $PKG_TGZ"
echo "Target profile: $PROFILE"
echo "Mode: offline"

"$DSH_BIN" plugin --profile "$PROFILE" add "$PKG_TGZ" --offline

echo
echo "Installed dsh-genui into profile '$PROFILE'."
echo "Restart DeepSeek Harness or start a new session/profile to load the plugin."
