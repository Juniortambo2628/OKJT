// Short joining words stay small inside a title ("Terms and Conditions").
const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'from', 'in', 'nor', 'of', 'on', 'or', 'per', 'the', 'to', 'up', 'via', 'vs', 'with']);

/**
 * A label in Title Case, the kit's one casing for badges, buttons, eyebrows
 * and small headings: "who has seen it" → "Who Has Seen It", "terms and
 * conditions" → "Terms and Conditions". The kit never sets a label in capitals.
 *
 * Only words written all in lower case change, so names keep their own
 * capitals (M-Pesa, iTax, KRA). Anything but a string passes through, so
 * components can hand it their children.
 */
export function labelCase(value) {
  if (typeof value !== 'string') return value;
  const words = value.split(/(\s+)/);
  // A number is a word too: "1 of 4 signed" → "1 of 4 Signed".
  const filled = words.map((w, i) => (/[\p{L}\p{N}]/u.test(w) ? i : -1)).filter((i) => i >= 0);
  const [first, last] = [filled[0], filled[filled.length - 1]];
  return words.map((word, i) => {
    if (/\p{Lu}/u.test(word)) return word;
    const bare = word.replace(/[^\p{L}]/gu, '');
    // "01 the plan": an article after a leading number starts the title itself.
    const afterBreak = i >= 2 && (/[:.?!·]$/.test(words[i - 2]) || (/^(a|an|the)$/.test(bare) && i === first + 2 && /^\P{L}+$/u.test(words[first])));
    if (SMALL.has(bare) && i !== first && i !== last && !afterBreak) return word;
    // The first letter, past any quote or bracket; "3pm" and "2nd" stay as written.
    return word.replace(/^([^\p{L}\p{N}]*)(\p{Ll})/u, (_, lead, letter) => lead + letter.toUpperCase());
  }).join('');
}
