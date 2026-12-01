#!/bin/sh
# Cloud sessions: Ubuntu ships ffmpeg 6.1, but mux.sh needs 7+. Install ffmpeg+ffprobe from conda-forge
# (resolved by py-rattler from PyPI, no root) into ~/.cache/lemo-ffmpeg and put it first on PATH.
# Idempotent: a no-op when PATH already has ffmpeg 7+. Usage: sh tools/ensure-ffmpeg.sh
set -e
ver() { "$1" -version 2>/dev/null | sed -n '1s/^[a-z]* version n\{0,1\}\([0-9][0-9]*\)\..*/\1/p'; }
PREFIX=${LEMO_FFMPEG_PREFIX:-$HOME/.cache/lemo-ffmpeg}
v=$(ver ffmpeg || true); [ -z "$v" ] || [ "$v" -lt 7 ] || exit 0
pv=$(ver "$PREFIX/bin/ffmpeg" || true)
if [ "${pv:-0}" -lt 7 ] || [ ! -x "$PREFIX/bin/ffprobe" ]; then
  command -v uv >/dev/null || { echo "ensure-ffmpeg: uv is needed" >&2; exit 1; }
  echo "ensure-ffmpeg: installing ffmpeg 7+ from conda-forge into $PREFIX" >&2
  uv run --quiet --no-project --with py-rattler python - "$PREFIX" <<'PY' >&2
import asyncio, sys
from rattler import solve, install, VirtualPackage
async def main():
    recs = await solve(["conda-forge"], ["ffmpeg >=7"], platforms=["linux-64", "noarch"], virtual_packages=VirtualPackage.detect())
    await install(recs, target_prefix=sys.argv[1])
asyncio.run(main())
PY
fi
# later steps in this session: Claude Code's env file, else symlinks ahead of /usr/bin
if [ -n "$CLAUDE_ENV_FILE" ]; then echo "export PATH=\"$PREFIX/bin:\$PATH\"" >> "$CLAUDE_ENV_FILE"
else mkdir -p /usr/local/bin && ln -sf "$PREFIX/bin/ffmpeg" "$PREFIX/bin/ffprobe" /usr/local/bin/; fi
