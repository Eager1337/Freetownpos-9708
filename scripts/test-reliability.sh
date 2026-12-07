#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
test_dir="$(mktemp -d "${TMPDIR:-/tmp}/freetownpos-reliability.XXXXXX")"
cleanup() { rm -rf "$test_dir"; }
trap cleanup EXIT

export DATABASE_URL="file:${test_dir}/reliability.sqlite"
export DATABASE_AUTH_TOKEN=""

cd "$repo_root"
echo "Preparing isolated SQLite database: ${test_dir}/reliability.sqlite"
cd "$repo_root/packages/web"
bunx drizzle-kit push --config drizzle.config.ts
cd "$repo_root"
bun test packages/web/src/api/routes/auth.integration.test.ts
bun test packages/web/src/api/routes/sales.integration.test.ts
