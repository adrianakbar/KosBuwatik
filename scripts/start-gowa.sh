#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
GOWA_DIR="$ROOT_DIR/services/gowa"
BIN="$GOWA_DIR/linux-amd64"

if [[ ! -x "$BIN" ]]; then
  echo "Binary GOWA tidak ditemukan di $BIN"
  exit 1
fi

# Load .env.local if present
if [[ -f "$ROOT_DIR/.env.local" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env.local"
  set +a
fi

AUTH="${GOWA_BASIC_AUTH:-admin:changeme}"
PORT="${GOWA_PORT:-3001}"
HOST="${GOWA_HOST:-127.0.0.1}"

mkdir -p "$GOWA_DIR/storages" "$GOWA_DIR/statics"
cd "$GOWA_DIR"

echo "Menjalankan GOWA di http://${HOST}:${PORT} (OS: Kos Buwatik)"
exec "$BIN" rest \
  --host="$HOST" \
  --port="$PORT" \
  --basic-auth="$AUTH" \
  --os="Kos Buwatik"
