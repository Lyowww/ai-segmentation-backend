/**
 * L'Oréal take-back packaging prompt.
 *
 * The model only reads what is needed to compare a product with the client's
 * rewarded list: brand, sub_brand and family, plus quantity (for the counts)
 * and confidence (for the award threshold). It does not judge anything and no
 * product list is embedded, which keeps the call short and fast. The
 * comparison happens in code: `utils/awardedMatch.js` against
 * `data/awardedProducts.js`.
 */
const PROMPT = `Find every consumer product packaging item in this photo (bottle, tube, jar, pump, spray, stick, box, sachet) and read its label.

Return ONLY valid JSON:
{
  "items": [
    {
      "brand": "brand on the pack, e.g. Garnier, or null",
      "sub_brand": "range name, e.g. Fructis, or null",
      "family": "product line / variant name, e.g. Keratin Sleek, or null",
      "quantity": 1,
      "confidence": 0.0-1.0
    }
  ]
}

Rules:
- Report every packaging item of any brand, including partly hidden ones. Identical items go in ONE entry with "quantity"; different products get separate entries.
- Copy the names as printed on the pack, in the language printed. Use null for anything you cannot read or recognise; never invent a name.
- If a name is not fully readable but you recognise the product from its shape, colours and label design, fill it in and lower the confidence.
- confidence = how sure you are of brand, sub_brand and family together.
- Ignore anything that is not product packaging.
- If no packaging is visible return {"items": []}.
- No markdown or extra text.`;

export const getPackagingPrompt = () => PROMPT;
