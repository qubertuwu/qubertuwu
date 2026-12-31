// Geometry constants for the 840x480 GitHub activity card (identical for both themes).
// v5: generous outer inset around the glass window (33px sides, 32px top, 38px snow strip below),
// roomier inner padding (24px), larger radii (window 34, tiles 26, calendar 28, days 14).
export const L = {
  W: 840, H: 480,
  CARD_R: 30,
  WIN: { x: 33, y: 32, w: 774, h: 410, r: 34 },
  // content safe area: 24px inside the window on every side (text must stay inside)
  SAFE: { x0: 57, y0: 60, x1: 783, y1: 418 },
  TW: 172, TH: 100, TR: 26,
  TILES: [{ x: 57, y: 124 }, { x: 241, y: 124 }, { x: 57, y: 236 }, { x: 241, y: 236 }],
  CAL: { x: 427, y: 124, w: 356, h: 214, r: 28 },
  CAL_PAD: 12,
  DAYW: 41, DAYH: 39, DGAPX: 7.5, DGAPY: 6.5, DR: 14,
  GX0: 439, GY0: 175.5,
  BAR: { x: 57, y: 374.5, w: 726, h: 16, r: 8, gap: 4 },
  HEAD_X: 115, HEAD_Y: 99.5, HEAD_SIZE: 31,
  SEAL: { x: 84, y: 86.5, r: 19.2 },
  PILL: { y: 80.5, h: 28 },
  CAL_HEAD_X: 444, CAL_RANGE_X: 767,
  CAL_HEAD_Y: 149, CAL_RANGE_Y: 148, WEEKDAY_Y: 168.7, CAL_LEGEND_Y: 326.5,
  LANG_HEAD_X: 57, LANG_HEAD_Y: 364.5,
  LEGEND_BASE: 413.5, DOT_CY: 409.0,
  DIVIDER_Y: 343.5,
  // tile slots (relative to tile x,y)
  TILE_ICON: { dx: 34, dy: 32 },
  TILE_VALUE: { dx: 64, dy: 47 },
  TILE_LABEL: { dx: 14, dy: 82 },
  TILE_VALUE_SLOT: 98,
  // v7: metric labels auto-shrink into TW - 2*14 = 144 px so long strings
  // (e.g. "Contributions this year") never touch the tile edge.
  TILE_LABEL_SLOT: 144,
};

export const colX = (i) => L.GX0 + i * (L.DAYW + L.DGAPX);
export const colCX = (i) => colX(i) + L.DAYW / 2;
export const rowY = (r) => L.GY0 + r * (L.DAYH + L.DGAPY);
