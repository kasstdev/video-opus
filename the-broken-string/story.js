// Single source of truth for The Broken String (50.0 s, 24 fps)
// Drives picture timing, camera choreography, kite trajectory, cartouches, and sound events (events.json).
export const DUR = 50.0;
export const FPS = 24;
export const W = 1920, H = 1080;
export const GAP = 280;
export const STEP = W + GAP; // 2200 px per sheet along the handscroll (right -> left)

// Sheet world X origins (Sheet 0 = Print I at x=0, Sheet 1 = Print II at -2200, Sheet 2 = Print III at -4400, Sheet 3 = Print IV at -6600)
export const SHEET_X = [0, -STEP, -2 * STEP, -3 * STEP];

// Key narrative timestamps (aligned to musical cue grid)
export const T = {
  // Sec 1: Spring Pier (80 BPM, 0.75 s/beat)
  titleIn: 0.65,
  titleOut: 5.05,
  pullEnd: 4.20,
  seal1: 4.20,
  view1In: 5.35,
  view1Out: 10.65,
  gust1: 9.00,
  gust2: 9.75,
  gust3: 10.50,
  snap: 11.25,       // STRING SNAPS -> dead ma silence 11.25..12.00

  // Sec 2: Scroll 1 + Bamboo Squall (120 BPM, 0.50 s/beat)
  scroll1Start: 12.00,
  scroll1End: 14.00,
  view2In: 14.20,
  view2Out: 20.00,
  squallSwoop: 17.00,
  squallClimb: 18.60,
  scroll2Start: 20.50,
  scroll2End: 22.50,
  bellJCut: 21.20,   // J-cut harbour bell before Print III arrives

  // Sec 3: Lantern Watch (90 BPM, 0.667 s/beat)
  view3In: 22.80,
  view3Out: 29.80,
  snagStart: 25.50,  // kite snags on watchtower corner eave
  snagFree: 28.00,   // gust frees the kite
  scroll3Start: 30.50,
  scroll3End: 32.50,

  // Sec 4: Cedar Pier, First Snow — Alternate Impression (64 BPM, 0.9375 s/beat)
  reprint1: 32.70,   // winter slate bokashi sky block
  reprint2: 33.40,   // winter indigo sea & snowy wood block
  reprint3: 34.10,   // warm glowing ochre lantern block
  view4In: 32.80,
  view4Out: 39.60,
  ma2Start: 35.00,   // Real silence #2 (ma) 35.00..36.60
  ma2End: 36.60,     // Crystal bell + koto harmonic as kite enters top border!
  kiteLand: 40.40,   // Kite settles beside child's lantern
  washStart: 41.80,  // Paper-is-the-white snow wash begins
  washEnd: 45.10,    // World fully washed back to bare warm washi
  sealFinal: 45.30,  // Kite stamps down into chipped beni-red artist seal
  endTitleIn: 45.50, // Closing inscription holds 45.50..50.00 (4.5 s >= 4.0 s)
};

// Exported sound & cue events for mix.py and score.py
export function buildEvents() {
  return [
    // Ambience beds
    { t: 0.00,  type: 'amb', w: 'spring_bay', d: 11.25 },
    { t: 13.40, type: 'amb', w: 'bamboo_rain', d: 8.60 },  // L-cut tails past scroll2Start (20.5) to 22.0
    { t: 21.20, type: 'amb', w: 'dusk_harbour', d: 10.60 }, // J-cut enters early during scroll2
    { t: 32.20, type: 'amb', w: 'snow_hush', d: 2.80 },
    { t: 36.60, type: 'amb', w: 'snow_hush', d: 12.60 },

    // Sec 1 foley
    { t: 0.05,  type: 'kite_flutter', d: 3.60, v: 0.85 },
    { t: 0.65,  type: 'slip', v: 0.70 },
    { t: 4.20,  type: 'seal', v: 0.85 },
    { t: 5.35,  type: 'slip', v: 0.65 },
    { t: 8.50,  type: 'gust', d: 2.75, v: 0.60 },          // J-cut rising wind before gust1
    { t: 9.00,  type: 'gust_hit', v: 0.65 },
    { t: 9.75,  type: 'gust_hit', v: 0.80 },
    { t: 10.50, type: 'gust_hit', v: 0.95 },
    { t: 10.60, type: 'string_strain', d: 0.65, v: 0.90 },
    { t: 11.25, type: 'snap', v: 1.00 },                   // Crisp string snap right into silence #1

    // Sec 2 foley
    { t: 12.00, type: 'scroll', d: 2.00, v: 0.95 },
    { t: 14.20, type: 'slip', v: 0.70 },
    { t: 15.10, type: 'bamboo_clack', v: 0.75 },
    { t: 16.40, type: 'bamboo_clack', v: 0.90 },
    { t: 17.00, type: 'kite_whip', d: 1.40, v: 0.95 },
    { t: 18.60, type: 'bamboo_clack', v: 0.85 },
    { t: 19.80, type: 'kite_whip', d: 0.90, v: 0.75 },
    { t: 20.50, type: 'scroll', d: 2.00, v: 0.90 },

    // Sec 3 foley
    { t: 21.20, type: 'chime', v: 0.75 },                  // J-cut harbour wind chime / distant bell
    { t: 22.80, type: 'slip', v: 0.65 },
    { t: 24.40, type: 'hull_creak', v: 0.55 },
    { t: 25.50, type: 'snag_thud', v: 0.95 },
    { t: 25.60, type: 'cloth_flap', d: 2.35, v: 0.85 },
    { t: 28.00, type: 'snag_free', v: 0.95 },
    { t: 29.40, type: 'chime', v: 0.50 },
    { t: 30.50, type: 'scroll', d: 2.00, v: 0.75 },

    // Sec 4 foley (alternate impression baren sweeps + silence #2 + reunion + final seal)
    { t: 32.50, type: 'block', v: 0.70 },
    { t: 32.70, type: 'baren', d: 0.44, v: 0.90 },
    { t: 32.80, type: 'slip', v: 0.60 },
    { t: 33.40, type: 'baren', d: 0.44, v: 0.85 },
    { t: 34.10, type: 'baren', d: 0.44, v: 0.80 },
    // 35.00..36.60 = Silence #2 (ma)
    { t: 36.60, type: 'reunion_chime', v: 0.90 },
    { t: 40.40, type: 'kite_land', v: 0.85 },
    { t: 41.80, type: 'snow_wash', d: 3.30, v: 0.70 },
    { t: 45.30, type: 'seal', v: 1.00 },
    { t: 45.50, type: 'slip', v: 0.55 },
  ];
}
