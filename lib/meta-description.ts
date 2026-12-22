const MAX_LENGTH = 150;
/** A sentence shorter than this says too little to stand alone. */
const MIN_SENTENCE_LENGTH = 70;

/**
 * A meta description from plain description text: no emojis, at most 150 characters,
 * ending on a full sentence when one is long enough, otherwise on a full word.
 */
export function buildMetaDescription(text: string): string {
  const clean = text
    .replace(/[\p{Extended_Pictographic}\u200d\ufe0f\u20e3]/gu, ' ')
    .replace(/\s+/g, ' ')
    .replace(/ ([.!?؟،,])/g, '$1')
    .trim();
  if (clean.length <= MAX_LENGTH) return clean;

  // One character past the limit shows whether the cut falls between words.
  const window = clean.slice(0, MAX_LENGTH + 1);
  const sentenceEnd = [...window.slice(0, MAX_LENGTH).matchAll(/[.!?؟](?= )/g)].pop()?.index ?? -1;
  if (sentenceEnd + 1 >= MIN_SENTENCE_LENGTH) return window.slice(0, sentenceEnd + 1);

  const lastSpace = window.lastIndexOf(' ');
  return window.slice(0, lastSpace > 0 ? lastSpace : MAX_LENGTH).replace(/[\s،,:\-–]+$/, '');
}
