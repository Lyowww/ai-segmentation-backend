import test from 'node:test';
import assert from 'node:assert/strict';
import { AWARDED_RANGES } from '../data/awardedProducts.js';
import { COMPETITION_RANGES, LOREAL_GROUP_BRANDS } from '../data/acceptedProducts.js';
import {
  findAcceptedBy,
  findCompetitionProduct,
  findLorealGroupBrand
} from './acceptedMatch.js';

const product = (brand, subBrand, family) => ({ brand, sub_brand: subBrand, family });

test('the saved competition list still holds the whole client sheet', () => {
  const families = COMPETITION_RANGES.flatMap((range) => range.families);
  const rows = families.reduce((total, family) => total + family.types.length, 0);

  assert.equal(COMPETITION_RANGES.length, 2);
  assert.equal(rows, 2);
});

test('every brand of the rewarded list is a L\'Oréal Group brand', () => {
  for (const range of AWARDED_RANGES) {
    assert.ok(findLorealGroupBrand(product(range.brand, null, null)), range.brand);
  }
});

test('every keyword of every L\'Oréal Group brand finds a brand', () => {
  for (const entry of LOREAL_GROUP_BRANDS) {
    for (const keyword of entry.keywords) {
      assert.ok(findLorealGroupBrand(product(keyword, null, null)), `${entry.brand} / "${keyword}"`);
    }
    assert.ok(findLorealGroupBrand(product(entry.brand, null, null)), entry.brand);
  }
});

test('any product of a L\'Oréal Group brand is accepted by the brand rule', () => {
  const cases = [
    ['Garnier', 'Fructis', 'Grow Strong'],
    ['GARNIER', 'Ambre Solaire', null],
    ["L'Oréal Paris", 'Elvive', 'Dream Long'],
    ['L’ORÉAL PARIS', null, null],
    ["L'Oréal Professionnel", 'Serie Expert', 'Absolut Repair'],
    ['Maybelline New York', null, 'Lash Sensational'],
    ['NYX Professional Makeup', null, null],
    ['La Roche-Posay', 'Effaclar', null],
    ['Vichy', 'Dercos', null],
    ['CeraVe', null, 'Hydrating Cleanser'],
    ["Kiehl's", null, 'Ultra Facial Cream'],
    ['Kérastase', 'Nutritive', null],
    ['Lancôme', null, 'Génifique'],
    ['Viktor&Rolf', null, 'Flowerbomb'],
    [null, 'Garnier', 'Micellar Water'],
    // The brand name is not readable, but the range name is only used by that brand.
    [null, 'Elvive', 'Dream Long'],
    ['ELVIVE', null, 'GLYCOLIC GLOSS'],
    [null, 'Fructis', null],
    [null, 'REVITALIFT', 'LASER ΗΜΕΡΑΣ']
  ];

  for (const [brand, subBrand, family] of cases) {
    assert.equal(
      findAcceptedBy(product(brand, subBrand, family)),
      'loreal_brand',
      [brand, subBrand, family].join(' | ')
    );
  }
});

test('products of the competition list are accepted by the list rule', () => {
  const cases = [
    [['Nivea', 'Creme Care', 'Shower Cream'], 'Nivea', 'Crème care'],
    [['NIVEA', null, 'Crème Care'], 'Nivea', 'Crème care'],
    [['Pantene', 'Pro-V', 'Smooth & Silky'], 'Pantene', 'Pantene Silk Hair'],
    [['Pantene Pro-V', null, 'Silk Hair'], 'Pantene', 'Pantene Silk Hair'],
    [['PANTENE', 'Pro-V', 'Απαλά & Μεταξένια'], 'Pantene', 'Pantene Silk Hair']
  ];

  for (const [[brand, subBrand, family], expectedBrand, expectedFamily] of cases) {
    const item = product(brand, subBrand, family);
    const label = [brand, subBrand, family].join(' | ');

    assert.equal(findAcceptedBy(item), 'competition_list', label);
    assert.deepEqual(
      findCompetitionProduct(item),
      {
        brand: expectedBrand,
        sub_brand: COMPETITION_RANGES.find((range) => range.brand === expectedBrand).subBrand,
        family: expectedFamily
      },
      label
    );
  }
});

test('other products are not accepted', () => {
  const cases = [
    [null, null, null],
    ['Nivea', null, 'Soft'],
    ['Nivea', 'Men', 'Sensitive'],
    ['Pantene', 'Pro-V', 'Total Repair'],
    ['Dove', null, 'Creme Care'],
    ['Head & Shoulders', null, 'Silky Smooth'],
    ['Syoss', null, 'Keratin'],
    [null, null, 'Dream Long']
  ];

  for (const [brand, subBrand, family] of cases) {
    assert.equal(
      findAcceptedBy(product(brand, subBrand, family)),
      null,
      [brand, subBrand, family].join(' | ')
    );
  }
});
