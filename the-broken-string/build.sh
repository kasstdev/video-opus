#!/bin/sh
# One-command rebuild for The Broken String (Ukiyo-e, 50.0 s, 24 fps, 1920x1080)
# Usage: LIB=/path/to/lemo-opuscar sh build.sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HOME/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "Set LIB to your Lemo-Opuscar checkout path"; exit 1; }

cd "$LIB"
"$LIB/.venv/bin/python" core/audio/sampler.py --need "$HERE/score.py"
node core/render/events.mjs "$HERE"
node core/render/readcheck.mjs "$HERE"
node core/render/still.mjs "$HERE" 0 --q "poster=1" --prefix poster_ --out "$HERE/out"
cp "$HERE/out/poster_0.jpg" "$HERE/poster.jpg"
node core/render/video.mjs "$HERE" --fps 24 --workers 3 --out "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" "$HERE/score.py"
"$LIB/.venv/bin/python" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/The Broken String.mp4" 24 0
