import { parseJsonResponse, extractArray, stringOr } from './common.js';
import { findAwardedProduct } from '../utils/awardedMatch.js';
import { findAcceptedBy } from '../utils/acceptedMatch.js';

/**
 * Minimum confidence for awarding a product that is on the rewarded list.
 * Below it the model was guessing (blurred or half-hidden label), so the item
 * is reported but not awarded.
 */
export const MIN_AWARD_CONFIDENCE = 0.75;

/**
 * Minimum confidence for accepting a product (a L'Oréal Group product or a
 * product of the competition list). The same value as the award threshold
 * today, but a setting of its own, so it can change without touching awards.
 */
export const MIN_ACCEPT_CONFIDENCE = 0.75;

export const VALIDATION_STATUS = Object.freeze({
  VALID: 'valid',
  PARTIALLY_VALID: 'partially_valid',
  INVALID: 'invalid',
  NO_PACKAGING: 'no_packaging_detected'
});

export const NOT_AWARDED_REASON = Object.freeze({
  NOT_ON_LIST: 'not_on_list',
  LOW_CONFIDENCE: 'low_confidence'
});

// Models sometimes return the literal strings "null" / "unknown" instead of null.
const EMPTY_TEXT = new Set(['null', 'none', 'n/a', 'unknown', 'not readable', 'unreadable']);

const textOrNull = (value) => {
  const text = stringOr(value, null);
  if (text === null) return null;
  return EMPTY_TEXT.has(text.toLowerCase()) ? null : text;
};

const toQuantity = (value) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
};

const toConfidence = (value) => {
  const parsed = typeof value === 'string' ? Number.parseFloat(value) : value;
  if (!Number.isFinite(parsed)) return 0;
  return Math.min(1, Math.max(0, parsed));
};

const sumQuantity = (items) => items.reduce((total, item) => total + item.quantity, 0);

const resolveValidationStatus = (awardedCount, notAwardedCount) => {
  if (awardedCount === 0 && notAwardedCount === 0) return VALIDATION_STATUS.NO_PACKAGING;
  if (awardedCount === 0) return VALIDATION_STATUS.INVALID;
  if (notAwardedCount === 0) return VALIDATION_STATUS.VALID;
  return VALIDATION_STATUS.PARTIALLY_VALID;
};

/**
 * The model only reads brand / sub_brand / family / quantity / confidence.
 * Whether an item is awarded and whether it is accepted are decided here, by
 * comparing it with the lists saved in the code.
 */
const toItem = (raw) => {
  const brand = textOrNull(raw.brand);
  const subBrand = textOrNull(raw.sub_brand);
  const family = textOrNull(raw.family);
  const confidence = toConfidence(raw.confidence);

  const matched = findAwardedProduct({ brand, sub_brand: subBrand, family });
  const awarded = matched !== null && confidence >= MIN_AWARD_CONFIDENCE;

  let reason = null;
  if (!awarded) {
    reason = matched ? NOT_AWARDED_REASON.LOW_CONFIDENCE : NOT_AWARDED_REASON.NOT_ON_LIST;
  }

  // Accepted is wider than awarded: any L'Oréal Group product, plus the
  // client's competition list. A rewarded product is always accepted.
  const acceptedBy = findAcceptedBy({ brand, sub_brand: subBrand, family });
  const accepted = awarded || (acceptedBy !== null && confidence >= MIN_ACCEPT_CONFIDENCE);

  return {
    brand,
    sub_brand: subBrand,
    family,
    quantity: toQuantity(raw.quantity),
    confidence,
    accepted,
    accepted_by: acceptedBy,
    awarded,
    matched,
    reason
  };
};

export const parsePackagingResponse = (content) => {
  const parsed = parseJsonResponse(content);
  const items = extractArray(parsed, ['items', 'products', 'results'])
    .filter((item) => item && typeof item === 'object')
    .map(toItem);

  const awardedCount = sumQuantity(items.filter((item) => item.awarded));
  const notAwardedCount = sumQuantity(items.filter((item) => !item.awarded));
  const totalCount = awardedCount + notAwardedCount;
  const acceptedCount = sumQuantity(items.filter((item) => item.accepted));

  return {
    packaging_detected: totalCount > 0,
    validation_status: resolveValidationStatus(awardedCount, notAwardedCount),
    accepted_count: acceptedCount,
    not_accepted_count: totalCount - acceptedCount,
    awarded_count: awardedCount,
    not_awarded_count: notAwardedCount,
    total_count: totalCount,
    items
  };
};
