#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

# Automatic startup migrations must only target the local Compose database.
export DATABASE_URL=""
bun run db:up
trap 'bun run db:down' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

bun run db:generate
bun run db:migrate
bun run dev:apps
