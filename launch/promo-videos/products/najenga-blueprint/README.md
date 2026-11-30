# Najenga: Chalk Blueprint (45 s)

`videos/najenga.mp4` is made from this folder, not from `player.html`. It is a
[HyperFrames](https://www.npmjs.com/package/hyperframes) composition in the OpenMotion
"Chalk Blueprint" style: on a deep maroon-black grid, chalk lines sketch each device, then the real
Najenga screen fills it.

- `index.html`: the composition (scenes, timings and copy are in `SCENES`).
- `img/`: Najenga's screens. The receipt checks, WhatsApp filing, documents, photos, weekly report, floor plan, 3D plan, checkpoints and to-dos
  were captured from Najenga's own frontend with demo data (a made-up "Karen house" project).

Render:

```bash
BARS=18 python3 ../../tools/music2.py najenga m44.wav
```

```bash
ffmpeg -y -i m44.wav -t 45 -af "afade=t=out:st=43.3:d=1.7" -ar 44100 music.wav && rm m44.wav
```

```bash
npx hyperframes@0.9.7 render -q looks -o ../../videos/najenga.mp4
```

Square (1080x1080, Instagram feed): `index-square.html` is the same composition with each scene's caption
at the top and its sketch scaled into the space below. Render it with
`npx hyperframes@0.9.7 render -q looks -o ../../videos/square/najenga.mp4` after copying it over
`index.html` (HyperFrames renders `index.html`), or from a copy of this folder.
