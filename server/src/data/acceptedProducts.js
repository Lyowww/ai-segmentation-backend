/**
 * What is ACCEPTED in the L'Oréal take-back without being rewarded.
 *
 * A product is accepted when it is a L'Oréal Group product (any brand of
 * `LOREAL_GROUP_BRANDS`) or when it is on the client's competition list
 * (`COMPETITION_RANGES`). Rewarded products live in `awardedProducts.js`; they
 * are all Garnier / L'Oréal Paris, so they are accepted through the brand rule.
 * Matching rules live in `utils/acceptedMatch.js`.
 */

/**
 * Brands of L'Oréal Group. This list is ours, not the client's: it was written
 * from public knowledge of the group's portfolio and should be confirmed with
 * the client. To accept another brand, add a line.
 *
 * `keywords` are the spellings looked for in the text the AI read from the
 * pack (compared after normalising: lower case, no accents, no apostrophes,
 * punctuation as spaces, whole words only).
 */
export const LOREAL_GROUP_BRANDS = [
  // Consumer products
  // "L'Oréal" covers L'Oréal Paris, L'Oréal Men Expert and L'Oréal Professionnel.
  // Range names that only one brand uses identify it too: on small or cropped
  // photos the brand name itself is often not readable.
  {
    brand: "L'Oréal",
    keywords: [
      'loreal',
      'l oreal',
      'elvive',
      'elseve',
      'elvital',
      'men expert',
      'studio line',
      'studioline',
      'revitalift',
      'age perfect'
    ]
  },
  { brand: 'Garnier', keywords: ['garnier', 'fructis', 'botanic therapy', 'ultra doux'] },
  { brand: 'Maybelline New York', keywords: ['maybelline'] },
  { brand: 'NYX Professional Makeup', keywords: ['nyx'] },
  { brand: 'Essie', keywords: ['essie'] },
  { brand: 'Mixa', keywords: ['mixa'] },
  { brand: 'Dark and Lovely', keywords: ['dark and lovely', 'dark lovely'] },
  { brand: "Carol's Daughter", keywords: ['carols daughter', 'carol s daughter'] },
  { brand: 'Thayers', keywords: ['thayers'] },
  { brand: '3CE Stylenanda', keywords: ['3ce', 'stylenanda'] },

  // Professional products
  { brand: 'Kérastase', keywords: ['kerastase'] },
  { brand: 'Redken', keywords: ['redken'] },
  { brand: 'Matrix', keywords: ['matrix'] },
  { brand: 'Biolage', keywords: ['biolage'] },
  { brand: 'Pureology', keywords: ['pureology'] },
  { brand: 'Mizani', keywords: ['mizani'] },
  { brand: 'Shu Uemura', keywords: ['shu uemura'] },

  // Dermatological beauty
  { brand: 'La Roche-Posay', keywords: ['la roche posay', 'roche posay'] },
  { brand: 'Vichy', keywords: ['vichy'] },
  { brand: 'CeraVe', keywords: ['cerave'] },
  { brand: 'SkinCeuticals', keywords: ['skinceuticals'] },
  { brand: 'Skinbetter Science', keywords: ['skinbetter'] },

  // Luxe
  { brand: 'Lancôme', keywords: ['lancome'] },
  { brand: 'Yves Saint Laurent', keywords: ['yves saint laurent', 'ysl'] },
  { brand: 'Giorgio Armani', keywords: ['armani'] },
  { brand: "Kiehl's", keywords: ['kiehls', 'kiehl s'] },
  { brand: 'Helena Rubinstein', keywords: ['helena rubinstein'] },
  { brand: 'Biotherm', keywords: ['biotherm'] },
  { brand: 'IT Cosmetics', keywords: ['it cosmetics'] },
  { brand: 'Urban Decay', keywords: ['urban decay'] },
  { brand: 'Ralph Lauren', keywords: ['ralph lauren'] },
  { brand: 'Mugler', keywords: ['mugler'] },
  { brand: 'Azzaro', keywords: ['azzaro'] },
  { brand: 'Viktor&Rolf', keywords: ['viktor rolf', 'viktor and rolf'] },
  { brand: 'Valentino', keywords: ['valentino'] },
  { brand: 'Prada', keywords: ['prada'] },
  { brand: 'Miu Miu', keywords: ['miu miu'] },
  { brand: 'Maison Margiela', keywords: ['maison margiela', 'margiela'] },
  { brand: 'Cacharel', keywords: ['cacharel'] },
  { brand: 'Diesel', keywords: ['diesel'] },
  { brand: 'Atelier Cologne', keywords: ['atelier cologne'] },
  { brand: 'Takami', keywords: ['takami'] },
  { brand: 'Youth to the People', keywords: ['youth to the people'] },
  { brand: 'Aesop', keywords: ['aesop'] },
  { brand: 'Carita', keywords: ['carita'] }
];

/**
 * The client's competition list: products of other companies that are accepted
 * but not rewarded.
 *
 * Source: "Final List AB Take-back product categories included.xlsx", sheet
 * "COMPETITION ACCEPTEDNOTREWARDED" (2 rows). Same shape as `AWARDED_RANGES`:
 * `brand`, `subBrand`, `family` and `types` are copied from the sheet
 * (whitespace trimmed only), the `...Keywords` arrays are ours (the names
 * printed on the packs) and `types` is kept for reference, NOT used for
 * matching.
 */
export const COMPETITION_RANGES = [
  {
    brand: 'Nivea',
    brandKeywords: ['nivea'],
    subBrand: 'Crème care',
    rangeKeywords: ['creme care', 'cream care'],
    rangeOnLabel: true,
    families: [
      {
        family: 'Crème care',
        keywords: ['creme care', 'cream care'],
        types: [['BODY WASH', 'BODY WASH']]
      }
    ]
  },
  {
    brand: 'Pantene',
    brandKeywords: ['pantene'],
    subBrand: 'Pantene',
    rangeKeywords: ['pantene'],
    rangeOnLabel: true,
    families: [
      {
        // Sold as "Smooth & Silky" / "Απαλά & Μεταξένια" depending on the market.
        family: 'Pantene Silk Hair',
        keywords: ['silk hair', 'silk', 'silky', 'μεταξένια'],
        types: [['HAIRCARE', 'SHAMPOO']]
      }
    ]
  }
];
