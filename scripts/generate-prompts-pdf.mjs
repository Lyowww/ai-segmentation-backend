/**
 * Generates docs/Recypic-AI-Prompts.pdf from all prompts in the codebase.
 * Run: node scripts/generate-prompts-pdf.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import PDFDocument from 'pdfkit';

import { getFoodWastePrompt } from '../server/src/prompts/foodWaste.js';
import { getRecyclablesPrompt } from '../server/src/prompts/recyclables.js';
import {
  getMultiObjectPrompt,
  MULTI_OBJECT_PROMPT_VERSIONS
} from '../server/src/prompts/multiObject.js';
import {
  getSingleImagePrompt,
  SINGLE_IMAGE_PROMPT_VERSIONS
} from '../server/src/prompts/singleImage.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { getFoodWasteRecognitionPrompt } = require('../src/prompts/foodWasteRecognitionPrompt.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'docs');
const OUT_FILE = path.join(OUT_DIR, 'Recypic-AI-Prompts.pdf');

const VIDEO_V1 = `Analyze this video of a transparent bug container and identify absolutely ALL daily consumer used products, bottles, containers, etc. visible inside the transparent bug. For each product, return a JSON object with a "products" key containing an array of products. Each product should have the following structure:
{
  "products": [
    {
      "id": "unique_id_for_product",
      "brand": "brand_name",
      "brand_confidence": 0.0-1.0,
      "category": "product_category, always drop the confidence score below 0.5 if you are not sure about the category",
      "category_confidence": 0.0-1.0,
      "material": "material_type",
      "material_confidence": 0.0-1.0,
      "cap_color": "when the color of the cap is evedently visible, return the color, otherwise return unknown",
      "cap_color_confidence": 0.0-1.0,
      "color": "when the color is evedently visible and product seem to contain that color from all anglnes, return the color, otherwise return unknown",
      "color_confidence": 0.0-1.0,
      "zindex": "this must show if the the given product is in front of or behind other products in the video, value can be front, back, middle or side",
      "zindex_confidence": 0.0-1.0,
      "visible_part": "percentage of the item visible in the video (0.0-1.0), representing how much of the item is visible versus covered by other items",
      "bbox": {
        "x": 0.0-1.0,
        "y": 0.0-1.0,
        "width": 0.0-1.0,
        "height": 0.0-1.0
      }
    }
  ]
}

- category should be only on of from this list as accurate as possible and most close to one of the items in this list: shampoo_bottle, beverage_bottle, edible_product,coffee_capsule, coffee, tes, drugs, cleaning_product, beverage_bottle, personal_hygiene_product.
- material should be only on of from this list: plastic, glass, metal, paper, aluminum, leather, wood.
- brand should identified brand name all lowercase
- color should be the dominant/main color of the product (e.g., "red", "blue", "green", "white", "transparent", "brown", etc.) - use simple color names
- Return all the products in the video regardless of the confidence score of any attribute, its critical to get all the products in the video with their material, category, and color.
- If the item is too far away from the camera just ignore it.
- If you cannot identify a specific attribute (brand, category, material, or color), use "unknown" as the value, but try your best to identify all attributes.

Return ONLY valid JSON object with a "products" array. If no products are detected, return {"products": []}. Do not include any markdown formatting or additional text.`;

const VIDEO_V2 = `Analyze this video of a transparent bug container and identify absolutely ALL daily consumer used products, bottles, containers, etc. visible inside the transparent bug. Return ONLY the requested fields.
{
  "products": [
    {
      "id": "unique_id_for_product",
      "brand": "brand_name",
      "brand_confidence": 0.0-1.0,
      "category": "product_category",
      "category_confidence": 0.0-1.0,
      "material": "material_type",
      "material_confidence": 0.0-1.0
    }
  ]
}

- category should be only one of: shampoo_bottle, beverage_bottle, edible_product, coffee_capsule, coffee, tes, drugs, cleaning_product, personal_hygiene_product.
- material should be only one of: plastic, glass, metal, paper, aluminum, leather, wood.
- brand should be identified brand name all lowercase
- Return all the products in the video regardless of confidence score.
- If an attribute is unknown, use "unknown".

Return ONLY valid JSON object with a "products" array. If no products are detected, return {"products": []}. Do not include any markdown formatting or additional text.`;

const VIDEO_V3 = `List ALL products in the video and return ONLY category and material.
{"products":[{"id":"unique_id_for_product","category":"product_category","category_confidence":0.0-1.0,"material":"material_type","material_confidence":0.0-1.0}]}
- category must be one of: shampoo_bottle, beverage_bottle, edible_product, coffee_capsule, coffee, tes, drugs, cleaning_product, personal_hygiene_product.
- material must be one of: plastic, glass, metal, paper, aluminum, leather, wood.
- If unknown, use "unknown".
Return ONLY JSON object.`;

const VIDEO_V4 = `Estimate the approximate number of Nespresso capsules visible in this single video of a transparent bug container. We only need an approximate count, not an exact number. Also identify capsule brand, category, and material. Return ONLY valid JSON:
{
  "approx_count": number,
  "count_range": { "min": number, "max": number },
  "brand": "brand_name_or_unknown",
  "brand_confidence": 0.0-1.0,
  "category": "coffee_capsule",
  "category_confidence": 0.0-1.0,
  "material": "plastic|aluminum|paper|unknown",
  "material_confidence": 0.0-1.0
}
- Use lowercase brand names.
- If unsure, use "unknown".
- Return JSON only, no markdown or extra text.`;

const PROMPT_CATALOG = [
  {
    id: 'food-waste-server',
    title: 'Food Waste Caddy Recognition',
    version: null,
    screen: 'Food Waste (foodwaste tab)',
    source: 'server/src/prompts/foodWaste.js',
    apiRoute: 'POST /api/food-waste',
    description:
      'Analyzes transparent food-waste caddies/bins. Detects organic food waste, packaging contamination (hard/soft plastic, paper), recyclables to remove, and other non-food items. Tuned for see-through caddies where packaging is partially visible.',
    text: getFoodWastePrompt()
  },
  {
    id: 'food-waste-client',
    title: 'Food Waste Caddy Recognition (client copy)',
    version: null,
    screen: 'Legacy client prompt file',
    source: 'src/prompts/foodWasteRecognitionPrompt.js',
    apiRoute: 'Not used directly (server copy is authoritative)',
    description:
      'Duplicate of the server food-waste prompt kept in the React app for reference. The Food Waste screen calls the backend API; this file mirrors the server prompt text.',
    text: getFoodWasteRecognitionPrompt()
  },
  {
    id: 'recyclables',
    title: 'Recyclables Bag + Bio-Waste Contamination',
    version: null,
    screen: 'Recyclables (recyclables tab)',
    source: 'server/src/prompts/recyclables.js',
    apiRoute: 'POST /api/recyclables',
    description:
      'Analyzes transparent recycling bags for recyclable content and bio-waste/food contamination. Uses strict grid scanning rules and prefers over-detection of food items. Returns contamination score (1–10) and item lists.',
    text: getRecyclablesPrompt()
  },
  ...SINGLE_IMAGE_PROMPT_VERSIONS.map((v) => ({
    id: `single-image-${v}`,
    title: 'Single Image Product Identification',
    version: v,
    screen: 'Single Image (single tab)',
    source: 'server/src/prompts/singleImage.js',
    apiRoute: 'POST /api/single-image',
    description:
      v === 'v1'
        ? 'Full product identification with brand, category, material, color, bounding boxes, plus food waste, containers with residue, and organics contamination fields.'
        : v === 'v2'
          ? 'Medium detail: brand, category, material with food-waste and contamination fields (no bbox/color).'
          : 'Fast/minimal: category and material only, plus food-waste and contamination fields.',
    text: getSingleImagePrompt(v)
  })),
  ...MULTI_OBJECT_PROMPT_VERSIONS.map((v) => ({
    id: `multi-object-${v}`,
    title: 'Multi-Object Identification (dual image)',
    version: v,
    screen: 'Multi Object (multi tab, default)',
    source: 'server/src/prompts/multiObject.js',
    apiRoute: 'POST /api/multi-object',
    description:
      v === 'v1'
        ? 'Full detail for products in transparent bug containers: brand, category, material, cap/color, z-index, visibility, bbox. Used per image then merged in UI.'
        : v === 'v2'
          ? 'Medium detail: brand, category, material only.'
          : v === 'v3'
            ? 'Fast: category and material only.'
            : 'Nespresso capsule group mode: approximate capsule count and brand/category/material (single image, no merge).',
    text: getMultiObjectPrompt(v)
  })),
  {
    id: 'video-v1',
    title: 'Video Product Identification',
    version: 'v1',
    screen: 'Multi-Object Video (standalone component)',
    source: 'src/MultiObjectVideoIdentification.js (getPrompt)',
    apiRoute: 'Client-side OpenAI/Gemini (no server route)',
    description:
      'Same schema as Multi-Object v1 but for video frames. Identifies all consumer products in a transparent bug container with full attributes and bounding boxes.',
    text: VIDEO_V1
  },
  {
    id: 'video-v2',
    title: 'Video Product Identification',
    version: 'v2',
    screen: 'Multi-Object Video',
    source: 'src/MultiObjectVideoIdentification.js (getPrompt)',
    apiRoute: 'Client-side OpenAI/Gemini',
    description: 'Medium-detail video identification: brand, category, material.',
    text: VIDEO_V2
  },
  {
    id: 'video-v3',
    title: 'Video Product Identification',
    version: 'v3',
    screen: 'Multi-Object Video',
    source: 'src/MultiObjectVideoIdentification.js (getPrompt)',
    apiRoute: 'Client-side OpenAI/Gemini',
    description: 'Fast video mode: category and material only.',
    text: VIDEO_V3
  },
  {
    id: 'video-v4',
    title: 'Video Nespresso Capsule Count',
    version: 'v4',
    screen: 'Multi-Object Video',
    source: 'src/MultiObjectVideoIdentification.js (getPrompt)',
    apiRoute: 'Client-side OpenAI/Gemini',
    description:
      'Approximate Nespresso capsule count from video with brand/category/material. Mirrors Multi-Object v4 capsule group mode.',
    text: VIDEO_V4
  }
];

const MARGIN = 50;
const PAGE_WIDTH = 612;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const BOTTOM = 742;

function ensureSpace(doc, needed = 60) {
  if (doc.y + needed > BOTTOM) {
    doc.addPage();
    doc.y = MARGIN;
  }
}

function writeWrapped(doc, text, options = {}) {
  const { font = 'Courier', size = 8, indent = 0 } = options;
  doc.font(font).fontSize(size);
  const paragraphs = text.split('\n');
  for (const para of paragraphs) {
    const block = para.length === 0 ? ' ' : para;
    const height = doc.heightOfString(block, { width: CONTENT_WIDTH - indent });
    ensureSpace(doc, height + 8);
    doc.text(block, MARGIN + indent, doc.y, {
      width: CONTENT_WIDTH - indent,
      align: 'left'
    });
  }
}

function writeSection(doc, entry, index) {
  doc.addPage();
  doc.y = MARGIN;

  const versionLabel = entry.version ? ` (${entry.version})` : '';
  doc
    .font('Helvetica-Bold')
    .fontSize(16)
    .fillColor('#111827')
    .text(`${index + 1}. ${entry.title}${versionLabel}`, MARGIN, doc.y, { width: CONTENT_WIDTH });

  doc.moveDown(0.4);
  doc.font('Helvetica').fontSize(10).fillColor('#374151');
  doc.text(`Screen: ${entry.screen}`, MARGIN, doc.y, { width: CONTENT_WIDTH });
  doc.text(`Source: ${entry.source}`, MARGIN, doc.y, { width: CONTENT_WIDTH });
  if (entry.apiRoute) {
    doc.text(`API: ${entry.apiRoute}`, MARGIN, doc.y, { width: CONTENT_WIDTH });
  }

  doc.moveDown(0.5);
  doc.font('Helvetica-Bold').fontSize(11).fillColor('#1d4ed8').text('Use case', MARGIN, doc.y);
  doc.moveDown(0.2);
  doc.font('Helvetica').fontSize(10).fillColor('#111827');
  doc.text(entry.description, MARGIN, doc.y, { width: CONTENT_WIDTH });

  doc.moveDown(0.6);
  doc.font('Helvetica-Bold').fontSize(11).fillColor('#1d4ed8').text('Raw prompt', MARGIN, doc.y);
  doc.moveDown(0.3);
  writeWrapped(doc, entry.text, { font: 'Courier', size: 7.5 });
}

function buildPdf() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const doc = new PDFDocument({
    size: 'LETTER',
    margins: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
    info: {
      Title: 'Recypic AI Prompts',
      Author: 'Recypic AI Segmentation Demo',
      Subject: 'Vision model prompts documentation'
    }
  });

  const stream = fs.createWriteStream(OUT_FILE);
  doc.pipe(stream);

  doc
    .font('Helvetica-Bold')
    .fontSize(22)
    .fillColor('#111827')
    .text('Recypic AI Prompts', MARGIN, 180, { width: CONTENT_WIDTH, align: 'center' });

  doc
    .font('Helvetica')
    .fontSize(12)
    .fillColor('#4b5563')
    .text('Raw vision-model prompts and use cases', MARGIN, 220, {
      width: CONTENT_WIDTH,
      align: 'center'
    });

  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor('#6b7280')
    .text(`Generated: ${new Date().toISOString().slice(0, 10)}`, MARGIN, 260, {
      width: CONTENT_WIDTH,
      align: 'center'
    });

  doc.addPage();
  doc.font('Helvetica-Bold').fontSize(14).fillColor('#111827').text('Table of contents', MARGIN, MARGIN);
  doc.moveDown(0.5);
  doc.font('Helvetica').fontSize(10).fillColor('#111827');
  PROMPT_CATALOG.forEach((entry, i) => {
    const versionLabel = entry.version ? ` — ${entry.version}` : '';
    doc.text(`${i + 1}. ${entry.title}${versionLabel}  →  ${entry.screen}`, MARGIN, doc.y, {
      width: CONTENT_WIDTH
    });
  });

  PROMPT_CATALOG.forEach((entry, i) => writeSection(doc, entry, i));

  doc.end();

  return new Promise((resolve, reject) => {
    stream.on('finish', () => resolve(OUT_FILE));
    stream.on('error', reject);
  });
}

buildPdf()
  .then((file) => {
    console.log(`PDF written to ${file}`);
    console.log(`Total prompts: ${PROMPT_CATALOG.length}`);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
