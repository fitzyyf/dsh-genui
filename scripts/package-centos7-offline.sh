#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

PKG_NAME="dsh-genui"
PKG_VERSION="$(node -p "require('./package.json').version")"
RELEASE_DIR="release"
STAGE_DIR="$RELEASE_DIR/${PKG_NAME}-${PKG_VERSION}-centos7-offline"
PKG_TGZ="${PKG_NAME}-${PKG_VERSION}.tgz"
OUT_TGZ="$RELEASE_DIR/${PKG_NAME}-${PKG_VERSION}-centos7-offline.tar.gz"

rm -rf "$STAGE_DIR"
mkdir -p "$STAGE_DIR"

echo "==> typecheck"
npm run typecheck

echo "==> build bundle"
npm run build

echo "==> pack plugin tarball"
rm -f "$PKG_TGZ"
npm pack --pack-destination "$ROOT_DIR" >/dev/null

cp "$PKG_TGZ" "$STAGE_DIR/"
cp packaging/centos7/install.sh "$STAGE_DIR/install.sh"
cp packaging/centos7/README.md "$STAGE_DIR/README.md"
cp packaging/centos7/帮助手册.md "$STAGE_DIR/帮助手册.md"

(
  cd "$STAGE_DIR"
  shasum -a 256 "$PKG_TGZ" install.sh README.md 帮助手册.md > SHA256SUMS
)

tar -czf "$OUT_TGZ" -C "$RELEASE_DIR" "$(basename "$STAGE_DIR")"
rm -rf "$STAGE_DIR"

echo
echo "Built offline package:"
echo "  $OUT_TGZ"
