#!/usr/bin/env bash
# Cloudflare Pages のビルドコマンド。成果物は apps/symbol-editor/dist に出力する。
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

# Cloudflare Pages には proto がないため、.prototools のバージョンを npx で用意する
tool_version() {
  local version
  version=$(sed -nE "s/^$1 *= *\"([^\"]+)\".*/\1/p" .prototools)
  if [[ -z "$version" ]]; then
    echo "$1 version not found in .prototools" >&2
    return 1
  fi
  echo "$version"
}

node_version=$(tool_version node)
pnpm_version=$(tool_version pnpm)

cd apps/symbol-editor
npx --yes --package="node@$node_version" --package="pnpm@$pnpm_version" -c '
  set -e
  echo "node $(node --version), pnpm $(pnpm --version)"
  pnpm install --frozen-lockfile
  pnpm build
'
