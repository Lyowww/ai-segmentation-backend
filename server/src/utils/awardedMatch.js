import { AWARDED_RANGES } from '../data/awardedProducts.js';
import { createProductMatcher } from './listMatch.js';

export { normalizeLabelText } from './listMatch.js';

/**
 * Look a detected product up in the client's rewarded list.
 *
 * A list entry matches when the text the model read names its brand, its range
 * and one of its family keywords; the rules are in `createProductMatcher`
 * (`listMatch.js`).
 *
 * @param {{brand?: string, sub_brand?: string, family?: string}} product
 * @returns {{brand: string, sub_brand: string, family: string}|null} the list
 *   entry with the names as written on the client's sheet, or null
 */
export const findAwardedProduct = createProductMatcher(AWARDED_RANGES);
