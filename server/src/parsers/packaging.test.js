import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePackagingResponse } from './packaging.js';

const parse = (items) => parsePackagingResponse(JSON.stringify({ items }));

test('listed products are awarded, everything else is kept with awarded: false', () => {
  const data = parse([
    { brand: 'Garnier', sub_brand: 'Fructis', family: 'Keratin Sleek', quantity: 2, confidence: 0.93 },
    { brand: "L'Oréal Paris", sub_brand: 'Elvive', family: 'Dream Long', quantity: 1, confidence: 0.9 },
    { brand: 'Nivea', sub_brand: null, family: 'Soft', quantity: 1, confidence: 0.95 }
  ]);

  assert.equal(data.packaging_detected, true);
  assert.equal(data.validation_status, 'partially_valid');
  assert.equal(data.awarded_count, 3);
  assert.equal(data.not_awarded_count, 1);
  assert.equal(data.total_count, 4);

  assert.deepEqual(data.items[0], {
    brand: 'Garnier',
    sub_brand: 'Fructis',
    family: 'Keratin Sleek',
    quantity: 2,
    confidence: 0.93,
    accepted: true,
    accepted_by: 'loreal_brand',
    awarded: true,
    matched: { brand: 'GARNIER', sub_brand: 'FRUCTIS HAIR CARE', family: 'KERATIN SLEEK' },
    reason: null
  });
  assert.equal(data.items[2].awarded, false);
  assert.equal(data.items[2].matched, null);
  assert.equal(data.items[2].reason, 'not_on_list');
});

test('a listed product read with low confidence is not awarded', () => {
  const data = parse([
    { brand: 'Garnier', sub_brand: 'Fructis', family: 'Hair Food', quantity: 1, confidence: 0.6 }
  ]);

  assert.equal(data.validation_status, 'invalid');
  assert.equal(data.awarded_count, 0);
  assert.equal(data.items[0].awarded, false);
  assert.equal(data.items[0].reason, 'low_confidence');
  assert.equal(data.items[0].matched.family, 'FOOD MENU');
});

test('L\'Oréal Group and competition-list products are accepted without being awarded', () => {
  const data = parse([
    { brand: 'Garnier', sub_brand: 'Fructis', family: 'Keratin Sleek', quantity: 2, confidence: 0.93 },
    { brand: 'Garnier', sub_brand: 'Fructis', family: 'Grow Strong', quantity: 1, confidence: 0.9 },
    { brand: 'Maybelline New York', sub_brand: null, family: 'Lash Sensational', quantity: 1, confidence: 0.85 },
    { brand: 'Nivea', sub_brand: 'Creme Care', family: 'Shower Cream', quantity: 1, confidence: 0.9 },
    { brand: 'Pantene', sub_brand: 'Pro-V', family: 'Smooth & Silky', quantity: 3, confidence: 0.8 },
    { brand: 'Nivea', sub_brand: null, family: 'Soft', quantity: 1, confidence: 0.95 }
  ]);

  assert.deepEqual(
    data.items.map(({ accepted, accepted_by: acceptedBy, awarded, reason }) => ({
      accepted, acceptedBy, awarded, reason
    })),
    [
      { accepted: true, acceptedBy: 'loreal_brand', awarded: true, reason: null },
      { accepted: true, acceptedBy: 'loreal_brand', awarded: false, reason: 'not_on_list' },
      { accepted: true, acceptedBy: 'loreal_brand', awarded: false, reason: 'not_on_list' },
      { accepted: true, acceptedBy: 'competition_list', awarded: false, reason: 'not_on_list' },
      { accepted: true, acceptedBy: 'competition_list', awarded: false, reason: 'not_on_list' },
      { accepted: false, acceptedBy: null, awarded: false, reason: 'not_on_list' }
    ]
  );

  assert.equal(data.accepted_count, 8);
  assert.equal(data.not_accepted_count, 1);
  assert.equal(data.total_count, 9);

  // The award side is not affected by the accepted flag.
  assert.equal(data.awarded_count, 2);
  assert.equal(data.not_awarded_count, 7);
  assert.equal(data.validation_status, 'partially_valid');
});

test('a product read with low confidence is not accepted', () => {
  const data = parse([
    { brand: 'Garnier', sub_brand: null, family: null, quantity: 1, confidence: 0.6 },
    { brand: 'Nivea', sub_brand: null, family: 'Creme Care', quantity: 1, confidence: 0.74 },
    { brand: 'Garnier', sub_brand: null, family: null, quantity: 1, confidence: 0.75 }
  ]);

  assert.deepEqual(
    data.items.map(({ accepted, accepted_by: acceptedBy }) => ({ accepted, acceptedBy })),
    [
      { accepted: false, acceptedBy: 'loreal_brand' },
      { accepted: false, acceptedBy: 'competition_list' },
      { accepted: true, acceptedBy: 'loreal_brand' }
    ]
  );
  assert.equal(data.accepted_count, 1);
  assert.equal(data.not_accepted_count, 2);
});

test('messy model output is normalised', () => {
  const data = parse([
    { brand: 'null', sub_brand: 'unknown', family: '', quantity: '3', confidence: '0.9' },
    { brand: 'Garnier', family: 'Vitamin C', confidence: 7 }
  ]);

  assert.deepEqual(
    data.items.map(({ brand, sub_brand, family, quantity, confidence, accepted, awarded }) => ({
      brand, sub_brand, family, quantity, confidence, accepted, awarded
    })),
    [
      { brand: null, sub_brand: null, family: null, quantity: 3, confidence: 0.9, accepted: false, awarded: false },
      { brand: 'Garnier', sub_brand: null, family: 'Vitamin C', quantity: 1, confidence: 1, accepted: true, awarded: true }
    ]
  );
  assert.equal(data.validation_status, 'partially_valid');
});

test('an empty photo and an all-awarded photo get the right status', () => {
  assert.deepEqual(parse([]), {
    packaging_detected: false,
    validation_status: 'no_packaging_detected',
    accepted_count: 0,
    not_accepted_count: 0,
    awarded_count: 0,
    not_awarded_count: 0,
    total_count: 0,
    items: []
  });

  const allAwarded = parse([
    { brand: "L'Oréal Men Expert", sub_brand: null, family: 'Barber Club', quantity: 1, confidence: 0.8 }
  ]);
  assert.equal(allAwarded.validation_status, 'valid');
  assert.equal(allAwarded.accepted_count, 1);
});
