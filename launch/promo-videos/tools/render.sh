#!/bin/bash
# Render one product promo end to end: ./render.sh <naoa|najenga|tfe|tenafi> [preview "1,6,12"]
# SQUARE=1 renders the 1080x1080 version (Instagram feed) into videos/square/.
# Needs Node with Playwright (and its Chromium), Python 3 with numpy and scipy, ffmpeg.
set -e
T=$(cd "$(dirname "$0")" && pwd); ROOT=$(dirname "$T"); P=$1; DIR="$ROOT/products/$P"
[ -d "$DIR" ] || { echo "No product $P"; exit 1; }
[ -d "$T/node_modules/three" ] || (cd "$T" && npm i --no-save --no-audit --no-fund three@0.160.0 >/dev/null)
PLAYER=$(cd "$DIR" && node -e "global.window={};require('./product.js');console.log(window.PROMO.player||'player')")
cp "$ROOT/$PLAYER.html" "$DIR/index.html"
if [ ! -f "$DIR/fonts.css" ]; then
  HREF=$(cd "$DIR" && node -e "global.window={};require('./product.js');console.log(window.PROMO.theme.fontsHref)")
  python3 "$T/fetchfonts.py" "$HREF" "$DIR"
fi
# The music must last as long as the video: the mux below stops at the shorter of the two.
SECS=${SECONDS_:-30}
if [ -f "$DIR/music.wav" ] && [ "$2" != preview ]; then
  MD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$DIR/music.wav")
  python3 -c "import sys; sys.exit(0 if float('$MD') + .01 < $SECS else 1)" && { echo "music.wav is ${MD}s, shorter than ${SECS}s: making it again"; rm "$DIR/music.wav"; }
fi
if [ ! -f "$DIR/music.wav" ]; then
  if [ "$P" = naoa ]; then BARS=${BARS:-12} python3 "$T/music_naoa.py" "$DIR/music44.wav"
  elif [ -f "$DIR/music.env" ]; then (. "$DIR/music.env"; BARS=${BARS:-$(python3 -c "import math; print(max(12, math.ceil($SECS / 2.5)))")} SEED=$SEED python3 "$T/${SCRIPT:-music2.py}" ${PRESET:+"$PRESET"} "$DIR/music44.wav"); else BARS=${BARS:-$(python3 -c "import math; print(max(12, math.ceil($SECS / 2.5)))")} python3 "$T/music2.py" "$P" "$DIR/music44.wav"; fi
  ffmpeg -y -loglevel error -i "$DIR/music44.wav" -ar 32000 "$DIR/music.wav" && rm "$DIR/music44.wav"
fi
cd "$T"
OUT="$ROOT/videos/$P.mp4"; if [ -n "$SQUARE" ]; then mkdir -p "$ROOT/videos/square"; OUT="$ROOT/videos/square/$P.mp4"; fi
if [ "$2" = preview ]; then BUILD="$DIR" node render.cjs preview "${3:-1,6,12,18,24,29}"; echo "Stills in $T/prev"; exit 0; fi
F="$T/frames_$P${SQUARE:+_sq}"; rm -rf "$F"
BUILD="$DIR" FRAMES="$F" SECONDS=${SECONDS_:-30} node render.cjs full
ffmpeg -y -loglevel error -framerate 30 -i "$F/f%04d.jpg" -i "$DIR/music.wav" -c:v libx264 -preset slow -pix_fmt yuv420p -crf 20 -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
rm -rf "$F"; echo "Wrote $OUT"
