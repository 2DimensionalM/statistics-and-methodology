#!/bin/zsh
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
PORT="${1:-8787}"
LAN_IP="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo '127.0.0.1')"

echo "Starting Stat Studio on port ${PORT}..."
echo "  Mac:   http://127.0.0.1:${PORT}"
echo "  Phone: http://${LAN_IP}:${PORT}"
exec python3 "${DIR}/server.py" "${PORT}"
