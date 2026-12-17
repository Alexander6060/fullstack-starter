#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
COMPOSE_PROJECT_NAME=${COMPOSE_PROJECT_NAME:-$(node -p 'require("./package.json").name')}
export COMPOSE_PROJECT_NAME

# Compose manages the service itself. Its clients need a host connection URL.
if [[ "$1" != docker && -z "${DATABASE_URL:-}" ]]; then
  DATABASE_URL=$(node scripts/database-url.mjs)
  export DATABASE_URL
fi

exec "$@"
