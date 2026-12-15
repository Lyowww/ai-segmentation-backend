/**
 * Comparing what the model read from a pack with a product list saved in the
 * code. Shared by the rewarded list (`awardedMatch.js`) and the accepted lists
 * (`acceptedMatch.js`).
 */

/**
 * Bring label text and list keywords to one comparable form: lower case, no
 * accents (é, Greek tonos), final sigma folded, apostrophes dropped so that
 * "L'Oréal" becomes "loreal", and every other non-letter / non-digit turned
 * into a single space.
 */
export const normalizeLabelText = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/ς/g, 'σ')
    .replace(/['’‘ʼ`´′]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

const toPhrases = (keywords) => keywords.map(normalizeLabelText).filter(Boolean);

// `paddedText` starts and ends with a space, so a phrase only matches whole
// words: "vitamin c" is found in "garnier vitamin c" but not in "vitamin care".
const containsPhrase = (paddedText, phrase) => paddedText.includes(` ${phrase} `);

const containsAny = (paddedText, phrases) =>
  phrases.some((phrase) => containsPhrase(paddedText, phrase));

const longestMatchLength = (paddedText, phrases) =>
  phrases.reduce(
    (longest, phrase) =>
      phrase.length > longest && containsPhrase(paddedText, phrase) ? phrase.length : longest,
    0
  );

// The three texts are joined before comparing, so it does not matter in which
// field the model wrote a name ("Revitalift" as sub_brand or as family).
const toPaddedText = ({ brand, sub_brand: subBrand, family } = {}) => {
  const text = normalizeLabelText(
    [brand, subBrand, family].filter((part) => typeof part === 'string').join(' ')
  );
  return text ? ` ${text} ` : null;
};

/**
 * Build a lookup for a list of ranges shaped like `AWARDED_RANGES`.
 *
 * A list entry matches when the text names its brand, its range and one of its
 * family keywords. Ranges whose name is not printed on packs
 * (`rangeOnLabel: false`) match on brand + family, unless the text names
 * another range of the list (a "Fructis" product is never matched as
 * skincare). When several entries match, the one with the longest keyword wins.
 *
 * @returns {(product: {brand?: string, sub_brand?: string, family?: string}) =>
 *   {brand: string, sub_brand: string, family: string}|null} a function that
 *   returns the list entry with the names as written on the client's sheet, or
 *   null
 */
export const createProductMatcher = (ranges) => {
  // Keywords are normalised once, when the matcher is built.
  const rangeIndex = ranges.map((range) => ({
    brand: range.brand,
    subBrand: range.subBrand,
    rangeOnLabel: range.rangeOnLabel,
    brandPhrases: toPhrases(range.brandKeywords),
    rangePhrases: toPhrases(range.rangeKeywords),
    families: range.families.map((family) => ({
      family: family.family,
      phrases: toPhrases(family.keywords)
    }))
  }));

  return (product) => {
    const paddedText = toPaddedText(product);
    if (!paddedText) return null;

    const labelledRangeNamed = rangeIndex.some(
      (range) => range.rangeOnLabel && containsAny(paddedText, range.rangePhrases)
    );

    let best = null;
    let bestLength = 0;

    for (const range of rangeIndex) {
      if (!containsAny(paddedText, range.brandPhrases)) continue;

      const rangeNamed = containsAny(paddedText, range.rangePhrases);
      const rangeApplies = range.rangeOnLabel ? rangeNamed : rangeNamed || !labelledRangeNamed;
      if (!rangeApplies) continue;

      for (const candidate of range.families) {
        const length = longestMatchLength(paddedText, candidate.phrases);
        if (length > bestLength) {
          bestLength = length;
          best = { brand: range.brand, sub_brand: range.subBrand, family: candidate.family };
        }
      }
    }

    return best;
  };
};

/**
 * Build a lookup for a list of brands shaped like `LOREAL_GROUP_BRANDS`.
 *
 * @returns {(product: {brand?: string, sub_brand?: string, family?: string}) =>
 *   string|null} a function that returns the name of the brand the text names
 *   (the longest keyword wins), or null
 */
export const createBrandMatcher = (brands) => {
  const brandIndex = brands.map((entry) => ({
    brand: entry.brand,
    phrases: toPhrases(entry.keywords)
  }));

  return (product) => {
    const paddedText = toPaddedText(product);
    if (!paddedText) return null;

    let best = null;
    let bestLength = 0;

    for (const entry of brandIndex) {
      const length = longestMatchLength(paddedText, entry.phrases);
      if (length > bestLength) {
        bestLength = length;
        best = entry.brand;
      }
    }

    return best;
  };
};
