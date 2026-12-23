/**
 * Items in three rows, centred and as even as they go, the longer rows in the
 * middle: 7 is 2, 3, 2. Three at most in a row, so more than nine adds a row.
 */
export function rowsOf(items) {
  const count = Math.max(Math.min(3, items.length), Math.ceil(items.length / 3));
  const least = Math.floor(items.length / count) || 0;
  let extra = items.length - least * count;
  const lengths = Array(count).fill(least);
  const middle = (count - 1) / 2;
  [...lengths.keys()].sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle)).forEach((i) => {
    if (extra > 0) { lengths[i] += 1; extra -= 1; }
  });
  let at = 0;
  return lengths.map((n) => items.slice(at, at += n));
}

const AREA = 4300;
const MAX = { width: 136, height: 72 };

/**
 * A logo's size in px, so all look equally weighty: the same area for a wide
 * wordmark and a square mark, a little less for one that is mostly solid
 * (ink: how much of its box is filled, 0 to 1) and more for a light one.
 */
export function sizeFor(ratio, ink = 0.4) {
  const area = AREA * Math.min(1.25, Math.max(0.8, Math.sqrt(0.4 / (ink || 0.4))));
  const height = Math.sqrt(area / ratio);
  const fit = Math.min(1, MAX.width / (height * ratio), MAX.height / height);
  return { width: Math.round(height * ratio * fit), height: Math.round(height * fit) };
}
