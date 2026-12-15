# CLAUDE.md - Recypic AI Segmentation Demo

## Project Overview

Recypic is a React (CRA) web app that uses AI vision models (OpenAI GPT-4.1, Google Gemini 3 Flash) to analyze images and videos of transparent waste containers/bags. It detects food waste, recyclables, contamination, and consumer products.

## Tech Stack

- **Framework**: React 19 (Create React App)
- **AI Providers**: OpenAI (`openai` SDK), Google Gemini (`@google/generative-ai` SDK)
- **Image Processing**: Client-side canvas compression, `sharp` (Node utility script), `jimp`
- **No backend** - all API calls are made directly from the browser (`dangerouslyAllowBrowser: true`)

## Commands

- `npm start` - Dev server on http://localhost:3000
- `npm run build` - Production build to `build/`
- `npm test` - Run tests (Jest via react-scripts)

## Project Structure

```
src/
  App.js                          # Main app with navigation + single-image object identification
  FoodWasteRecognition.js         # Food waste caddy analysis (organic waste + contamination + recyclables)
  MultiObjectIdentification.js    # Dual-image object identification with merge/compare
  MultiObjectRecyclables.js       # Recyclables detection in transparent bags
  PackagingRecognition.js         # L'Oréal take-back: packaging counting + accepted / awarded flags against the client's product lists
  MultiObjectVideoIdentification.js # Video-based product identification (4 prompt versions)
  components/
    UsageDetails.js               # Token usage & cost display
    RequestDuration.js            # Request timing display
  prompts/
    foodWasteRecognitionPrompt.js # Prompt for food waste caddy recognition
  utils/
    usage.js                      # Token counting, cost calculation, usage merging
    contamination.js              # Parse contamination items from API responses
    fullness.js                   # Container fullness metric normalization
convertAI.js                      # Standalone Node script for image compression via sharp
```

## App Screens

The app has a tab-based navigation (`currentScreen` state in App.js):
- **`multi`** (default) - `MultiObjectIdentification` - two images, identifies products, merges results
- **`single`** - Built into `App.js` - single image analysis with bounding boxes
- **`foodwaste`** - `FoodWasteRecognition` - food waste caddy analysis
- **`recyclables`** - `MultiObjectRecyclables` - recyclables in transparent bags
- **`packaging`** - `PackagingRecognition` - detects and counts packaging in one photo and sets two flags per item: `accepted` (any L'Oréal Group product, or a product of the client's competition list) and `awarded` (a product of the client's rewarded list). Calls the backend (`POST /api/analyze/packaging` via `src/api/client.js`); prompt, parser and controller live in `server/src/{prompts,parsers,controllers}/packaging.js`. The AI only reads brand / sub_brand / family / quantity / confidence; both comparisons are done in code (`server/src/utils/{listMatch,awardedMatch,acceptedMatch}.js` against `server/src/data/{awardedProducts,acceptedProducts}.js`). Feature guide: `docs/loreal-packaging.md`

`MultiObjectVideoIdentification` is a standalone component (not in nav tabs).

## Architecture Patterns

### API Integration
- Each screen component has its own `callOpenAIAPI()` and `callGeminiAPI()` functions
- Provider is selected via a dropdown (`apiProvider` state: `'openai'` | `'gemini'`)
- OpenAI uses `response_format: { type: "json_object" }` with `temperature: 0`
- Gemini responses are cleaned of markdown code fences before JSON parsing
- All API responses are JSON-parsed and normalized with safe defaults

### Image Compression
- Client-side compression using canvas before sending to APIs
- Each screen may use different compression settings (e.g., FoodWaste: 768px/0.18 quality, Recyclables: 1024px/0.4 quality)
- Higher quality settings are used where subtle detail detection matters (contamination, residue)

### Prompt Engineering
- Prompts are highly detailed and domain-specific with explicit scanning instructions
- Multiple prompt versions exist (v1-v4) for video identification with different detail levels
- Food waste prompt is externalized to `src/prompts/foodWasteRecognitionPrompt.js`
- Other prompts are inline in their respective components

### Response Parsing
- All components have `parseAPIResponse()` functions that normalize API output
- `FoodWasteRecognition` has a `deriveRecyclablesFromText()` safety-net that infers recyclable items from contamination text using regex pattern matching
- `contamination.js` utility handles legacy response format migration

### Usage Tracking
- Every API call tracks input/output tokens and computes cost based on model pricing
- `buildUsageSummary()` handles both OpenAI and Gemini response formats
- `mergeUsageSummaries()` combines usage from multi-image flows
- Pricing is hardcoded in `utils/usage.js` per model

## Key Conventions

- Functional React components with hooks (useState, useRef)
- No state management library - all state is component-local
- CSS is in `App.css` (shared across all screens)
- Confidence values are 0.0-1.0 floats, displayed as percentages with color coding (red < 40%, amber < 75%, green >= 75%)
- API keys are currently hardcoded in component files (Gemini also checks `REACT_APP_GEMINI_API_KEY` env var)
- No TypeScript - plain JavaScript throughout
- ESLint configured via `react-app` preset

## Important Notes

- API keys are hardcoded in source files - do NOT commit new keys or expose them further
- The app runs entirely client-side; there is no backend server
- `dangerouslyAllowBrowser: true` is intentional for the OpenAI SDK since there's no backend
- Image compression settings are intentionally tuned per use case - don't unify them without understanding the detection tradeoffs
- The `deriveRecyclablesFromText` regex in FoodWasteRecognition is intentionally broad (prefers false positives over missed recyclables)
- Prompt text is a core part of the product - changes to prompts affect detection accuracy significantly
