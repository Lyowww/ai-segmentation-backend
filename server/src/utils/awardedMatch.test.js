import test from 'node:test';
import assert from 'node:assert/strict';
import { AWARDED_RANGES } from '../data/awardedProducts.js';
import { findAwardedProduct, normalizeLabelText } from './awardedMatch.js';

const match = (brand, subBrand, family) => findAwardedProduct({ brand, sub_brand: subBrand, family });

test('the saved list still holds the whole client sheet', () => {
  const families = AWARDED_RANGES.flatMap((range) => range.families);
  const rows = families.reduce((total, family) => total + family.types.length, 0);

  assert.equal(AWARDED_RANGES.length, 7);
  assert.equal(families.length, 43);
  assert.equal(rows, 99);
});

test('label text is normalised', () => {
  assert.equal(normalizeLabelText('L’Oréal  PARIS'), 'loreal paris');
  assert.equal(normalizeLabelText("L'ORÉAL"), 'loreal');
  assert.equal(normalizeLabelText('Δύναμη & Λάμψη'), 'δυναμη λαμψη');
  assert.equal(normalizeLabelText('ΔΥΝΑΜΗΣ'), 'δυναμησ');
  assert.equal(normalizeLabelText('Hyaluron+'), 'hyaluron');
  assert.equal(normalizeLabelText(null), '');
});

test('every keyword of every list family finds its own range', () => {
  for (const range of AWARDED_RANGES) {
    for (const family of range.families) {
      for (const keyword of family.keywords) {
        const found = match(range.brand, range.rangeKeywords[0] ?? null, keyword);
        const label = `${range.subBrand} / ${family.family} / "${keyword}"`;

        assert.ok(found, `no match for ${label}`);
        assert.equal(found.sub_brand, range.subBrand, label);

        // Two sheet rows share keywords ("KERATIN SLEEK" and "CARE KERATIN
        // SLEEK"), so check the keyword rather than the exact family.
        const matchedFamily = range.families.find((item) => item.family === found.family);
        assert.ok(matchedFamily.keywords.includes(keyword), label);
      }
    }
  }
});

test('typical model output is matched to the right list entry', () => {
  const cases = [
    [['Garnier', 'Fructis', 'Keratin Sleek'], 'FRUCTIS HAIR CARE', 'KERATIN SLEEK'],
    [['Garnier Fructis', null, 'Hair Food Banana'], 'FRUCTIS HAIR CARE', 'FOOD MENU'],
    [['GARNIER', 'Fructis', 'Δύναμη & Λάμψη'], 'FRUCTIS HAIR CARE', 'ΔΥΝΑΜΗ & ΛΑΜΨΗ'],
    [['Garnier', 'Botanic Therapy', 'Magnetic Charcoal'], 'BOTANIC THERAPY HAIR CARE', 'MAGNETIC CHARCOAL'],
    [['Garnier', null, 'Vitamin C'], 'GARNIER SKIN ACTIVE FACE', 'VITAMIN C'],
    [['Garnier', 'SkinActive', 'Micellar Cleansing Water'], 'GARNIER SKIN ACTIVE FACE', 'MICELLAIRE WATER'],
    [["L'Oréal Paris", 'Elvive', 'Total Repair 5'], 'ELVIVE HAIR CARE', 'TR5 & BOND REPAIR'],
    [['L’ORÉAL PARIS', 'Elvive', 'Color Vive Purple'], 'ELVIVE HAIR CARE', 'COLOR VIVE & PURPLE'],
    [["L'Oréal Paris", 'Revitalift', 'Laser X3'], "L'ORÉAL DERMO EXPERTISE", 'ΠΕΡΙΠΟΙΗΣΗ ΕΠΙΔΕΡΜΙΔΑΣ REVITALIFT'],
    [["L'Oréal Paris", null, 'Age Perfect'], "L'ORÉAL DERMO EXPERTISE", 'ΠΕΡΙΠΟΙΗΣΗ ΕΠΙΔΕΡΜΙΔΑΣ AGE PERFECT'],
    [["L'Oréal Men Expert", null, 'Barber Club'], 'MEN EXPERT', 'BARBER CLUB'],
    [["L'Oréal Paris", 'Studio Line', 'Invisi Fix'], 'STUDIO LINE', 'STUDIO LINE'],
    // Read from the client's own product photos.
    [["L'Oréal", 'Men Expert', 'Pure Carbon'], 'MEN EXPERT', 'CARBON PROTECT'],
    [['Garnier', 'Botanic Therapy', 'Lightening Elixir'], 'BOTANIC THERAPY HAIR CARE', 'CHAMOMILE'],
    [["L'Oreal", 'Elvive', 'Sulfate Free Grow-In Booster'], 'ELVIVE HAIR CARE', 'GROWTH BOOSTER'],
    [["L'ORÉAL", 'ELVIVE', 'FULLY RESIST'], 'ELVIVE HAIR CARE', 'FULL RESIST'],
    [['Garnier', 'Fructis', 'UV Color Shield'], 'FRUCTIS HAIR CARE', 'STYLE'],
    [['Garnier', 'Ultra Doux', 'Avocado Oil & Shea Butter'], 'BOTANIC THERAPY HAIR CARE', 'AVOCADO OIL & SHEA BUTTER'],
    [
      ["L'Oréal Paris", null, 'Gentle Make-Up Remover Démaquillant Doux Eyes & Lips Yeux & Lèvres'],
      "L'ORÉAL DERMO EXPERTISE",
      'ΠΕΡΙΠΟΙΗΣΗ ΕΠΙΔΕΡΜΙΔΑΣ OTHER'
    ],
    // The brand name is not readable, but the range name is only used by that brand.
    [['ELVIVE', null, 'GLYCOLIC GLOSS'], 'ELVIVE HAIR CARE', 'GLYCOLIC GLOSS'],
    [[null, 'Elvive', 'Dream Long'], 'ELVIVE HAIR CARE', 'DREAM LONG'],
    [[null, 'Fructis', 'Hair Food'], 'FRUCTIS HAIR CARE', 'FOOD MENU'],
    [[null, 'REVITALIFT', 'LASER ΗΜΕΡΑΣ'], "L'ORÉAL DERMO EXPERTISE", 'ΠΕΡΙΠΟΙΗΣΗ ΕΠΙΔΕΡΜΙΔΑΣ REVITALIFT']
  ];

  for (const [[brand, subBrand, family], expectedSubBrand, expectedFamily] of cases) {
    const found = match(brand, subBrand, family);
    const label = [brand, subBrand, family].join(' | ');

    assert.ok(found, `no match for ${label}`);
    assert.equal(found.sub_brand, expectedSubBrand, label);
    assert.equal(found.family, expectedFamily, label);
  }
});

test('products that are not on the list are not matched', () => {
  const cases = [
    [null, null, null],
    ['Nivea', null, 'Soft'],
    ['Pantene', 'Pro-V', 'Total Repair'],
    ['Garnier', 'Fructis', 'Grow Strong'],
    ['Garnier', 'Ambre Solaire', null],
    ['Garnier', null, 'Vitamin Care'],
    ["L'Oréal Paris", 'Elvive', null],
    ["L'Oréal Paris", 'Elvive', 'Revitalift'],
    ["L'Oréal Paris", 'Men Expert', 'Vita Lift'],
    ["L'Oréal Paris", null, 'Other'],
    ["L'Oréal Paris", null, 'Micellar Water'],
    ['Garnier', 'Botanic Therapy', 'Hair Remedy'],
    ['Garnier', 'Ultra Doux', 'Oat Milk Delicacy'],
    [null, 'Elvive', null],
    [null, null, 'Dream Long']
  ];

  for (const [brand, subBrand, family] of cases) {
    assert.equal(match(brand, subBrand, family), null, [brand, subBrand, family].join(' | '));
  }
});
