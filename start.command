#!/bin/sh
cd "$(dirname "$0")" || exit 1
if command -v node >/dev/null 2>&1; then
  exec node scripts/server.cjs --open
else
  printf '%s\n' 'Cần cài Node.js để khởi động trình chiếu 3D.' >&2
  exit 1
fi
