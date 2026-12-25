/**
 * "بوكس", "طقم", "kit", "gift" and friends all ask for a set. Mirrors the backend's GiftSearch so
 * the catalog can put matching boxes above the products. No imports, so Node can test it.
 */
const WORDS = new Set([
  'بوكس', 'بوكسات', 'طقم', 'اطقم', 'كيت', 'كيتات', 'مجموعه', 'مجموعات', 'هديه', 'هدايا',
  'box', 'boxes', 'kit', 'kits', 'set', 'sets', 'gift', 'gifts',
]);
const FILLER = new Set([
  'ماما', 'لماما', 'مراتي', 'لمراتي', 'خطيبتي', 'لخطيبتي', 'حبيبتي', 'لحبيبتي', 'صاحبتي', 'لصاحبتي',
  'for', 'her', 'mom', 'mum', 'wife', 'girlfriend', 'friend',
]);

function plain(word: string): string {
  return word
    .replace(/^[\s.,،!?؟()]+|[\s.,،!?؟()]+$/g, '')
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/^(?:ال|لل)(?=[\u0621-\u064A]{3,})/, '');
}

/** The other words of a search for a set; null when the search is not for one. */
export function giftSearchRest(query: string): string[] | null {
  const words = query.split(/\s+/).map(plain).filter(Boolean);
  if (!words.some((w) => WORDS.has(w))) return null;
  return words.filter((w) => !WORDS.has(w) && !FILLER.has(w));
}

type Named = { nameAr: string; nameEn: string } | null;

/** The boxes a search asks for: all of them when it only says "box", otherwise those naming the rest. */
export function matchBoxes<T extends { nameAr: string; nameEn: string; brand: Named; skinType: Named }>(boxes: T[], query: string): T[] {
  const rest = giftSearchRest(query);
  if (!rest) return [];
  return boxes.filter((box) => {
    const text = [box, box.brand, box.skinType]
      .flatMap((part) => (part ? [part.nameAr, part.nameEn] : []))
      .join(' ')
      .split(/\s+/)
      .map(plain)
      .join(' ');
    return rest.every((word) => text.includes(word));
  });
}
