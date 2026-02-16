#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

if [ -s "$HOME/.nvm/nvm.sh" ]; then
  # Prefer Node 20+ when available.
  # shellcheck source=/dev/null
  . "$HOME/.nvm/nvm.sh"
  nvm use 20 >/dev/null 2>&1 || true
fi

DEFAULT_DATABASE_URL="postgresql://lifequest:lifequest@127.0.0.1:5433/lifequest"

# If DATABASE_URL is missing or still using placeholder tokens, use local Docker Postgres.
case "${DATABASE_URL:-}" in
  ""|*HOST*|*USER*|*PASSWORD*|*DBNAME*)
    export DATABASE_URL="$DEFAULT_DATABASE_URL"
    ;;
esac

export PORT="${PORT:-5001}"
export SESSION_SECRET="${SESSION_SECRET:-dev-lifequest-secret}"

npm run dev
