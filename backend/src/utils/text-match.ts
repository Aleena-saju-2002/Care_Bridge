// Helpers to compare names that are never written exactly the same
// ("SBI" vs "STATE BANK OF INDIA", "Kochi" vs "KOCHI").

// Words that do not help to tell two names apart
const FILLER_WORDS = new Set([
  'the', 'and', 'of', 'pvt', 'private', 'ltd', 'limited', 'hospital', 'hospitals',
  'multi', 'multispeciality', 'multispecialty', 'super', 'speciality', 'specialty',
  'medical', 'centre', 'center', 'institute', 'trust', 'co', 'operative', 'cooperative',
]);

// Step 1: lowercase, remove dots/commas/brackets, collapse spaces
export const normalize = (text: string): string =>
  text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// Step 2: important words only
export const keyWords = (text: string): string[] =>
  normalize(text)
    .split(' ')
    .filter((word) => word.length > 1 && !FILLER_WORDS.has(word));

// Step 3: Dice coefficient on letter pairs. 1 = same, 0 = nothing in common.
// "apollo" -> ap, po, ol, ll, lo
const letterPairs = (text: string): string[] => {
  const clean = text.replace(/\s/g, '');
  const pairs: string[] = [];
  for (let i = 0; i < clean.length - 1; i += 1) pairs.push(clean.slice(i, i + 2));
  return pairs;
};

export const similarity = (a: string, b: string): number => {
  const pairsA = letterPairs(normalize(a));
  const pairsB = letterPairs(normalize(b));
  if (!pairsA.length || !pairsB.length) return normalize(a) === normalize(b) ? 1 : 0;

  const remaining = [...pairsB];
  let common = 0;
  for (const pair of pairsA) {
    const index = remaining.indexOf(pair);
    if (index !== -1) {
      common += 1;
      remaining.splice(index, 1);
    }
  }
  return (2 * common) / (pairsA.length + pairsB.length);
};

// What share of the name's important words appear in a text (0 to 1)
export const wordCoverage = (name: string, text: string): number => {
  const words = keyWords(name);
  if (!words.length) return 0;
  const haystack = ` ${normalize(text)} `;
  return words.filter((word) => haystack.includes(` ${word} `)).length / words.length;
};

// Same place name? Handles case, spaces and small spelling differences.
export const samePlace = (a: string, b: string): boolean =>
  normalize(a) === normalize(b) || similarity(a, b) >= 0.8;