/**
 * A logo uploaded on a solid background (a JPEG, or a PNG or WebP with no
 * transparency) turns into a filled block once it is painted white
 * (.logo-light). This clears that background, in place, on the logo's
 * pixels (RGBA, as a canvas gives them): when all four corners are opaque
 * and the same colour, every pixel close to that colour becomes
 * transparent, with a soft edge so the letters stay smooth.
 * Returns whether it cleared anything; a logo that already has
 * transparency, or a picture whose corners differ, is left as it is.
 */
const SAME = 24; // this close to the background: gone
const EDGE = 80; // up to here: partly see-through

export function clearBackground(data, width, height) {
  const at = (x, y) => (y * width + x) * 4;
  const corners = [at(0, 0), at(width - 1, 0), at(0, height - 1), at(width - 1, height - 1)];
  if (corners.some((i) => data[i + 3] < 250)) return false;
  const [r, g, b] = [data[corners[0]], data[corners[0] + 1], data[corners[0] + 2]];
  const far = (i) => Math.max(Math.abs(data[i] - r), Math.abs(data[i + 1] - g), Math.abs(data[i + 2] - b));
  if (corners.some((i) => far(i) > SAME)) return false;

  for (let i = 0; i < data.length; i += 4) {
    const d = far(i);
    if (d <= SAME) data[i + 3] = 0;
    else if (d < EDGE) data[i + 3] = Math.round((data[i + 3] * (d - SAME)) / (EDGE - SAME));
  }
  return true;
}
