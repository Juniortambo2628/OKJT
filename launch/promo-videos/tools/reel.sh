#!/bin/bash
# OKJTech launch reel (60 s; SQUARE=1 for the 1080x1080 version) from the four product videos: intro card (the platform: four sectors, "Just built different."), 13.85 s of each product, outro card,
# 0.6 s crossfades between sections, reel music. Each product's section is cut from its own 45 s promo:
# its opening (logo + first feature), then the stretch that shows its newest features (CLIPS below).
set -e
T=$(cd "$(dirname "$0")" && pwd); ROOT=$(dirname "$T"); R="$ROOT/reel"; V="$ROOT/videos"
# SQUARE=1 builds the 1080x1080 reel from videos/square/ into videos/square/okjtech-reel.mp4.
[ -n "$SQUARE" ] && V="$ROOT/videos/square"
[ -f "$R/fonts.css" ] || python3 "$T/fetchfonts.py" "https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,400;0,600;0,700;0,800;0,900;1,800;1,900&display=swap" "$R"
if [ ! -f "$R/music60.wav" ]; then BARS=24 python3 "$T/music2.py" reel "$R/music44.wav"; ffmpeg -y -loglevel error -i "$R/music44.wav" -ar 32000 "$R/music60.wav"; rm "$R/music44.wav"; fi
rm -rf "$R/frames_intro" "$R/frames_outro"; node "$T/cards.cjs"
W=$(mktemp -d); X=0.6; IX=0.4; INTRO=4.0; OUTRO=3.6; LEN=60
E=$(echo "($LEN-$INTRO-$OUTRO+5*$X)/4" | bc -l | xargs printf "%.2f")   # each product's section, so the reel is exactly LEN
ffmpeg -y -loglevel error -framerate 30 -i "$R/frames_intro/f%04d.jpg" -c:v libx264 -pix_fmt yuv420p -crf 16 "$W/intro.mp4"
ffmpeg -y -loglevel error -framerate 30 -i "$R/frames_outro/f%04d.jpg" -c:v libx264 -pix_fmt yuv420p -crf 16 "$W/outro.mp4"

# start:length pairs per product; the pieces of one product are joined with 0.4 s crossfades and sum to E
declare -A CLIPS=(
  [naoa]="0.3:13.85"
  [najenga]="0.3:13.85"
  [tfe]="0.3:4.1 9.8:5.6 24.8:4.95"
  [tenafi]="0.3:4.1 4.8:5.4 37.3:5.15"
)
for p in naoa najenga tfe tenafi; do
  i=0; inputs=(); for c in ${CLIPS[$p]}; do
    ffmpeg -y -loglevel error -ss "${c%%:*}" -t "${c##*:}" -i "$V/$p.mp4" -an -c:v libx264 -pix_fmt yuv420p -crf 16 -r 30 "$W/${p}_$i.mp4"; inputs+=("-i" "$W/${p}_$i.mp4"); i=$((i+1))
  done
  if [ $i -eq 1 ]; then cp "$W/${p}_0.mp4" "$W/$p.mp4"; continue; fi
  f=""; off=0; prev="0"; set -- ${CLIPS[$p]}
  for k in $(seq 1 $((i-1))); do
    len=$(echo "${!k}" | cut -d: -f2); off=$(echo "$off+$len-$IX" | bc)
    out="x$k"; [ $k -eq $((i-1)) ] && out="v"
    f="$f[$prev][$k]xfade=transition=fade:duration=$IX:offset=$off[$out];"; prev="$out"
  done
  ffmpeg -y -loglevel error "${inputs[@]}" -filter_complex "${f%;}" -map "[v]" -c:v libx264 -pix_fmt yuv420p -crf 16 -r 30 "$W/$p.mp4"
done

o1=$(echo "$INTRO-$X" | bc); o2=$(echo "$o1+$E-$X" | bc); o3=$(echo "$o2+$E-$X" | bc); o4=$(echo "$o3+$E-$X" | bc); o5=$(echo "$o4+$E-$X" | bc)
ffmpeg -y -loglevel error -i "$W/intro.mp4" -i "$W/naoa.mp4" -i "$W/najenga.mp4" -i "$W/tfe.mp4" -i "$W/tenafi.mp4" -i "$W/outro.mp4" -i "$R/music60.wav" \
  -filter_complex "[0][1]xfade=transition=fade:duration=$X:offset=$o1[a];[a][2]xfade=transition=fade:duration=$X:offset=$o2[b];[b][3]xfade=transition=fade:duration=$X:offset=$o3[c];[c][4]xfade=transition=fade:duration=$X:offset=$o4[d];[d][5]xfade=transition=fade:duration=$X:offset=$o5,format=yuv420p[v];[6:a]afade=t=out:st=$(echo "$LEN-1.6" | bc):d=1.6[au]" \
  -map "[v]" -map "[au]" -c:v libx264 -preset slow -crf 20 -c:a aac -b:a 192k -t $LEN -movflags +faststart "$V/okjtech-reel.mp4"
rm -rf "$W" "$R/frames_intro" "$R/frames_outro"; echo "Wrote $V/okjtech-reel.mp4"
