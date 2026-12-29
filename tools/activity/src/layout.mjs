// Geometry constants for the 840x480 GitHub activity card (identical for both themes).
export const L = {
  W: 840, H: 480,
  WIN: { x: 24, y: 26, w: 792, h: 428, r: 28 },
  TW: 178, TH: 104, TR: 20,
  TILES: [{ x: 48, y: 124 }, { x: 236, y: 124 }, { x: 48, y: 242 }, { x: 236, y: 242 }],
  CAL: { x: 428, y: 124, w: 364, h: 222, r: 24 },
  CAL_PAD: 16,
  DAYW: 41, DAYH: 41, DGAPX: 7.5, DGAPY: 7,
  GX0: 444, GY0: 180,
  BAR: { x: 68, y: 388, w: 704, h: 16, r: 8, gap: 4 },
  HEAD_X: 110, HEAD_Y: 97, HEAD_SIZE: 33,
  SEAL: { x: 75, y: 84.6, r: 19.2 },
  PILL: { y: 77, h: 28 },
  CAL_HEAD_Y: 150, CAL_RANGE_Y: 149, WEEKDAY_Y: 172, CAL_LEGEND_Y: 337,
  LANG_HEAD_X: 68, LANG_HEAD_Y: 378, LEGEND_BASE: 426, DOT_CY: 421.5,
  DIVIDER_Y: 351,
};

export const colX = (i) => L.GX0 + i * (L.DAYW + L.DGAPX);
export const colCX = (i) => colX(i) + L.DAYW / 2;
export const rowY = (r) => L.GY0 + r * (L.DAYH + L.DGAPY);
