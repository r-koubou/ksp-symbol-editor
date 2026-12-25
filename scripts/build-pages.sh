#!/usr/bin/env bash
# Cloudflare Pages のビルドコマンド。成果物は apps/symbol-editor/dist に出力する。
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

# Pages には proto がないため、.prototools に書かれた版をインストールする
proto_version=$(sed -nE 's/^proto *= *"([^"]+)".*/\1/p' .prototools)
if [[ ! "$proto_version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo ".prototools must pin proto to an exact version" >&2
  exit 1
fi

export PROTO_HOME="${PROTO_HOME:-$HOME/.proto}"
archive=proto_cli-x86_64-unknown-linux-gnu.tar.xz
release_url="https://github.com/moonrepo/proto/releases/download/v$proto_version"
work_dir=$(mktemp -d)
trap 'rm -rf "$work_dir"' EXIT

(
  cd "$work_dir"
  curl -fsSL --retry 3 --remote-name-all \
    "$release_url/$archive" "$release_url/$archive.sha256"
  sha256sum --check "$archive.sha256"
  tar -xJf "$archive" --strip-components=1
)
mkdir -p "$PROTO_HOME/bin"
install -m 755 "$work_dir/proto" "$work_dir/proto-shim" "$PROTO_HOME/bin/"
export PATH="$PROTO_HOME/shims:$PROTO_HOME/bin:$PATH"

# .prototools に書かれた版の Node.js と pnpm をインストールする
proto install --yes

cd apps/symbol-editor
echo "node $(node --version), pnpm $(pnpm --version)"
pnpm install --frozen-lockfile
pnpm build
