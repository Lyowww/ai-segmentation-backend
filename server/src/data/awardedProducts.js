/**
 * The client's "accepted & rewarded" product list for the L'Oréal take-back.
 *
 * Source: "Final List AB Take-back product categories included.xlsx", sheet
 * "LOREAL ACCEPTED&REWARDED BRANDS" (99 rows = 43 brand / sub-brand / family
 * combinations). `brand`, `subBrand`, `family` and `types` are copied from the
 * sheet (whitespace trimmed only). `types` holds every [category, sub category]
 * row of the family; it is kept for reference and is NOT used for matching.
 *
 * The `...Keywords` arrays are ours, not the client's: they are the names
 * printed on the packs, because several names on the sheet are internal
 * (e.g. "FOOD MENU" is sold as "Hair Food"). Matching rules live in
 * `utils/awardedMatch.js`.
 *
 * - `rangeOnLabel: false` marks a sub-brand whose name is not reliably printed
 *   on the pack; its families are matched on brand + family alone.
 * - `brandKeywords` also holds range names that only this brand uses
 *   ("Elvive", "Fructis", "Revitalift"): on small or cropped photos the brand
 *   name itself is often not readable.
 * - The sheet's "OTHER" row has no family name; its keywords come from the
 *   client's product photo for that row.
 * - A family with no keywords can never be matched.
 */
export const AWARDED_RANGES = [
  {
    brand: 'GARNIER',
    // The range is also sold as "Ultra Doux" (the client's own photos show both names).
    brandKeywords: ['garnier', 'botanic therapy', 'ultra doux'],
    subBrand: 'BOTANIC THERAPY HAIR CARE',
    rangeKeywords: ['botanic therapy', 'botanic', 'ultra doux'],
    rangeOnLabel: true,
    families: [
      {
        family: 'AVOCADO OIL & SHEA BUTTER',
        keywords: ['avocado', 'shea butter'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'LEAVE IN HAIRCARE'],
          ['HAIRCARE', 'RINSE AND NO RINSE HAIR CARE'],
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'CHAMOMILE',
        keywords: ['chamomile', 'camomile', 'sun kissed', 'lightening elixir'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'LEAVE IN HAIRCARE'],
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'GRAPE MOISTURE',
        keywords: ['grape'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'LEAVE IN HAIRCARE'],
          ['HAIRCARE', 'RINSE AND NO RINSE HAIR CARE'],
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'HONEY TREASURES',
        keywords: ['honey treasures', 'honey', 'propolis'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'RINSE AND NO RINSE HAIR CARE'],
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'RICE WATER & STARCH RITUALS',
        keywords: ['rice water', 'rice', 'starch'],
        types: [
          ['HAIRCARE', 'RINSE AND NO RINSE HAIR CARE'],
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'KIDS',
        keywords: ['kids'],
        types: [
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'MAGNETIC CHARCOAL',
        keywords: ['magnetic charcoal', 'charcoal'],
        types: [
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'MAPLE HEALER',
        keywords: ['maple healer', 'maple'],
        types: [
          ['HAIRCARE', 'SHAMPOO']
        ]
      }
    ]
  },
  {
    brand: 'GARNIER',
    brandKeywords: ['garnier', 'fructis'],
    subBrand: 'FRUCTIS HAIR CARE',
    rangeKeywords: ['fructis'],
    rangeOnLabel: true,
    families: [
      {
        family: 'KERATIN SLEEK',
        keywords: ['keratin sleek', 'sleek'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'LEAVE IN HAIRCARE'],
          ['HAIRCARE', 'RINSE AND NO RINSE HAIR CARE']
        ]
      },
      {
        family: 'METHOD FOR CURLS',
        keywords: ['method for curls', 'curls'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'LEAVE IN HAIRCARE'],
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'ΔΥΝΑΜΗ & ΛΑΜΨΗ',
        keywords: ['δύναμη λάμψη', 'δύναμη και λάμψη', 'strength shine', 'strength and shine'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'FOOD MENU',
        keywords: ['hair food'],
        types: [
          ['HAIRCARE', 'RINSE AND NO RINSE HAIR CARE']
        ]
      },
      {
        family: 'ALOE HYDRA BOMB',
        keywords: ['aloe hydra bomb', 'hydra bomb', 'aloe'],
        types: [
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'COCONUT WATER& CUCUMBER FRESH',
        keywords: ['coconut water', 'coconut', 'cucumber fresh', 'cucumber'],
        types: [
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'DAMAGE ERASER',
        keywords: ['damage eraser'],
        types: [
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'CARE KERATIN SLEEK',
        keywords: ['care keratin sleek', 'keratin sleek', 'sleek'],
        types: [
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'VITAMIN & STRENGTH',
        keywords: ['vitamin strength', 'vitamin and strength'],
        types: [
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'STYLE',
        keywords: ['style', 'styling', 'uv color shield', 'hairspray', 'hair spray'],
        types: [
          ['STYLING', 'UV DAILY PROTECTION'],
          ['STYLING', 'SPECIFIC STYLING TEXTURE']
        ]
      }
    ]
  },
  {
    brand: 'GARNIER',
    brandKeywords: ['garnier'],
    subBrand: 'GARNIER SKIN ACTIVE FACE',
    rangeKeywords: ['skin active', 'skinactive', 'skin naturals', 'pure active'],
    rangeOnLabel: false,
    families: [
      {
        family: 'CHARCOAL',
        keywords: ['charcoal'],
        types: [
          ['SKINCARE', 'ANTI ACNE']
        ]
      },
      {
        family: 'VITAMIN C',
        keywords: ['vitamin c'],
        types: [
          ['SKINCARE', 'BRIGHTENING'],
          ['SKINCARE', 'EYE CARE'],
          ['SKINCARE', 'FACE CARE'],
          ['SKINCARE', 'FACE CLEANSING'],
          ['SKINCARE', 'UV DAILY PROTECTION']
        ]
      },
      {
        family: 'MICELLAIRE WATER',
        keywords: ['micellar', 'micellaire'],
        types: [
          ['SKINCARE', 'EYE CLEANSING'],
          ['SKINCARE', 'FACE CLEANSING']
        ]
      },
      {
        family: 'HYALURON+',
        keywords: ['hyaluron', 'hyaluronic'],
        types: [
          ['SKINCARE', 'FACE CARE'],
          ['SKINCARE', 'FACE CLEANSING']
        ]
      }
    ]
  },
  {
    brand: 'L\'Oreal Paris',
    brandKeywords: ['loreal', 'l oreal', 'elvive', 'elseve', 'elvital'],
    subBrand: 'ELVIVE HAIR CARE',
    rangeKeywords: ['elvive', 'elseve', 'elvital'],
    rangeOnLabel: true,
    families: [
      {
        family: 'COLLAGEN LIFTER',
        keywords: ['collagen lifter', 'collagen'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'COLOR VIVE & PURPLE',
        keywords: ['color vive', 'colour vive', 'color protect', 'colour protect', 'purple'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'RINSE OFF HAIR CARE'],
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'DREAM LONG',
        keywords: ['dream long', 'dream lengths'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'RINSE OFF HAIR CARE'],
          ['HAIRCARE', 'SHAMPOO'],
          ['HAIRCARE', 'SPECIFIC HAIR TREATMENT']
        ]
      },
      {
        family: 'EXTRAORDINARY OIL',
        keywords: ['extraordinary oil', 'huile extraordinaire'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'LEAVE IN HAIRCARE'],
          ['HAIRCARE', 'RINSE OFF HAIR CARE'],
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'FULL RESIST',
        keywords: ['full resist', 'fully resist'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'RINSE OFF HAIR CARE'],
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'GLYCOLIC GLOSS',
        keywords: ['glycolic gloss'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'LEAVE IN HAIRCARE'],
          ['HAIRCARE', 'RINSE OFF HAIR CARE'],
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'GROWTH BOOSTER',
        keywords: ['growth booster', 'booster'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'LEAVE IN HAIRCARE'],
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'HYDRA HYALURONIC & PURE',
        keywords: ['hydra hyaluronic', 'hyaluron plump', 'hyaluron pure', 'hydra pure'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'LEAVE IN HAIRCARE'],
          ['HAIRCARE', 'RINSE OFF HAIR CARE'],
          ['HAIRCARE', 'SHAMPOO']
        ]
      },
      {
        family: 'TR5 & BOND REPAIR',
        keywords: ['total repair 5', 'total repair', 'tr5', 'bond repair'],
        types: [
          ['HAIRCARE', 'CONDITIONER'],
          ['HAIRCARE', 'RINSE OFF HAIR CARE'],
          ['HAIRCARE', 'SHAMPOO']
        ]
      }
    ]
  },
  {
    brand: 'L\'Oreal Paris',
    brandKeywords: ['loreal', 'l oreal', 'revitalift', 'age perfect'],
    subBrand: 'L\'ORÉAL DERMO EXPERTISE',
    rangeKeywords: [],
    rangeOnLabel: false,
    families: [
      {
        family: 'ΠΕΡΙΠΟΙΗΣΗ ΕΠΙΔΕΡΜΙΔΑΣ AGE PERFECT',
        keywords: ['age perfect'],
        types: [
          ['SKINCARE', 'ANTI AGEING CARE'],
          ['SKINCARE', 'FACE CLEANSING']
        ]
      },
      {
        family: 'ΠΕΡΙΠΟΙΗΣΗ ΕΠΙΔΕΡΜΙΔΑΣ REVITALIFT',
        keywords: ['revitalift'],
        types: [
          ['SKINCARE', 'ANTI AGEING CARE'],
          ['SKINCARE', 'EYE CARE'],
          ['SKINCARE', 'FACE CLEANSING'],
          ['SKINCARE', 'TONER']
        ]
      },
      {
        family: 'ΠΕΡΙΠΟΙΗΣΗ ΕΠΙΔΕΡΜΙΔΑΣ WRINKLE EXPERT',
        keywords: ['wrinkle expert'],
        types: [
          ['SKINCARE', 'ANTI AGEING CARE']
        ]
      },
      {
        family: 'ΠΕΡΙΠΟΙΗΣΗ ΕΠΙΔΕΡΜΙΔΑΣ BRIGHT REVEAL',
        keywords: ['bright reveal'],
        types: [
          ['SKINCARE', 'BRIGHTENING CARE'],
          ['SKINCARE', 'FACE CLEANSING'],
          ['SKINCARE', 'UV DAILY PROTECTION']
        ]
      },
      {
        // The client's photo for this row is the L'Oréal Paris eye & lip make-up remover.
        family: 'ΠΕΡΙΠΟΙΗΣΗ ΕΠΙΔΕΡΜΙΔΑΣ OTHER',
        keywords: [
          'eyes lips',
          'eye lip',
          'eye and lip',
          'yeux levres',
          'eye make up remover',
          'eye makeup remover',
          'gentle make up remover',
          'gentle makeup remover'
        ],
        types: [
          ['SKINCARE', 'EYE CLEANSING']
        ]
      },
      {
        family: 'ΠΕΡΙΠΟΙΗΣΗ ΕΠΙΔΕΡΜΙΔΑΣ TRIPLE ACTIVE',
        keywords: ['triple active'],
        types: [
          ['SKINCARE', 'FACE CARE']
        ]
      }
    ]
  },
  {
    brand: 'L\'Oreal Paris',
    brandKeywords: ['loreal', 'l oreal', 'men expert'],
    subBrand: 'MEN EXPERT',
    rangeKeywords: ['men expert'],
    rangeOnLabel: true,
    families: [
      {
        family: 'BARBER CLUB',
        keywords: ['barber club', 'barberclub'],
        types: [
          ['BODY WASH', 'BODY WASH'],
          ['DEODORANTS', 'DEODORANTS'],
          ['SKINCARE', 'FACE CARE'],
          ['SKINCARE', 'FACE CLEANSING'],
          ['STYLING', 'OTHER STYLING']
        ]
      },
      {
        family: 'CARBON PROTECT',
        keywords: ['carbon protect', 'pure carbon', 'carbon'],
        types: [
          ['BODY WASH', 'BODY WASH'],
          ['DEODORANTS', 'DEODORANTS']
        ]
      },
      {
        family: 'THERMIC RESIST',
        keywords: ['thermic resist'],
        types: [
          ['DEODORANTS', 'DEODORANTS']
        ]
      },
      {
        family: 'HYDRA ENERGETIC',
        keywords: ['hydra energetic'],
        types: [
          ['SKINCARE', 'ANTI FATIGUE'],
          ['SKINCARE', 'FACE CLEANSING']
        ]
      },
      {
        family: 'POWER AGE',
        keywords: ['power age'],
        types: [
          ['SKINCARE', 'FACE CLEANSING']
        ]
      }
    ]
  },
  {
    brand: 'L\'Oreal Paris',
    brandKeywords: ['loreal', 'l oreal', 'studio line', 'studioline'],
    subBrand: 'STUDIO LINE',
    rangeKeywords: ['studio line', 'studioline'],
    rangeOnLabel: true,
    families: [
      {
        family: 'STUDIO LINE',
        keywords: ['studio line', 'studioline'],
        types: [
          ['STYLING', 'STYLING GEL']
        ]
      }
    ]
  }
];
