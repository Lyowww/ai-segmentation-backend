import { LOREAL_GROUP_BRANDS, COMPETITION_RANGES } from '../data/acceptedProducts.js';
import { createBrandMatcher, createProductMatcher } from './listMatch.js';

/** The rule a product is accepted by. */
export const ACCEPTED_BY = Object.freeze({
  LOREAL_BRAND: 'loreal_brand',
  COMPETITION_LIST: 'competition_list'
});

/**
 * @returns {string|null} the L'Oréal Group brand the text names, or null
 */
export const findLorealGroupBrand = createBrandMatcher(LOREAL_GROUP_BRANDS);

/**
 * Same rule as the rewarded list: brand + range + family.
 *
 * @returns {{brand: string, sub_brand: string, family: string}|null} the entry
 *   of the client's competition list, or null
 */
export const findCompetitionProduct = createProductMatcher(COMPETITION_RANGES);

/**
 * Which acceptance rule a detected product matches: any product of a L'Oréal
 * Group brand, or a product of the client's competition list.
 *
 * @param {{brand?: string, sub_brand?: string, family?: string}} product
 * @returns {'loreal_brand'|'competition_list'|null}
 */
export const findAcceptedBy = (product) => {
  if (findLorealGroupBrand(product)) return ACCEPTED_BY.LOREAL_BRAND;
  if (findCompetitionProduct(product)) return ACCEPTED_BY.COMPETITION_LIST;
  return null;
};
