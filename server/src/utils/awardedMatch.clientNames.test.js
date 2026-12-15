import test from 'node:test';
import assert from 'node:assert/strict';
import { findAwardedProduct } from './awardedMatch.js';

/**
 * Product names from the client's photo sheet ("AB-Takeback-Product-Photos.xlsx",
 * column "PHOTO SOURCE"), with the sheet row, a word of the row's sub-brand and
 * the row's family. Each name must be matched to its own row.
 *
 * Left out, because the name on the sheet does not carry the family:
 * row 28 ("Extraordinary Jojoba Nourishing Oil"), row 32 ("Hair Remedy Mask"),
 * row 34 ("Garnier Honey Treasures Hair Remedy Mask", no range name) and
 * row 35 ("Hair Mask").
 */
const CLIENT_PRODUCT_NAMES = [
  [2, 'MEN EXPERT', 'BARBER CLUB', "L'Oréal Men Expert Barber Club Shower Gel"],
  [3, 'MEN EXPERT', 'CARBON PROTECT', "L'Oréal Men Expert Pure Carbon Shower Gel"],
  [4, 'MEN EXPERT', 'BARBER CLUB', "L'Oréal Men Expert Barber Club 48H Protective Deodorant"],
  [5, 'MEN EXPERT', 'CARBON PROTECT', "L'Oréal Men Expert Carbon Protect Roll-On"],
  [6, 'MEN EXPERT', 'THERMIC RESIST', 'L’Oréal Men Expert Thermic Resist Deodorant'],
  [7, 'BOTANIC', 'AVOCADO OIL & SHEA BUTTER', 'Garnier Botanic Therapy Avocado Oil & Shea Butter Conditioner'],
  [8, 'BOTANIC', 'CHAMOMILE', 'Garnier Botanic Therapy Sun-Kissed Chamomile & Blossom Honey Conditioner'],
  [9, 'BOTANIC', 'GRAPE MOISTURE', 'Garnier Botanic Therapy Grape Moisture Conditioner'],
  [10, 'BOTANIC', 'HONEY TREASURES', 'Garnier Botanic Therapy Honey Treasures Conditioner'],
  [11, 'FRUCTIS', 'KERATIN SLEEK', 'Garnier Fructis Keratin Sleek Conditioner'],
  [12, 'FRUCTIS', 'METHOD FOR CURLS', 'Garnier Fructis Method for Curls Conditioner'],
  [13, 'FRUCTIS', 'ΔΥΝΑΜΗ & ΛΑΜΨΗ', 'Garnier Fructis Strength & Shine Conditioner'],
  [14, 'ELVIVE', 'COLLAGEN LIFTER', "L'Oréal Elvive Collagen Lifter Conditioner Ad"],
  [15, 'ELVIVE', 'COLOR VIVE & PURPLE', "L'Oréal Elvive Color Vive Conditioner"],
  [16, 'ELVIVE', 'DREAM LONG', "L'Oréal Elvive Dream Long Conditioner"],
  [17, 'ELVIVE', 'EXTRAORDINARY OIL', 'L’Oréal Paris Elvive Extraordinary Oil Conditioner'],
  [18, 'ELVIVE', 'FULL RESIST', "L'Oréal Paris Elvive Full Resist Conditioner"],
  [19, 'ELVIVE', 'GLYCOLIC GLOSS', "L'Oreal Elvive Glycolic Gloss Conditioner"],
  [20, 'ELVIVE', 'GROWTH BOOSTER', "L'Oréal Elvive Growth Booster Conditioner"],
  [21, 'ELVIVE', 'HYDRA HYALURONIC & PURE', 'L’Oréal Elvive Hydra Hyaluronic Conditioner Back Label'],
  [22, 'ELVIVE', 'TR5 & BOND REPAIR', "L'Oréal Elvive Total Repair 5 Conditioner"],
  [23, 'BOTANIC', 'AVOCADO OIL & SHEA BUTTER', 'Garnier Botanic Therapy Avocado Oil & Shea Butter Curl Cream'],
  [24, 'BOTANIC', 'CHAMOMILE', 'Garnier Botanic Therapy Lightening Elixir'],
  [25, 'BOTANIC', 'GRAPE MOISTURE', 'Garnier Ultra Doux Grape Moisture Leave‑In Cream'],
  [26, 'FRUCTIS', 'KERATIN SLEEK', 'Garnier Fructis Keratin Sleek Serum'],
  [27, 'FRUCTIS', 'METHOD FOR CURLS', 'Garnier Fructis Curls Method Air Dry Cream'],
  [29, 'ELVIVE', 'GLYCOLIC GLOSS', "L'Oréal Elvive Glycolic Gloss Leave-In Serum"],
  [30, 'ELVIVE', 'GROWTH BOOSTER', "L'Oréal Paris Elvive Growth Booster Serum"],
  [31, 'ELVIVE', 'HYDRA HYALURONIC & PURE', "L'Oréal Elvive Hydra Hyaluronic 2% Hydration Serum"],
  [33, 'BOTANIC', 'GRAPE MOISTURE', 'Garnier Botanic Therapy Grape Moisture Hair Mask'],
  [36, 'FRUCTIS', 'KERATIN SLEEK', 'Garnier Fructis Keratin Sleek Hair Mask'],
  [37, 'FRUCTIS', 'FOOD MENU', 'Garnier Fructis Nourishing Banana Hair Food'],
  [38, 'ELVIVE', 'COLOR VIVE & PURPLE', 'L’Oréal Elvive Color Vive Purple Mask'],
  [39, 'ELVIVE', 'DREAM LONG', "L'Oréal Elvive Dream Long Hair Mask"],
  [40, 'ELVIVE', 'EXTRAORDINARY OIL', "L'Oréal Elvive Extraordinary Oil Hair Mask"],
  [41, 'ELVIVE', 'FULL RESIST', "L'Oréal Paris Elvive Full Resist Power Mask"],
  [42, 'ELVIVE', 'GLYCOLIC GLOSS', "L'Oréal Paris Elvive Glycolic Gloss Hair Care"],
  [43, 'ELVIVE', 'HYDRA HYALURONIC & PURE', "L'Oréal Elvive Hydra Hyaluronic Hair Mask"],
  [44, 'ELVIVE', 'TR5 & BOND REPAIR', 'Elvive Bond Repair Rescue Pre-Shampoo'],
  [45, 'BOTANIC', 'AVOCADO OIL & SHEA BUTTER', 'Garnier Botanic Therapy Avocado Oil & Shea Butter Shampoo'],
  [46, 'BOTANIC', 'CHAMOMILE', 'Garnier Botanic Therapy Sun-Kissed Collection'],
  [47, 'BOTANIC', 'GRAPE MOISTURE', 'Garnier Botanic Therapy Grape Moisture Shampoo'],
  [48, 'BOTANIC', 'HONEY TREASURES', 'Garnier Botanic Therapy Honey Treasures Shampoo'],
  [49, 'BOTANIC', 'KIDS', 'Garnier Botanic Therapy Kids 2-in-1 Apricot Shampoo'],
  [50, 'BOTANIC', 'MAGNETIC CHARCOAL', 'Garnier Botanic Therapy Magnetic Charcoal Shampoo'],
  [51, 'BOTANIC', 'MAPLE HEALER', 'Garnier Botanic Therapy Maple Healer Shampoo'],
  [52, 'BOTANIC', 'RICE WATER & STARCH RITUALS', 'Garnier Botanic Therapy Rice Water & Starch Shampoo'],
  [53, 'FRUCTIS', 'ALOE HYDRA BOMB', 'Garnier Fructis Aloe Hydra Bomb Shampoo'],
  [54, 'FRUCTIS', 'COCONUT WATER& CUCUMBER FRESH', 'Garnier Fructis Coconut Water Balancing Shampoo'],
  [55, 'FRUCTIS', 'DAMAGE ERASER', 'Garnier Fructis Damage Eraser Shampoo'],
  // The sheet calls this row "CARE KERATIN SLEEK"; it shares its keywords with "KERATIN SLEEK".
  [56, 'FRUCTIS', 'KERATIN SLEEK', 'Garnier Fructis Keratin Sleek Shampoo Promotion'],
  [57, 'FRUCTIS', 'METHOD FOR CURLS', 'Garnier Fructis Method For Curls Shampoo'],
  [58, 'FRUCTIS', 'VITAMIN & STRENGTH', 'Garnier Fructis Vitamin & Strength Shampoo Back Label'],
  [59, 'FRUCTIS', 'ΔΥΝΑΜΗ & ΛΑΜΨΗ', 'Garnier Fructis Strength & Shine Shampoo'],
  [60, 'ELVIVE', 'COLLAGEN LIFTER', "L'Oréal Elvive Collagen Lifter Shampoo"],
  [61, 'ELVIVE', 'COLOR VIVE & PURPLE', "L'Oréal Elvive Color Vive Purple Shampoo"],
  [62, 'ELVIVE', 'DREAM LONG', 'L’Oréal Paris Elvive Dream Long Shampoo'],
  [63, 'ELVIVE', 'EXTRAORDINARY OIL', 'L’Oréal Paris Elvive Extraordinary Oil Jojoba Shampoo'],
  [64, 'ELVIVE', 'FULL RESIST', 'L’Oréal Paris Elvive Full Resist Shampoo'],
  [65, 'ELVIVE', 'GLYCOLIC GLOSS', "L'Oréal Paris Elvive Glycolic Gloss Shampoo"],
  [66, 'ELVIVE', 'GROWTH BOOSTER', "L'Oréal Elvive Growth Booster Shampoo"],
  [67, 'ELVIVE', 'HYDRA HYALURONIC & PURE', "L'Oréal Elvive Hydra Hyaluronic Shampoo"],
  [68, 'ELVIVE', 'TR5 & BOND REPAIR', 'L’Oréal Elvive Bond Repair Shampoo'],
  [69, 'ELVIVE', 'DREAM LONG', 'L’Oréal Elvive Dream Long No Haircut Cream'],
  [70, 'SKIN ACTIVE', 'CHARCOAL', 'Garnier Pure Active 3‑in‑1 Charcoal Cleanser'],
  [71, 'DERMO', 'AGE PERFECT', "L'Oréal Paris Age Perfect Golden Age Day Cream Packaging"],
  [72, 'DERMO', 'REVITALIFT', 'L’Oréal Revitalift Laser Day Cream'],
  [73, 'DERMO', 'WRINKLE EXPERT', "L'Oréal Paris Wrinkle Expert 45+ Day Cream"],
  [74, 'MEN EXPERT', 'HYDRA ENERGETIC', "L'Oréal Men Expert Hydra Energetic Moisturiser"],
  [75, 'SKIN ACTIVE', 'VITAMIN C', 'Garnier Vitamin C Glow Boost Serum Application Guide'],
  [76, 'DERMO', 'BRIGHT REVEAL', "L'Oréal Paris Bright Reveal Serum"],
  [77, 'SKIN ACTIVE', 'VITAMIN C', 'Garnier SkinActive Vitamin C Glow Boosting Eye Cream'],
  [78, 'DERMO', 'REVITALIFT', 'L’Oréal Revitalift Filler Eye Serum'],
  [79, 'SKIN ACTIVE', 'MICELLAIRE WATER', 'Garnier SkinActive Micellar Cleansing Water'],
  [80, 'DERMO', 'OTHER', "L'Oréal Gentle Waterproof Eye & Lip Makeup Remover"],
  [81, 'SKIN ACTIVE', 'VITAMIN C', 'Garnier SkinActive Vitamin C Brightening Day Cream'],
  [82, 'SKIN ACTIVE', 'HYALURON+', 'Garnier Hyaluronic Aloe Jelly Cream'],
  [83, 'DERMO', 'TRIPLE ACTIVE', "L'Oréal Paris Triple Active 24H Day Cream"],
  [84, 'MEN EXPERT', 'BARBER CLUB', 'L’Oréal Men Expert Barber Club Moisturiser'],
  [85, 'SKIN ACTIVE', 'VITAMIN C', 'Garnier Skin Naturals Vitamin C Cleansing Gel'],
  [86, 'SKIN ACTIVE', 'HYALURON+', 'Garnier Hyaluronic Aloe Gel Facial Cleanser'],
  [87, 'SKIN ACTIVE', 'MICELLAIRE WATER', 'Garnier SkinActive Micellar Cleansing Water'],
  [88, 'DERMO', 'AGE PERFECT', "L'Oréal Age Perfect Classic Milk 200ml"],
  [89, 'DERMO', 'BRIGHT REVEAL', "L'Oréal Paris Bright Reveal Spot Fading Serum-In-Cleanser"],
  [90, 'DERMO', 'REVITALIFT', "L'Oréal Paris Revitalift Glycolic Resurfacing Gel Wash Cleanser"],
  [91, 'MEN EXPERT', 'BARBER CLUB', "L'Oréal Men Expert BarberClub 3‑in‑1 Wash"],
  [92, 'MEN EXPERT', 'HYDRA ENERGETIC', "L'Oréal Men Expert Hydra Energetic Face Wash"],
  [93, 'MEN EXPERT', 'POWER AGE', "L'Oréal Men Expert Power Age Hydrating Gel Cleanser"],
  [94, 'DERMO', 'REVITALIFT', "L'Oréal Paris Revitalift Glycolic Acid Peeling Toner"],
  [95, 'SKIN ACTIVE', 'VITAMIN C', 'Garnier Vitamin C Daily UV Glow-Boosting Fluid'],
  [96, 'DERMO', 'BRIGHT REVEAL', "L'Oréal Bright Reveal Dark Spot UV Fluid"],
  [97, 'FRUCTIS', 'STYLE', 'Garnier Fructis Style Anti-Humidity Hairspray'],
  [98, 'MEN EXPERT', 'BARBER CLUB', "L'Oréal Men Expert Barber Club Styling Cream"],
  [99, 'FRUCTIS', 'STYLE', 'Garnier Fructis Style Surf Hair Matte Texturising Gum'],
  [100, 'STUDIO LINE', 'STUDIO LINE', "L'Oréal Studio Line Neo Invisi Fix Hair Gel"]
];

test("each product name of the client's photo sheet is matched to its own row", () => {
  for (const [row, subBrandWord, family, name] of CLIENT_PRODUCT_NAMES) {
    const found = findAwardedProduct({ brand: name, sub_brand: null, family: null });
    const label = `row ${row}: ${name}`;

    assert.ok(found, `no match for ${label}`);
    assert.ok(found.sub_brand.includes(subBrandWord), `${label} → ${found.sub_brand}`);
    // The sheet prefixes the skincare families with "ΠΕΡΙΠΟΙΗΣΗ ΕΠΙΔΕΡΜΙΔΑΣ".
    assert.ok(
      found.family === family || found.family === `ΠΕΡΙΠΟΙΗΣΗ ΕΠΙΔΕΡΜΙΔΑΣ ${family}`,
      `${label} → ${found.family}`
    );
  }
});
