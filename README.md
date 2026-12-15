# Recypic - AI Waste Segmentation & Recognition Demo

Recypic is a React-based web application that leverages AI vision models (OpenAI GPT-4.1 and Google Gemini 3 Flash) to analyze images and videos of transparent waste containers, bags, and caddies. It detects and classifies food waste, recyclable materials, contamination, and consumer products — providing actionable sorting guidance for waste management.

---

## Table of Contents

- [Features](#features)
- [Application Screens](#application-screens)
  - [Multi Object Identification](#1-multi-object-identification-default)
  - [Single Image Analysis](#2-single-image-analysis)
  - [Food Waste Recognition](#3-food-waste-recognition)
  - [Bag Recyclables Detection](#4-bag-recyclables-detection)
  - [Video Identification (Standalone)](#5-video-identification-standalone)
  - [L'Oréal Packaging Recognition](#6-loréal-packaging-recognition)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running the App](#running-the-app)
- [Project Structure](#project-structure)
- [Architecture](#architecture)
  - [AI Provider Integration](#ai-provider-integration)
  - [Image Compression Pipeline](#image-compression-pipeline)
  - [Prompt Engineering](#prompt-engineering)
  - [Response Parsing & Normalization](#response-parsing--normalization)
  - [Token Usage & Cost Tracking](#token-usage--cost-tracking)
  - [Confidence Scoring](#confidence-scoring)
- [API Response Schemas](#api-response-schemas)
  - [Product Identification Schema](#product-identification-schema)
  - [Food Waste Recognition Schema](#food-waste-recognition-schema)
  - [Recyclables Detection Schema](#recyclables-detection-schema)
  - [Capsule Group Counting Schema (Video v4)](#capsule-group-counting-schema-video-v4)
- [Utilities Reference](#utilities-reference)
- [Standalone Scripts](#standalone-scripts)
- [Configuration Details](#configuration-details)
  - [Supported AI Models](#supported-ai-models)
  - [Compression Presets per Screen](#compression-presets-per-screen)
  - [Pricing Table](#pricing-table)
- [Development](#development)
  - [Available Scripts](#available-scripts)
  - [ESLint Configuration](#eslint-configuration)
  - [Browser Support](#browser-support)
- [Security Considerations](#security-considerations)
- [License](#license)

---

## Features

- **Multi-provider AI vision** — switch between OpenAI GPT-4.1 and Google Gemini 3 Flash with a dropdown
- **Product identification** — detects brand, category, material, color, and bounding boxes of consumer products
- **Food waste detection** — identifies organic food waste inside transparent caddies/bins
- **Contamination analysis** — flags non-organic items (packaging, wrappers, foil) that should be removed before composting
- **Recyclables detection** — identifies hard plastics, soft plastics, paper/cardboard, glass, and metals
- **Residue detection** — spots containers with visible food/drink residue remaining inside
- **Bounding box visualization** — draws color-coded bounding boxes on detected products with labels
- **Dual-image comparison** — analyze two images side-by-side and merge/compare results
- **Video analysis** — extract product identification from video files
- **L'Oréal take-back recognition** — counts returned packaging in a photo and flags each item as accepted and/or awarded against the client's product lists
- **Multiple prompt versions** — v1 (detailed), v2 (medium), v3 (fast), v4 (capsule counting)
- **Real-time cost tracking** — displays input/output tokens and estimated API cost per request
- **Client-side image compression** — reduces image size before API calls to minimize token usage and cost
- **Camera capture support** — take photos directly from device camera (mobile or webcam)
- **Container fullness metrics** — categorizes container fill level as "medium" or "high"

---

## Application Screens

The app uses a tab-based navigation system with four main screens. A fifth component (Video Identification) exists as a standalone module.

A further tab, **L'Oréal Packaging**, was added for the L'Oréal take-back programme. It is described in [section 6](#6-loréal-packaging-recognition) and is the tab selected when the app opens.

### 1. Multi Object Identification (Default)

**Component:** `MultiObjectIdentification.js`
**Tab label:** "Multi Object"

Analyzes **two images** side-by-side of transparent waste containers. Each image is processed independently through the selected AI provider, then results are merged and deduplicated.

**Key features:**
- Upload or capture two separate images
- Three viewing tabs: **Merged** (combined results), **Image 1**, **Image 2**
- Prompt versions: v1 (full detail with bounding boxes), v2 (medium detail), v3 (fast/minimal)
- Default provider: Gemini
- Capsule group detection for counting identical items (e.g., Nespresso capsules)
- Image compression: 512px max dimension, 0.7 quality

**Detection outputs:**
- Products with brand, category, material, color, confidence scores, and bounding boxes
- Food waste items
- Containers with visible food/drink residue
- Organics contamination items

---

### 2. Single Image Analysis

**Component:** Built into `App.js`
**Tab label:** "Single Image"

Processes a **single image** with full product identification and bounding box visualization drawn directly onto the image canvas.

**Key features:**
- Upload or capture one image
- Prompt versions: v1 (full detail with bounding boxes, color, contamination), v2 (medium — no bbox/color), v3 (fast — category and material only)
- Default provider: OpenAI
- Bounding boxes are drawn onto a canvas overlay with HSL-rotated colors per product and labeled with product ID and brand
- Progress bar with elapsed time counter during processing
- Image compression: 768px max dimension, 0.18 quality

**Detection outputs:**
- Products with brand, category, material, color, confidence scores, and normalized bounding boxes (0.0–1.0)
- Food waste items
- Containers with visible food/drink residue (strict visibility rules — no inference from labels)
- Organics contamination present flag and item list

---

### 3. Food Waste Recognition

**Component:** `FoodWasteRecognition.js`
**Tab label:** "Food Waste"

Specialized analysis for **transparent food-waste caddies/bins**. Uses an externalized prompt from `src/prompts/foodWasteRecognitionPrompt.js` optimized for detecting organic waste and identifying contamination that needs removal before composting.

**Key features:**
- Single image upload or camera capture
- Externalized, highly detailed prompt with specific guidance for transparent containers
- Safety-net function `deriveRecyclablesFromText()` — if the AI model fails to populate recyclables fields, this regex-based fallback infers recyclable items from the contamination text
- Default provider: OpenAI
- Image compression: 768px max dimension, 0.18 quality

**Detection outputs:**
- `has_organic_food_waste` — boolean flag for any food/organic matter
- `food_waste_confidence` — 0.0–1.0 confidence score
- `organics_contamination_present` — boolean flag for non-organic items
- `organics_contamination_items` — list of items to remove before organic bin
- `recyclables_present` — boolean flag for recyclable items
- `recyclable_items` — list of recyclable items detected
- `other_items` — non-food, non-packaging items with brand/category/material/color/bbox

**Contamination categories detected:**
- Hard packaging: plastic bottles, aluminium cans, glass jars, rigid plastic tubs
- Soft packaging: plastic film, bags, wrappers, cling wrap, pouches/sachets
- Paper packaging: cardboard, cartons, sleeves, paper bags
- Other: stickers, labels, rubber bands, cutlery, foil, napkins, paper towels

---

### 4. Bag Recyclables Detection

**Component:** `MultiObjectRecyclables.js`
**Tab label:** "Bag Recyclables"

Focused analysis for **transparent recycling bags**, detecting recyclable items and assessing contamination/residue.

**Key features:**
- Single image upload or camera capture
- Inline prompt with detailed scanning instructions and anti-miss rules
- Uses `contaminationItemsFromResponse()` utility for legacy response format migration
- Default provider: OpenAI
- Higher compression quality (1024px max, 0.4 quality) to preserve subtle detail needed for residue/contamination detection

**Detection outputs:**
- Items list with category, material, brand, color, confidence scores, and bounding boxes
- Food detection (has_food flag and food_items list)
- Contamination assessment (is_contaminated flag and contamination_items list)
- Per-item residue detection

---

### 5. Video Identification (Standalone)

**Component:** `MultiObjectVideoIdentification.js`
**Not in tab navigation** — standalone component for integration elsewhere.

Processes **video files** of transparent containers for product identification.

**Key features:**
- Video file upload or camera recording
- Four prompt versions:
  - **v1** — Full detail: brand, category, material, color, cap_color, z-index depth, visible_part percentage, bounding boxes
  - **v2** — Medium: brand, category, material only (no bbox/color/depth)
  - **v3** — Fast: category and material only
  - **v4** — Capsule counting: approximate count with min/max range for uniform items (e.g., Nespresso capsules)
- Dual response parsers: `parseAPIResponse()` for v1–v3, `parseCapsuleGroupResponse()` for v4
- Default provider: Gemini (better video support)

### 6. L'Oréal Packaging Recognition

**Component:** `PackagingRecognition.js`
**Tab label:** L'Oréal Packaging (the tab selected when the app opens)
**Backend endpoint:** `POST /api/analyze/packaging`

Built for the L'Oréal take-back programme. One photo of returned packaging is analysed, every packaging item is counted, and each item gets two flags:

- **`accepted`** — any product of a L'Oréal Group brand, or a product on the client's competition list
- **`awarded`** — a product on the client's "accepted & rewarded" list (brand + sub-brand + family)

**Key features:**
- The AI only reads five attributes per item: `brand`, `sub_brand`, `family`, `quantity`, `confidence`
- Both flags are decided in code against lists saved in `server/src/data/`, so the lists can change without touching the prompt
- Each flag needs a confidence of 0.75 or higher
- Photos smaller than 768 px are enlarged before analysis so small label text stays readable
- Results are shown in three groups: accepted and awarded, accepted but not awarded, not accepted
- The API keys stay on the backend; this screen does not call the AI providers from the browser

**Documentation:**
- [docs/loreal-packaging.md](docs/loreal-packaging.md) — how it works, the product lists and how to change them, settings, tests, deployment, known limits
- [server/README.md](server/README.md#post-apianalyzepackaging) — request and response format of the endpoint

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | React | 19.2.x |
| Build Tool | Create React App | 5.0.1 |
| AI (OpenAI) | `openai` SDK | 6.10.x |
| AI (Google) | `@google/generative-ai` SDK | 0.24.x |
| Image Processing (Node) | `sharp` | 0.34.x |
| Image Processing (Browser) | `jimp` | 1.6.x |
| Object Detection | `@roboflow/inference-sdk` | 0.1.x |
| Testing | Jest (via react-scripts) | — |
| Linting | ESLint (react-app preset) | — |

---

## Getting Started

### Prerequisites

- **Node.js** >= 16.x
- **npm** >= 8.x
- An **OpenAI API key** with GPT-4.1 vision access
- A **Google Gemini API key** (Gemini 3 Flash works on the free tier)

### Installation

```bash
git clone <repository-url>
cd ai-segmentation-demo
npm install
```

### Environment Variables

Create a `.env` file in the project root (optional — keys can also be hardcoded in source):

```env
REACT_APP_GEMINI_API_KEY=your_gemini_api_key_here
```

> **Note:** The OpenAI API key is currently configured directly in source files. The Gemini key falls back to a hardcoded value if the environment variable is not set.

### Running the App

```bash
# Development server (http://localhost:3000)
npm start

# Production build
npm run build

# Run tests
npm test
```

---

## Project Structure

```
ai-segmentation-demo/
├── public/                          # Static assets and index.html
├── src/
│   ├── App.js                       # Main app: navigation + Single Image screen
│   ├── App.css                      # Global styles (shared across all screens)
│   ├── index.js                     # CRA entry point, renders <App />
│   ├── index.css                    # Base CSS reset/styles
│   ├── FoodWasteRecognition.js      # Food Waste screen component (715 lines)
│   ├── MultiObjectIdentification.js # Multi Object screen component (dual-image)
│   ├── MultiObjectRecyclables.js    # Bag Recyclables screen component (543 lines)
│   ├── MultiObjectVideoIdentification.js # Video analysis component (840 lines, standalone)
│   ├── components/
│   │   ├── UsageDetails.js          # Token usage & cost display component
│   │   └── RequestDuration.js       # Request timing display component
│   ├── prompts/
│   │   └── foodWasteRecognitionPrompt.js  # Externalized food waste prompt
│   └── utils/
│       ├── usage.js                 # Token counting, cost calculation, usage merging
│       ├── contamination.js         # Parse contamination items (handles legacy formats)
│       └── fullness.js              # Container fullness metric normalization
├── convertAI.js                     # Standalone Node.js script for image compression via sharp
├── package.json
├── CLAUDE.md                        # AI assistant project context file
└── README.md                        # This file
```

---

## Architecture

### AI Provider Integration

Each screen component contains its own `callOpenAIAPI()` and `callGeminiAPI()` functions. The active provider is selected via a dropdown (`apiProvider` state: `'openai'` | `'gemini'`).

**OpenAI Integration:**
```
SDK: openai (with dangerouslyAllowBrowser: true — no backend)
Model: gpt-4.1
Temperature: 0.1 (near-deterministic)
Response format: { type: "json_object" } (enforced JSON output)
Image input: Full data URL passed as image_url content block
```

**Gemini Integration:**
```
SDK: @google/generative-ai
Model: gemini-3-flash-preview
Image input: Base64-encoded inline data with MIME type
Post-processing: Strip markdown code fences (```json ... ```) before JSON parsing
```

**Provider selection flow:**
1. User selects provider from dropdown
2. `callAPI()` dispatches to `callOpenAIAPI()` or `callGeminiAPI()`
3. Image is compressed client-side before being sent
4. Response is JSON-parsed and normalized through `parseAPIResponse()`
5. Usage statistics are extracted via `buildUsageSummary()`

### Image Compression Pipeline

All images are compressed client-side using an HTML Canvas before being sent to the AI APIs. This reduces token consumption and API cost.

**How it works:**
1. The original image file is loaded into an `<img>` element via `URL.createObjectURL()`
2. The image is scaled down to fit within `maxDimension` while maintaining aspect ratio
3. The scaled image is drawn onto a `<canvas>` element
4. The canvas is exported as a JPEG blob with the configured `quality` setting
5. The blob is wrapped in a `File` object for API consumption

**Compression is intentionally tuned per screen** — screens that need to detect subtle details (residue, thin film, faded labels) use higher quality settings:

| Screen | Max Dimension | JPEG Quality | Rationale |
|--------|:------------:|:------------:|-----------|
| Single Image | 768px | 0.18 | Balanced — general product detection |
| Multi Object | 512px | 0.70 | Smaller size for dual-image processing |
| Food Waste | 768px | 0.18 | Standard quality for caddy analysis |
| Bag Recyclables | 1024px | 0.40 | Higher quality — subtle contamination/residue detection |

> **Warning:** Do not unify compression settings without understanding the detection accuracy tradeoffs. Each preset is calibrated for its specific use case.

### Prompt Engineering

Prompts are a core part of the product and are highly detailed, domain-specific instructions. They include:

- **Explicit JSON schemas** — the exact response structure the AI must return
- **Scanning instructions** — guidance on where/how to look (e.g., "look for circular cap edges, ridged cap edges, narrow necks")
- **Anti-miss rules** — "if you see ANY part consistent with packaging (even 10–20%), INCLUDE it"
- **Strict visibility rules** — "do NOT infer residue from labels; only report if directly visible"
- **De-duplication rules** — prevent the same item being listed in multiple response arrays
- **Category constraints** — some prompts restrict categories to a fixed enum list

**Prompt locations:**
- `src/prompts/foodWasteRecognitionPrompt.js` — externalized, used by Food Waste screen
- All other prompts are **inline** in their respective component's `getPrompt(version)` function

**Prompt versions (where applicable):**

| Version | Detail Level | Fields Returned | Use Case |
|---------|-------------|----------------|----------|
| v1 | Full | brand, category, material, color, bbox, contamination | Maximum accuracy |
| v2 | Medium | brand, category, material, contamination | Faster, lower token cost |
| v3 | Fast | category, material only | Quick classification |
| v4 | Counting | approx_count, count_range, brand, category, material | Uniform item counting (video only) |

### Response Parsing & Normalization

Every screen has a `parseAPIResponse()` function that handles inconsistent AI output gracefully:

1. **JSON parsing** — attempts `JSON.parse()` on the response content
2. **Array extraction** — checks multiple common keys in order: `products` → `items` → `results` → first array-valued key
3. **Field normalization** — ensures all required fields exist with safe defaults (`'unknown'`, `0`, `false`, `[]`)
4. **Gemini cleanup** — strips markdown code fences (```` ```json ... ``` ````) that Gemini sometimes wraps around JSON output

**FoodWasteRecognition** has an additional safety net: `deriveRecyclablesFromText()` uses a regex (`RECYCLABLE_HINT_RE`) to scan contamination text for material keywords (plastic, bottle, glass, metal, paper, etc.) and automatically populates the recyclables fields if the AI model forgot to set them. This is intentionally broad — it prefers false positives over missed recyclables.

**Contamination utility** (`utils/contamination.js`): `contaminationItemsFromResponse()` handles both current array format and legacy string format (comma-separated) for backwards compatibility.

### Token Usage & Cost Tracking

Every API call captures token usage and computes estimated cost:

1. `buildUsageSummary()` extracts tokens from provider-specific response formats:
   - OpenAI: `response.usage.prompt_tokens` / `completion_tokens` / `total_tokens`
   - Gemini: `response.usageMetadata.promptTokenCount` / `candidatesTokenCount` / `totalTokenCount`

2. Cost is calculated using hardcoded per-million-token pricing (see [Pricing Table](#pricing-table))

3. `mergeUsageSummaries()` combines usage from multi-image flows (used in Multi Object screen)

4. Results are displayed via the `<UsageDetails>` component showing: model, input/output/total tokens, input/output/total cost

### Confidence Scoring

All confidence values returned by the AI are 0.0–1.0 floats. The UI displays them as percentages with color-coded indicators:

| Confidence Range | Color | Hex Code | Meaning |
|:---------------:|:-----:|----------|---------|
| < 40% | Red | `#ef4444` | Low confidence |
| 40%–74% | Amber | `#f59e0b` | Medium confidence |
| >= 75% | Green | `#10b981` | High confidence |

---

## API Response Schemas

### Product Identification Schema

Used by Single Image, Multi Object, and Video (v1–v3) screens:

```json
{
  "products": [
    {
      "id": "unique_id_for_product",
      "brand": "brand_name (lowercase)",
      "brand_confidence": 0.0,
      "category": "product_category (e.g., shampoo_bottle, beverage_bottle, yogurt_cup)",
      "category_confidence": 0.0,
      "material": "material_type (e.g., plastic, glass, metal, paper, aluminum)",
      "material_confidence": 0.0,
      "color": "dominant_color (e.g., red, blue, transparent)",
      "color_confidence": 0.0,
      "bbox": {
        "x": 0.0,
        "y": 0.0,
        "width": 0.0,
        "height": 0.0
      }
    }
  ],
  "food_waste_items": ["banana peel", "bread crust"],
  "containers_with_food_or_drink": ["ketchup bottle with ketchup residue"],
  "organics_contamination_present": true,
  "organics_contamination_items": ["plastic film", "aluminium foil"]
}
```

**Bounding box coordinates** are normalized 0.0–1.0 relative to image dimensions:
- `x` — left edge (0.0 = left, 1.0 = right)
- `y` — top edge (0.0 = top, 1.0 = bottom)
- `width` / `height` — box dimensions as fraction of image size

### Food Waste Recognition Schema

```json
{
  "has_organic_food_waste": true,
  "food_waste_confidence": 0.95,
  "organics_contamination_present": true,
  "organics_contamination_items": [
    "plastic film wrapper",
    "aluminium foil",
    "paper napkin"
  ],
  "recyclables_present": true,
  "recyclable_items": [
    "plastic bottle",
    "aluminium can",
    "cardboard sleeve"
  ],
  "other_items": [
    {
      "id": "item_1",
      "brand": "unknown",
      "brand_confidence": 0.0,
      "category": "rubber_band",
      "category_confidence": 0.8,
      "material": "rubber",
      "material_confidence": 0.9,
      "color": "brown",
      "color_confidence": 0.85,
      "bbox": [0, 0, 0, 0]
    }
  ]
}
```

### Recyclables Detection Schema

```json
{
  "items": [
    {
      "id": "item_1",
      "brand": "coca-cola",
      "brand_confidence": 0.9,
      "category": "beverage_bottle",
      "category_confidence": 0.95,
      "material": "plastic",
      "material_confidence": 0.92,
      "color": "transparent",
      "color_confidence": 0.88,
      "bbox": [0.1, 0.2, 0.3, 0.4]
    }
  ],
  "has_food": true,
  "food_items": ["banana peel", "apple core"],
  "is_contaminated": true,
  "contamination_items": ["food residue on plastic tray"]
}
```

### Capsule Group Counting Schema (Video v4)

```json
{
  "approx_count": 25,
  "count_range": { "min": 20, "max": 30 },
  "brand": "nespresso",
  "brand_confidence": 0.85,
  "category": "coffee_capsule",
  "category_confidence": 0.95,
  "material": "aluminum",
  "material_confidence": 0.9
}
```

---

## Utilities Reference

### `utils/usage.js`

| Export | Description |
|--------|-----------|
| `buildUsageSummary({ provider, model, response })` | Extracts token counts from OpenAI or Gemini response objects and computes costs |
| `mergeUsageSummaries(summaries[])` | Combines multiple usage summaries (for multi-image flows); handles mixed providers |
| `formatCost(value, currency)` | Formats a cost number as `$0.001234` (6 decimal places) |

### `utils/contamination.js`

| Export | Description |
|--------|-----------|
| `contaminationItemsFromResponse(parsedResponse)` | Extracts contamination items array, supporting both `contamination_items` (array) and legacy `contamination_reason` (string or array) formats |

### `utils/fullness.js`

| Export | Description |
|--------|-----------|
| `FULLNESS_METRICS` | Constant tuple: `['medium', 'high']` |
| `normalizeFullnessMetric(value)` | Normalizes a string to `'medium'` or `'high'` (collapses legacy `'low'` into `'medium'`) |
| `fullnessMetricFromScore(score)` | Maps a 0–10 numeric score to a metric: 0–4 → `'medium'`, 5–10 → `'high'` |
| `fullnessMetricToBarPercent(metric)` | Returns bar fill percentage: medium → 66%, high → 100% |
| `fullnessMetricColor(metric)` | Returns color hex: medium → `#f59e0b` (amber), high → `#ef4444` (red) |
| `formatFullnessMetric(metric)` | Title-cases the metric: `'medium'` → `'Medium'` |

### `components/UsageDetails.js`

Renders a card displaying: model name, input/output/total tokens, input/output/total cost. Accepts a `usage` prop (output of `buildUsageSummary`).

### `components/RequestDuration.js`

Renders request duration in milliseconds. Accepts `durationMs` (number) and optional `label` (string, defaults to `'Request'`). Returns `null` if `durationMs` is not a finite number.

---

## Standalone Scripts

### `convertAI.js`

A Node.js utility script for offline image compression using the `sharp` library. Not part of the React app — run directly with Node.

```bash
node convertAI.js
```

**Current configuration:**
- Input: `./images/1back.jpg`
- Output: `./images/xxx.webp`
- Max dimension: 512px (fit inside, no enlargement)
- Format: WebP, quality 1 (extreme compression)
- Auto-applies EXIF orientation via `.rotate()`

> Modify the input/output paths and settings directly in the script as needed.

---

## Configuration Details

### Supported AI Models

| Provider | Model ID | Description |
|----------|---------|-------------|
| OpenAI | `gpt-4.1` | GPT-4.1 with vision capabilities |
| Google | `gemini-3-flash-preview` | Gemini 3 Flash preview with multimodal support |

### Compression Presets per Screen

| Screen | Component | Max Dimension | JPEG Quality |
|--------|-----------|:------------:|:------------:|
| Single Image | `App.js` | 768px | 0.18 |
| Multi Object | `MultiObjectIdentification.js` | 512px | 0.70 |
| Food Waste | `FoodWasteRecognition.js` | 768px | 0.18 |
| Bag Recyclables | `MultiObjectRecyclables.js` | 1024px | 0.40 |

### Pricing Table

Hardcoded in `src/utils/usage.js`. Costs are per 1,000,000 tokens in USD:

| Model | Input ($/1M tokens) | Output ($/1M tokens) |
|-------|:-------------------:|:--------------------:|
| `gpt-4o` | $5.00 | $15.00 |
| `gpt-4.1` | $5.00 | $15.00 |
| `gemini-3-flash-preview` | $0.50 | $3.00 |

---

## Development

### Available Scripts

| Command | Description |
|---------|------------|
| `npm start` | Starts the development server at `http://localhost:3000` with hot reload |
| `npm run build` | Creates an optimized production build in the `build/` directory |
| `npm test` | Runs Jest tests in interactive watch mode |
| `npm run eject` | Ejects CRA configuration (irreversible) |

### ESLint Configuration

ESLint is configured via the `react-app` and `react-app/jest` presets in `package.json`:

```json
{
  "eslintConfig": {
    "extends": ["react-app", "react-app/jest"]
  }
}
```

### Browser Support

**Production:** `>0.2%`, `not dead`, `not op_mini all`
**Development:** Last 1 version of Chrome, Firefox, and Safari

---

## Security Considerations

- **API keys are hardcoded in source files.** Do not commit new keys or expose them beyond development use. For production, migrate keys to a backend proxy or serverless function.
- **No backend server** — all API calls are made directly from the browser using `dangerouslyAllowBrowser: true` on the OpenAI SDK. This means API keys are visible in the client bundle.
- The Gemini API key checks for the `REACT_APP_GEMINI_API_KEY` environment variable first, falling back to a hardcoded default.
- **Recommendation:** For any production deployment, implement a backend API proxy that holds the API keys server-side and forwards requests from the client.

---

## License

This project is private and not licensed for public distribution.
