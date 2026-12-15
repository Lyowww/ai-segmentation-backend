# L'Oréal Packaging Recognition

The **L'Oréal Packaging** tab is built for the L'Oréal take-back programme. A
customer brings back empty packaging; one photo of it tells us how many items
there are and, for each item, whether it is **accepted** and whether it is
**awarded**.

This page explains how the feature works, where the product lists live, how to
change them, and how it was tested. The exact request and response format of
the endpoint is in [server/README.md](../server/README.md#post-apianalyzepackaging).

## Contents

- [The two flags](#the-two-flags)
- [How a photo is processed](#how-a-photo-is-processed)
- [What the AI returns](#what-the-ai-returns)
- [What the endpoint returns](#what-the-endpoint-returns)
- [The product lists](#the-product-lists)
- [How matching works](#how-matching-works)
- [Changing the lists](#changing-the-lists)
- [Settings](#settings)
- [The screen](#the-screen)
- [Running and testing](#running-and-testing)
- [Test with the client's photos](#test-with-the-clients-photos)
- [Deployment](#deployment)
- [Known limits and open points](#known-limits-and-open-points)

## The two flags

| Flag | Meaning | Rule |
| --- | --- | --- |
| `accepted` | The item is taken back. | Any product of a L'Oréal Group brand, **or** a product on the client's competition list. |
| `awarded` | The item earns a reward. | A product on the client's "accepted & rewarded" list (brand + sub-brand + family). |

Both flags also need a confidence of **0.75 or higher**. An awarded item is
always accepted. An item can be accepted without being awarded (a Garnier
product whose family is not on the rewarded list, or a competition product).

Both flags are decided **in code**, by comparing what the AI read with lists
saved in the repository. The AI never decides them.

## How a photo is processed

1. The browser sends the photo to `POST /api/analyze/packaging` with the chosen
   provider (`openai` or `gemini`).
2. The backend prepares the image: at most 1024 px on the longest side, JPEG
   quality 0.60. A photo smaller than 768 px is enlarged to 768 px first (see
   [Settings](#settings)).
3. The AI model reads the labels and returns five attributes per item.
4. The parser compares each item with the lists and sets `accepted`,
   `awarded` and the counts.
5. The screen shows the result in three groups: accepted and awarded, accepted
   but not awarded, not accepted.

## What the AI returns

The prompt ([server/src/prompts/packaging.js](../server/src/prompts/packaging.js))
asks for these five attributes and nothing else:

| Attribute | Used for |
| --- | --- |
| `brand` | comparing with the lists |
| `sub_brand` | comparing with the lists |
| `family` | comparing with the lists |
| `quantity` | the counts |
| `confidence` | the 0.75 thresholds |

The prompt contains no product list and no L'Oréal rule. That keeps it short
and fast, and it means the lists can change without touching the prompt.

## What the endpoint returns

```jsonc
{
  "packaging_detected": true,
  "validation_status": "partially_valid", // about awards only
  "accepted_count": 4,
  "not_accepted_count": 1,
  "awarded_count": 2,
  "not_awarded_count": 3,
  "total_count": 5,
  "items": [
    {
      "brand": "Garnier",
      "sub_brand": "Fructis",
      "family": "Keratin Sleek",
      "quantity": 2,
      "confidence": 0.93,
      "accepted": true,
      "accepted_by": "loreal_brand", // or "competition_list", or null
      "awarded": true,
      "matched": { "brand": "GARNIER", "sub_brand": "FRUCTIS HAIR CARE", "family": "KERATIN SLEEK" },
      "reason": null // or "not_on_list", "low_confidence" (about the award)
    }
  ]
}
```

- All counts are sums of `quantity`.
- `accepted_by` is the acceptance rule the item matched. It can be set while
  `accepted` is `false`: that means the rule matched but the confidence was
  under 0.75.
- `matched` is the entry of the rewarded list, with the names exactly as the
  client wrote them.
- `validation_status` is `valid` (everything awarded), `partially_valid`,
  `invalid` (nothing awarded) or `no_packaging_detected`. It does not look at
  `accepted`.

## The product lists

| File | Content | Source |
| --- | --- | --- |
| [server/src/data/awardedProducts.js](../server/src/data/awardedProducts.js) | `AWARDED_RANGES`: the rewarded products. 99 sheet rows = 7 sub-brands, 43 brand / sub-brand / family combinations. | Client sheet "LOREAL ACCEPTED&REWARDED BRANDS" |
| [server/src/data/acceptedProducts.js](../server/src/data/acceptedProducts.js) | `COMPETITION_RANGES`: accepted, not rewarded (Nivea Crème care, Pantene Silk Hair). | Client sheet "COMPETITION ACCEPTEDNOTREWARDED" |
| [server/src/data/acceptedProducts.js](../server/src/data/acceptedProducts.js) | `LOREAL_GROUP_BRANDS`: 45 brands of L'Oréal Group. | **Written by us** from public knowledge; to be confirmed with the client. |

In the two client lists, `brand`, `subBrand`, `family` and `types` are copied
from the sheet. The `...Keywords` arrays are ours: they are the names printed
on the packs, because several names on the sheet are internal (the family
`FOOD MENU` is sold as "Hair Food", `CARBON PROTECT` includes "Pure Carbon").
`types` (category and sub category) is kept for reference and is **not**
compared.

## How matching works

The code is in [server/src/utils/listMatch.js](../server/src/utils/listMatch.js),
used by `awardedMatch.js` and `acceptedMatch.js`.

1. The three texts the AI read (`brand`, `sub_brand`, `family`) are joined into
   one string, so it does not matter in which field the AI put a name.
2. The string and the keywords are normalised: lower case, accents removed
   (é, Greek tonos), apostrophes dropped (`L'Oréal` becomes `loreal`),
   punctuation turned into spaces.
3. Keywords match **whole words** only: `vitamin c` does not match
   "vitamin care".
4. A rewarded or competition entry matches when the text contains its
   **brand** keyword, its **range** keyword and one of its **family** keywords.
5. Two ranges have no reliable name on packs (Garnier Skin Active, L'Oréal
   Dermo Expertise, marked `rangeOnLabel: false`). They match on brand +
   family, as long as no other listed range is named.
6. A range name that only one brand uses also counts as the brand (Elvive,
   Fructis, Botanic Therapy / Ultra Doux, Men Expert, Studio Line, Revitalift,
   Age Perfect). On small or cropped photos the brand name itself is often not
   readable.
7. When several entries match, the one with the longest keyword wins.
8. A L'Oréal Group brand matches when the text contains one of its keywords;
   range and family do not matter.

## Changing the lists

After any change, run the checks and restart the backend (it does not reload
by itself):

```bash
npm --prefix server test
```

**Add a label name to a rewarded family.** In `awardedProducts.js`, add the
name to the family's `keywords`, in lower case, without accents or
punctuation:

```js
{
  family: 'CARBON PROTECT',
  keywords: ['carbon protect', 'pure carbon', 'carbon'],
  types: [ /* from the sheet, not compared */ ]
}
```

**Add a rewarded family.** Add a `{ family, keywords, types }` entry to the
`families` of its sub-brand. The check "the saved list still holds the whole
client sheet" counts ranges, families and rows; update its numbers.

**Add a competition product.** Add an entry to `COMPETITION_RANGES` in
`acceptedProducts.js`, in the same shape as a rewarded range.

**Accept another L'Oréal Group brand.** Add one line to `LOREAL_GROUP_BRANDS`:

```js
{ brand: 'Example Brand', keywords: ['example brand'] },
```

Keep keywords specific. A short common word (for example `style` or `carbon`)
is fine inside one range, because the brand and range must match too, but it
awards every product of that range whose label contains the word.

## Settings

| Setting | Value | Where |
| --- | --- | --- |
| Minimum confidence to award | 0.75 (`MIN_AWARD_CONFIDENCE`) | [server/src/parsers/packaging.js](../server/src/parsers/packaging.js) |
| Minimum confidence to accept | 0.75 (`MIN_ACCEPT_CONFIDENCE`), a setting of its own | same file |
| Largest image side sent to the AI | 1024 px, JPEG quality 0.60 | `COMPRESSION_PRESETS.packaging` in [server/src/compression.js](../server/src/compression.js) |
| Smallest image side | 768 px (`minDimension`): smaller photos are enlarged first | same preset; no other screen enlarges |
| Temperature | 0 | [server/src/controllers/packaging.js](../server/src/controllers/packaging.js) |
| Gemini thinking level | `low`, for this endpoint only | same file |
| Models | `gpt-4.1`, `gemini-3-flash-preview` | `OPENAI_MODEL`, `GEMINI_MODEL` in `server/.env` |

Why photos are enlarged: on 245 px catalogue photos the model misread or
skipped the family name. Enlarged to 768 px, it read them correctly. Normal
phone photos are larger than 768 px and are not affected.

Why Gemini thinking is `low`: with the default it took about 7 seconds for the
same result; with `low` about 2.3 seconds.

## The screen

[src/PackagingRecognition.js](../src/PackagingRecognition.js) is the tab
labelled **L'Oréal Packaging**; it is the tab selected when the app opens. It
has an upload / camera area and an AI selector (OpenAI or Gemini 3 Flash).

After analysis it shows:

- a status banner (about awards: valid, partially valid, invalid, no packaging);
- four counters: Accepted, Awarded, Not accepted, Total items;
- **Accepted and awarded**: what the AI read, the matched list entry, the
  confidence;
- **Accepted, not awarded**: why it is accepted (L'Oréal Group product, or on
  the competition list) and why it is not awarded;
- **Not accepted**: the reason (not a L'Oréal Group product and not on the
  competition list, or the confidence is too low);
- the request time and the token usage.

The screen calls the backend through `analyzePackaging()` in
[src/api/client.js](../src/api/client.js). The API keys stay on the server.

## Running and testing

The backend needs Node 18.17 or newer. Node 20 runs both parts and is used in
the container.

```bash
npm --prefix server install
```

```bash
npm --prefix server start
```

```bash
npm start
```

The backend listens on port 3001 and needs `server/.env` (copy
`server/.env.example` and fill in `OPENAI_API_KEY` and `GEMINI_API_KEY`). The
web app runs on port 3000 and calls `http://localhost:3001/api` unless
`REACT_APP_API_URL` says otherwise.

```bash
npm --prefix server test
```

The checks use Node's built-in test runner and make no AI calls:

| File | What it checks |
| --- | --- |
| `utils/awardedMatch.test.js` | The rewarded list is complete; text normalising; typical AI output matches the right entry; products that are not listed do not match. |
| `utils/awardedMatch.clientNames.test.js` | Every product name on the client's photo sheet matches its own row. |
| `utils/acceptedMatch.test.js` | L'Oréal Group brands and competition products are accepted; other products are not. |
| `parsers/packaging.test.js` | Flags, reasons, counts and status, including low confidence and messy AI output. |
| `compression.test.js` | Small photos are enlarged for this preset only; other presets never enlarge. |

To try the endpoint without the screen:

```bash
curl -X POST http://localhost:3001/api/analyze/packaging -F image=@/path/to/photo.jpg -F provider=openai
```

## Test with the client's photos

The client's file `AB-Takeback-Product-Photos.xlsx` has one product photo for
each of the 99 rewarded rows (98 different photos; two rows share one). On
8 December 2026 every photo was run through the screen with OpenAI.

| | Awarded |
| --- | --- |
| Before the fixes | 78 of 98 |
| After the fixes | 90 of 98 |

The fixes were the photo enlargement, the range-name-as-brand rule, new label
keywords (Pure Carbon, Lightening Elixir, Sun-Kissed, Ultra Doux, hairspray,
booster) and the match for the sheet's `OTHER` row.

The 8 photos that are still not awarded show no readable front label:

| Sheet row | Product | Why |
| --- | --- | --- |
| 20 | Elvive Growth Booster conditioner | Advert; the pack is too small to read |
| 21 | Elvive Hydra Hyaluronic conditioner | Back label only |
| 25 | Ultra Doux Grape Moisture leave-in | Advert; the pack is too small to read |
| 32 | Botanic Therapy Hair Remedy mask | "Hair Remedy" is read, the avocado variant is not |
| 34 | Honey Treasures Hair Remedy mask | Before/after hair picture, no product |
| 38 | Elvive Color Vive Purple mask | Back of the tube |
| 58 | Fructis Vitamin & Strength shampoo | Back label only |
| 85 | Garnier Vitamin C cleansing gel | Back label only |

Gemini was not used for this run: its free tier allows 20 requests a day.

## Deployment

The app is deployed on [Render](https://render.com) as one Docker web service,
`recypic-loreal`, defined in [render.yaml](../render.yaml). It serves the React
build and the API from the same address: https://recypic-loreal.onrender.com

- **A push to the `loreal` branch redeploys the site.** It takes a few minutes.
- The [Dockerfile](../Dockerfile) builds the React app with
  `REACT_APP_API_URL=/api` and starts `server/src/serve.js`.
- `OPENAI_API_KEY` and `GEMINI_API_KEY` are stored in Render's environment
  variables, never in the repository.
- The service is on the free plan: after about 15 minutes without requests it
  sleeps, and the next request takes about a minute.

## Known limits and open points

- **Product type is not compared.** The rewarded list names a type for every
  row (shampoo, conditioner, mask). A Hair Food shampoo is awarded although
  only the mask is listed. The types are saved, so the check can be added.
- **The L'Oréal Group brand list is ours.** It should be confirmed with the
  client.
- **Pantene keywords are a guess.** The sheet says "Pantene Silk Hair", which
  is not a pack name we know; the code matches "silk", "silky" and the Greek
  "μεταξένια".
- **Hair Remedy masks.** A Botanic Therapy "Hair Remedy" jar whose variant is
  not readable is accepted but not awarded. Awarding every Hair Remedy mask
  would also reward variants that are not on the list.
- **Notes in the client's photo sheet.** Row 97 (Fructis Style hairspray) asks
  to confirm the item with AB before treating it as eligible; rows 82 and 86
  (Hyaluronic Aloe) ask to confirm the HYALURON+ family label. All three are
  currently awarded.
- **The status banner looks at awards only.** A photo with accepted items and
  no awarded item is shown as invalid.
- **Real customer photos are not tested yet.** The client's photos are small
  catalogue pictures, one product each. Photos of several used packs taken
  with a phone may read differently.
- **Gemini free tier.** 20 requests a day per model; after that Gemini answers
  with an error until the daily reset. OpenAI has no such limit.
