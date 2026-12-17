import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(`${ROOT}${p}`, 'utf8');
const readJson = (p) => JSON.parse(read(p));
const compact = (svg) => svg.split(/(<style><!\[CDATA\[[\s\S]*?\]\]><\/style>)/).map((part) => (part.startsWith('<style>') ? part : part.replace(/\n/g, ''))).join('');
const TOKENS = readJson('data/tokens.json');
const SHAPES = readJson('data/text-shapes.json');
const COPY = readJson('data/banner-copy.json');
const C = TOKENS.colors;
const M = TOKENS.motion;
const EASE = M.easeOut;
const POP = 'cubic-bezier(.34,1.56,.64,1)';
const AVATAR = `data:image/webp;base64,${readFileSync(`${ROOT}assets/avatar.webp`).toString('base64')}`;
const NIXOS_PATH =
  'M7.352 1.592l-1.364.002L5.32 2.75l1.557 2.713-3.137-.008-1.32 2.34H14.11l-1.353-2.332-3.192-.006-2.214-3.865zm6.175 0l-2.687.025 5.846 10.127 1.341-2.34-1.59-2.765 2.24-3.85-.683-1.182h-1.336l-1.57 2.705-1.56-2.72zm6.887 4.195l-5.846 10.125 2.696-.008 1.601-2.76 4.453.016.682-1.183-.666-1.157-3.13-.008L21.778 8.1l-1.365-2.313zM9.432 8.086l-2.696.008-1.601 2.76-4.453-.016L0 12.02l.666 1.157 3.13.008-1.575 2.71 1.365 2.315L9.432 8.086zM7.33 12.25l-.006.01-.002-.004-1.342 2.34 1.59 2.765-2.24 3.85.684 1.182H7.35l.004-.006h.001l1.567-2.698 1.558 2.72 2.688-.026-.004-.006h.01L7.33 12.25zm2.55 3.93l1.354 2.332 3.192.006 2.215 3.865 1.363-.002.668-1.156-1.557-2.713 3.137.008 1.32-2.34H9.881Z';

const W = 840;
const H = 420;
const RX = 28;
const SPLIT = 336;
const STRIP_H = H - SPLIT;

// ---- copy & layout ----
const X = 64;
const NAME_SIZE = 96;
const ROLE_SIZE = 30;
const ROLE_TRACK = 0.6;
const TYPED_SIZE = 34;
const TYPED_TRACK = 0.2;
const NIX_SIZE = 13;
const NIX_TRACK = 0.4;
const BTN_SIZE = 13;
const BTN_TRACK = 1.2;
const BTN_H = 44;
const PILL_H = 46;
const BTN_PAD = 24;
const BTN_GAP = 14;
const CHIP_SIZE = 13;
const CHIP_TRACK = 0.4;
const CHIP_H = 30;
const CHIP_PAD = 14;
const CHIP_GAP = 8;
const GAP_AFTER_CTA = 24;

const lsb = (key, size) => (SHAPES[COPY[key].font].shapes[COPY[key].text].lsb || 0) * size;
const ASC = { typed: 0.78 };

const shape = (key) => {
  const c = COPY[key];
  return { ...SHAPES[c.font].shapes[c.text], text: c.text, font: c.font };
};
const textW = (key, size, tracking = 0) => {
  const s = shape(key);
  return s.width * size + (s.text.length - 1) * tracking;
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const fnum = (n, p = 3) => {
  const s = Number(n).toFixed(p).replace(/0+$/, '').replace(/\.$/, '');
  return s === '-0' ? '0' : s;
};

const NAME_PLATE_W = Math.round(textW('name', NAME_SIZE) + 48);
const NAME_PLATE_X = X - 24;
const NAME_PLATE_Y = 24;
const NAME_PLATE_H = 112;
const NAME_BASE = Math.round(NAME_PLATE_Y + (NAME_PLATE_H + 0.7 * NAME_SIZE) / 2);
const ROLE_BASE = 180;
const TYPED_BASE1 = 256;
const TYPED_BASE2 = 296;
const NIX_BASE = 326;
const BTN_Y = 358;
const CHIP_Y = SPLIT + ((STRIP_H - CHIP_H) / 2);

const LINE1 = COPY.line1.text;
const LINE2 = COPY.line2.text;
const BTN1_W = Math.round(textW('btnProjects', BTN_SIZE, BTN_TRACK) + BTN_PAD * 2);
const BTN2_W = Math.round(textW('btnContact', BTN_SIZE, BTN_TRACK) + BTN_PAD * 2);
const BTN2_X = X + BTN1_W + BTN_GAP;
const CURSOR_W = 2;
const CURSOR_H = 28;
const CURSOR_GAP = 4;
const TYPED_X = (key) => X - lsb(key, TYPED_SIZE);

// ---- language chips (glass pills) ----
const CHIPS = [
  { key: 'chipCsharp', name: 'csharp', label: 'C#', lang: 'c%23' },
  { key: 'chipRust', name: 'rust', label: 'Rust', lang: 'rust' },
  { key: 'chipCpp', name: 'cpp', label: 'C++', lang: 'c%2B%2B' },
  { key: 'chipPython', name: 'python', label: 'Python', lang: 'python' },
  { key: 'chipJava', name: 'java', label: 'Java', lang: 'java' }
].map((c) => ({ ...c, w: Math.round(textW(c.key, CHIP_SIZE, CHIP_TRACK) + CHIP_PAD * 2) }));
{
  let cx = X + BTN1_W + BTN_GAP + BTN2_W + GAP_AFTER_CTA;
  for (const chip of CHIPS) {
    chip.x = cx;
    cx += chip.w + CHIP_GAP;
  }
}

// ---- spinning language badges in the right zone ----
const LOGOS = [
  { name: 'csharp', label: 'C#', d: "M1.194 7.543v8.913c0 1.103.588 2.122 1.544 2.674l7.718 4.456a3.086 3.086 0 0 0 3.088 0l7.718-4.456a3.087 3.087 0 0 0 1.544-2.674V7.543a3.084 3.084 0 0 0-1.544-2.673L13.544.414a3.086 3.086 0 0 0-3.088 0L2.738 4.87a3.085 3.085 0 0 0-1.544 2.673Zm5.403 2.914v3.087a.77.77 0 0 0 .772.772.773.773 0 0 0 .772-.772.773.773 0 0 1 1.317-.546.775.775 0 0 1 .226.546 2.314 2.314 0 1 1-4.631 0v-3.087c0-.615.244-1.203.679-1.637a2.312 2.312 0 0 1 3.274 0c.434.434.678 1.023.678 1.637a.769.769 0 0 1-.226.545.767.767 0 0 1-1.091 0 .77.77 0 0 1-.226-.545.77.77 0 0 0-.772-.772.771.771 0 0 0-.772.772Zm12.35 3.087a.77.77 0 0 1-.772.772h-.772v.772a.773.773 0 0 1-1.544 0v-.772h-1.544v.772a.773.773 0 0 1-1.317.546.775.775 0 0 1-.226-.546v-.772H12a.771.771 0 1 1 0-1.544h.772v-1.543H12a.77.77 0 1 1 0-1.544h.772v-.772a.773.773 0 0 1 1.317-.546.775.775 0 0 1 .226.546v.772h1.544v-.772a.773.773 0 0 1 1.544 0v.772h.772a.772.772 0 0 1 0 1.544h-.772v1.543h.772a.776.776 0 0 1 .772.772Zm-3.088-2.315h-1.544v1.543h1.544v-1.543Z", x: 468, y: 104, r: 18, ld: '24s', dl: '-3s' },
  { name: 'rust', label: 'Rust', d: "M23.8346 11.7033l-1.0073-.6236a13.7268 13.7268 0 00-.0283-.2936l.8656-.8069a.3483.3483 0 00-.1154-.578l-1.1066-.414a8.4958 8.4958 0 00-.087-.2856l.6904-.9587a.3462.3462 0 00-.2257-.5446l-1.1663-.1894a9.3574 9.3574 0 00-.1407-.2622l.49-1.0761a.3437.3437 0 00-.0274-.3361.3486.3486 0 00-.3006-.154l-1.1845.0416a6.7444 6.7444 0 00-.1873-.2268l.2723-1.153a.3472.3472 0 00-.417-.4172l-1.1532.2724a14.0183 14.0183 0 00-.2278-.1873l.0415-1.1845a.3442.3442 0 00-.49-.328l-1.076.491c-.0872-.0476-.1742-.0952-.2623-.1407l-.1903-1.1673A.3483.3483 0 0016.256.955l-.9597.6905a8.4867 8.4867 0 00-.2855-.086l-.414-1.1066a.3483.3483 0 00-.5781-.1154l-.8069.8666a9.2936 9.2936 0 00-.2936-.0284L12.2946.1683a.3462.3462 0 00-.5892 0l-.6236 1.0073a13.7383 13.7383 0 00-.2936.0284L9.9803.3374a.3462.3462 0 00-.578.1154l-.4141 1.1065c-.0962.0274-.1903.0567-.2855.086L7.744.955a.3483.3483 0 00-.5447.2258L7.009 2.348a9.3574 9.3574 0 00-.2622.1407l-1.0762-.491a.3462.3462 0 00-.49.328l.0416 1.1845a7.9826 7.9826 0 00-.2278.1873L3.8413 3.425a.3472.3472 0 00-.4171.4171l.2713 1.1531c-.0628.075-.1255.1509-.1863.2268l-1.1845-.0415a.3462.3462 0 00-.328.49l.491 1.0761a9.167 9.167 0 00-.1407.2622l-1.1662.1894a.3483.3483 0 00-.2258.5446l.6904.9587a13.303 13.303 0 00-.087.2855l-1.1065.414a.3483.3483 0 00-.1155.5781l.8656.807a9.2936 9.2936 0 00-.0283.2935l-1.0073.6236a.3442.3442 0 000 .5892l1.0073.6236c.008.0982.0182.1964.0283.2936l-.8656.8079a.3462.3462 0 00.1155.578l1.1065.4141c.0273.0962.0567.1914.087.2855l-.6904.9587a.3452.3452 0 00.2268.5447l1.1662.1893c.0456.088.0922.1751.1408.2622l-.491 1.0762a.3462.3462 0 00.328.49l1.1834-.0415c.0618.0769.1235.1528.1873.2277l-.2713 1.1541a.3462.3462 0 00.4171.4161l1.153-.2713c.075.0638.151.1255.2279.1863l-.0415 1.1845a.3442.3442 0 00.49.327l1.0761-.49c.087.0486.1741.0951.2622.1407l.1903 1.1662a.3483.3483 0 00.5447.2268l.9587-.6904a9.299 9.299 0 00.2855.087l.414 1.1066a.3452.3452 0 00.5781.1154l.8079-.8656c.0972.0111.1954.0203.2936.0294l.6236 1.0073a.3472.3472 0 00.5892 0l.6236-1.0073c.0982-.0091.1964-.0183.2936-.0294l.8069.8656a.3483.3483 0 00.578-.1154l.4141-1.1066a8.4626 8.4626 0 00.2855-.087l.9587.6904a.3452.3452 0 00.5447-.2268l.1903-1.1662c.088-.0456.1751-.0931.2622-.1407l1.0762.49a.3472.3472 0 00.49-.327l-.0415-1.1845a6.7267 6.7267 0 00.2267-.1863l1.1531.2713a.3472.3472 0 00.4171-.416l-.2713-1.1542c.0628-.0749.1255-.1508.1863-.2278l1.1845.0415a.3442.3442 0 00.328-.49l-.49-1.076c.0475-.0872.0951-.1742.1407-.2623l1.1662-.1893a.3483.3483 0 00.2258-.5447l-.6904-.9587.087-.2855 1.1066-.414a.3462.3462 0 00.1154-.5781l-.8656-.8079c.0101-.0972.0202-.1954.0283-.2936l1.0073-.6236a.3442.3442 0 000-.5892zm-6.7413 8.3551a.7138.7138 0 01.2986-1.396.714.714 0 11-.2997 1.396zm-.3422-2.3142a.649.649 0 00-.7715.5l-.3573 1.6685c-1.1035.501-2.3285.7795-3.6193.7795a8.7368 8.7368 0 01-3.6951-.814l-.3574-1.6684a.648.648 0 00-.7714-.499l-1.473.3158a8.7216 8.7216 0 01-.7613-.898h7.1676c.081 0 .1356-.0141.1356-.088v-2.536c0-.074-.0536-.0881-.1356-.0881h-2.0966v-1.6077h2.2677c.2065 0 1.1065.0587 1.394 1.2088.0901.3533.2875 1.5044.4232 1.8729.1346.413.6833 1.2381 1.2685 1.2381h3.5716a.7492.7492 0 00.1296-.0131 8.7874 8.7874 0 01-.8119.9526zM6.8369 20.024a.714.714 0 11-.2997-1.396.714.714 0 01.2997 1.396zM4.1177 8.9972a.7137.7137 0 11-1.304.5791.7137.7137 0 011.304-.579zm-.8352 1.9813l1.5347-.6824a.65.65 0 00.33-.8585l-.3158-.7147h1.2432v5.6025H3.5669a8.7753 8.7753 0 01-.2834-3.348zm6.7343-.5437V8.7836h2.9601c.153 0 1.0792.1772 1.0792.8697 0 .575-.7107.7815-1.2948.7815zm10.7574 1.4862c0 .2187-.008.4363-.0243.651h-.9c-.09 0-.1265.0586-.1265.1477v.413c0 .973-.5487 1.1846-1.0296 1.2382-.4576.0517-.9648-.1913-1.0275-.4717-.2704-1.5186-.7198-1.8436-1.4305-2.4034.8817-.5599 1.799-1.386 1.799-2.4915 0-1.1936-.819-1.9458-1.3769-2.3153-.7825-.5163-1.6491-.6195-1.883-.6195H5.4682a8.7651 8.7651 0 014.907-2.7699l1.0974 1.151a.648.648 0 00.9182.0213l1.227-1.1743a8.7753 8.7753 0 016.0044 4.2762l-.8403 1.8982a.652.652 0 00.33.8585l1.6178.7188c.0283.2875.0425.577.0425.8717zm-9.3006-9.5993a.7128.7128 0 11.984 1.0316.7137.7137 0 01-.984-1.0316zm8.3389 6.71a.7107.7107 0 01.9395-.3625.7137.7137 0 11-.9405.3635z", x: 728, y: 78, r: 19, ld: '34s', dl: '-11s' },
  { name: 'cpp', label: 'C++', d: "M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z", x: 790, y: 196, r: 18, ld: '27s', dl: '-7s', rev: true },
  { name: 'python', label: 'Python', d: "M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088", x: 700, y: 312, r: 18, ld: '30s', dl: '-17s', rev: true },
  { name: 'java', label: 'Java', d: "M8.851 18.56s-.917.534.653.714c1.902.218 2.874.187 4.969-.211 0 0 .552.346 1.321.646-4.699 2.013-10.633-.118-6.943-1.149M8.276 15.933s-1.028.761.542.924c2.032.209 3.636.227 6.413-.308 0 0 .384.389.987.602-5.679 1.661-12.007.13-7.942-1.218M13.116 11.475c1.158 1.333-.304 2.533-.304 2.533s2.939-1.518 1.589-3.418c-1.261-1.772-2.228-2.652 3.007-5.688 0-.001-8.216 2.051-4.292 6.573M19.33 20.504s.679.559-.747.991c-2.712.822-11.288 1.069-13.669.033-.856-.373.75-.89 1.254-.998.527-.114.828-.093.828-.093-.953-.671-6.156 1.317-2.643 1.887 9.58 1.553 17.462-.7 14.977-1.82M9.292 13.21s-4.362 1.036-1.544 1.412c1.189.159 3.561.123 5.77-.062 1.806-.152 3.618-.477 3.618-.477s-.637.272-1.098.587c-4.429 1.165-12.986.623-10.522-.568 2.082-1.006 3.776-.892 3.776-.892M17.116 17.584c4.503-2.34 2.421-4.589.968-4.285-.355.074-.515.138-.515.138s.132-.207.385-.297c2.875-1.011 5.086 2.981-.928 4.562 0-.001.07-.062.09-.118M14.401 0s2.494 2.494-2.365 6.33c-3.896 3.077-.888 4.832-.001 6.836-2.274-2.053-3.943-3.858-2.824-5.539 1.644-2.469 6.197-3.665 5.19-7.627M9.734 23.924c4.322.277 10.959-.153 11.116-2.198 0 0-.302.775-3.572 1.391-3.688.694-8.239.613-10.937.168 0-.001.553.457 3.393.639", x: 486, y: 304, r: 18, ld: '22s', dl: '-5s' }
];
const HREF = {
  projects: 'https://github.com/qubertuwu?tab=repositories',
  contact: 'https://github.com/qubertuwu',
  chip: (lang) => `https://github.com/qubertuwu?tab=repositories&language=${lang}`
};

// ---- glyph defs from shaped outlines ----
const GLYPHS = new Map();
const GLYPH_LIST = [];
function glyphId(font, d) {
  const key = `${font}:${d}`;
  let id = GLYPHS.get(key);
  if (!id) {
    id = `g${GLYPH_LIST.length}`;
    GLYPHS.set(key, id);
    GLYPH_LIST.push({ id, d });
  }
  return id;
}
for (const key of Object.keys(COPY)) {
  const c = COPY[key];
  for (const g of SHAPES[c.font].shapes[c.text].glyphs) {
    if (g.d) glyphId(c.font, g.d);
  }
}
function glyphDefsFor(keys) {
  const m = new Map();
  for (const key of keys) {
    const c = COPY[key];
    for (const g of SHAPES[c.font].shapes[c.text].glyphs) {
      if (g.d) m.set(glyphId(c.font, g.d), g.d);
    }
  }
  return [...m].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('\n');
}
function textNode(key, { x, y, size, tracking = 0, fill, opacity = '' }) {
  const c = COPY[key];
  const s = SHAPES[c.font].shapes[c.text];
  let uses = '';
  for (const g of s.glyphs) {
    if (!g.d) continue;
    const xe = g.x + (g.c * tracking) / size;
    uses += `<use href="#${glyphId(c.font, g.d)}" transform="translate(${fnum(xe, 4)} 0)"/>`;
  }
  return `<g transform="translate(${fnum(x)} ${fnum(y)}) scale(${fnum(size, 2)})" fill="${fill}"${opacity ? ` opacity="${opacity}"` : ''}>${uses}</g>`;
}

// ---- timeline ----
const CYCLE = 12000;
const PRE = 600;
const TYPE = 4850;
const TOTAL_CHARS = LINE1.length + LINE2.length;
const T1 = PRE + TYPE * (LINE1.length / TOTAL_CHARS);
const TEND = PRE + TYPE;
const REST_END = TEND + 6000;
const HOLD_END = REST_END + 130;
const pct = (ms) => `${Math.round((ms / CYCLE) * 100 * 10000) / 10000}%`;
const P_HOLD = pct(HOLD_END);

function blinkKeyframes(sel) {
  const stops = [[0, 1], [TEND, 1]];
  for (let k = 1; k <= 12; k++) stops.push([TEND + k * 500, k % 2 === 1 ? 0 : 1]);
  stops.push([HOLD_END, 0], [CYCLE, 0]);
  const map = new Map();
  for (const [t, v] of stops) map.set(t, v);
  const frames = [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([t, v]) => `${t === CYCLE ? '100%' : pct(t)}{opacity:${v}}`)
    .join('');
  return `@keyframes ${sel}{${frames}}`;
}

function css() {
  return `
.q-enter{animation:q-rise 420ms ${EASE} both;animation-delay:var(--d,0ms)}
.q-pop{animation:q-pop 420ms ${POP} both;animation-delay:var(--d,0ms);transform-box:fill-box;transform-origin:center}
.q-fadein{animation:q-fade 280ms ${EASE} both;animation-delay:var(--d,0ms)}
.q-spinin{animation:q-spin-in 600ms ${EASE} both;animation-delay:var(--d,0ms);transform-box:fill-box;transform-origin:center}
@keyframes q-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes q-pop{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}
@keyframes q-fade{from{opacity:0}to{opacity:1}}
@keyframes q-spin-in{from{opacity:0;transform:rotate(-30deg) scale(.9)}to{opacity:1;transform:rotate(0deg) scale(1)}}

.q-fall{transform-box:fill-box;transform-origin:0 0;animation:q-snow-fall var(--fd,13s) linear infinite;animation-delay:var(--dl,0s)}
@keyframes q-snow-fall{from{transform:translateY(-16px)}to{transform:translateY(440px)}}
.q-sway{transform-box:fill-box;animation:q-snow-sway var(--sd,2.5s) ${M.easeSway} infinite alternate}
@keyframes q-snow-sway{from{transform:translateX(calc(var(--sw,12px) * -1))}to{transform:translateX(var(--sw,12px))}}
.q-flake-spin{transform-box:fill-box;transform-origin:center;animation:q-snow-spin 9s linear infinite;animation-delay:var(--dl,0s)}
@keyframes q-snow-spin{from{transform:rotate(0deg)}to{transform:rotate(60deg)}}

.q-bigflake-spin{transform-box:fill-box;transform-origin:center;animation:q-big-spin 48s linear infinite}
@keyframes q-big-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
.q-bigflake-rev{transform-box:fill-box;transform-origin:center;animation:q-big-rev 36s linear infinite}
@keyframes q-big-rev{from{transform:rotate(0deg)}to{transform:rotate(-360deg)}}
.q-logo-spin{transform-box:view-box;animation:q-logo-rot var(--ld,26s) linear infinite;animation-delay:var(--dl,0s);animation-direction:var(--dir,normal)}
@keyframes q-logo-rot{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
.q-float{animation:q-float 7s ease-in-out infinite alternate}
@keyframes q-float{from{transform:translateY(-5px)}to{transform:translateY(5px)}}
.q-halo{animation:q-halo 8s ease-in-out infinite alternate}
@keyframes q-halo{from{opacity:.55}to{opacity:1}}
.q-aurora{animation:q-aurora 40s ease-in-out infinite alternate}
@keyframes q-aurora{from{transform:translateX(-24px)}to{transform:translateX(24px)}}
.q-twinkle{animation:q-twinkle var(--td,5s) ease-in-out infinite alternate;animation-delay:var(--dl,0s)}
@keyframes q-twinkle{from{opacity:.15}to{opacity:.9}}

.q-plate-sweep{animation:q-plate-sweep 9s ${EASE} infinite}
@keyframes q-plate-sweep{0%,70%{transform:translateX(-140px)}100%{transform:translateX(360px)}}

.q-spec{animation:q-spec-x 7s linear infinite}
@keyframes q-spec-x{0%{transform:translateX(-160px);animation-timing-function:${EASE}}20%{transform:translateX(940px)}100%{transform:translateX(940px)}}
.q-spec-op{animation:q-spec-op 7s linear infinite}
@keyframes q-spec-op{0%{opacity:0}3%{opacity:1}17%{opacity:1}20%{opacity:0}100%{opacity:0}}

.q-typed-fade{animation:q-typed-fade ${CYCLE}ms linear infinite}
@keyframes q-typed-fade{0%{opacity:1}${P_HOLD}{opacity:1;animation-timing-function:${EASE}}100%{opacity:0}}
.q-blink{animation:q-blink ${CYCLE}ms step-end infinite}
${blinkKeyframes('q-blink')}
.q-type-static{display:none}

@media (prefers-reduced-motion:reduce){
  .q-anim,[class^="q-"],[class*=" q-"]{animation:none !important}
  .q-type-anim{display:none !important}
  .q-type-static{display:inline !important}
}
@media (prefers-reduced-transparency:reduce){
  .q-glass{fill-opacity:1}
}`;
}

// ---- small snowflake symbol ----
function miniFlake() {
  const f = (n) => String(Math.round(n * 100) / 100);
  const polar = (r, deg) => {
    const a = (deg * Math.PI) / 180;
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = k * 60;
    const [x1, y1] = polar(1.2, a);
    const [x2, y2] = polar(7, a);
    const [bx, by] = polar(3.2, a);
    const [l1x, l1y] = polar(5, a - 24);
    const [r1x, r1y] = polar(5, a + 24);
    const [l2x, l2y] = polar(5.9, a - 20);
    const [r2x, r2y] = polar(5.9, a + 20);
    d += `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}M${f(bx)} ${f(by)}L${f(l1x)} ${f(l1y)}M${f(bx)} ${f(by)}L${f(r1x)} ${f(r1y)}M${f(x2)} ${f(y2)}L${f(l2x)} ${f(l2y)}M${f(x2)} ${f(y2)}L${f(r2x)} ${f(r2y)}`;
  }
  const hub = [];
  for (let k = 0; k < 6; k++) {
    const [x, y] = polar(2.1, k * 60);
    hub.push(`${f(x)},${f(y)}`);
  }
  return `<symbol id="q-flake" viewBox="-8 -8 16 16"><g fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/><polygon points="${hub.join(' ')}"/></g></symbol>`;
}

// ---- frost rosette ornament (6-petal lace flower) ----
const polar = (r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a)];
};
const pt = (r, deg) => polar(r, deg).map((v) => fnum(v, 2)).join(' ');

function rosette(r, petals = 6, rot = 0, veins = true) {
  let d = '';
  for (let k = 0; k < petals; k++) {
    const a = rot + (k * 360) / petals;
    const tip = pt(r, a);
    const shoulder = r * 0.62;
    d += `M0 0 Q${pt(shoulder, a - 32)} ${tip} Q${pt(shoulder, a + 32)} 0 Z`;
    if (veins) {
      const vlen = r * 0.52;
      d += `M${pt(r * 0.14, a - 18)} Q${pt(vlen * 0.7, a - 8)} ${pt(vlen, a)}`;
      d += `M${pt(r * 0.14, a + 18)} Q${pt(vlen * 0.7, a + 8)} ${pt(vlen, a)}`;
    }
  }
  return d;
}
function rosetteSvg(r, cx, cy, { petals = 6, rot = 0, inner = 0.45, sw = 0.9 } = {}) {
  const d = rosette(r, petals, rot, true);
  const d2 = rosette(r * inner, petals, rot + 360 / petals / 2, false);
  return `<g transform="translate(${fnum(cx)} ${fnum(cy)})" fill="none"><path d="${d}" stroke-width="${sw}"/><path d="${d2}" stroke-width="${sw * 0.8}"/><circle r="${fnum(r * 0.11, 2)}" stroke-width="${sw}"/></g>`;
}
function mandala(r, cx, cy, { petals = 8, rot = 0, sw = 0.9, scallops = true } = {}) {
  const ring = r * 0.82;
  let lace = '';
  for (let k = 0; k < petals * 2; k++) {
    const a = rot + (k * 360) / (petals * 2);
    const [x, y] = polar(ring, a);
    const [x2, y2] = polar(r, a + 180 / (petals * 2));
    lace += `M${fnum(x, 2)} ${fnum(y, 2)} Q${fnum((x + x2) * 0.5 + Math.cos((a + 12) * Math.PI / 180) * r * 0.16, 2)} ${fnum((y + y2) * 0.5 + Math.sin((a + 12) * Math.PI / 180) * r * 0.16, 2)} ${fnum(x2, 2)} ${fnum(y2, 2)} `;
  }
  let d = '';
  for (let k = 0; k < petals; k++) {
    const a = rot + (k * 360) / petals;
    const tip = pt(r * 0.78, a);
    const w = petals > 6 ? 30 : 34;
    d += `M${pt(r * 0.16, a - w)} Q${pt(r * 0.46, a - w * 0.9)} ${tip} Q${pt(r * 0.46, a + w * 0.9)} ${pt(r * 0.16, a + w)} Z`;
    d += `M${pt(r * 0.3, a)} L${pt(r * 0.62, a)}`;
    for (const side of [-1, 1]) {
      d += `M${pt(r * 0.5, a)} L${pt(r * 0.66, a + side * 13)}`;
    }
  }
  let inner = '';
  for (let k = 0; k < petals; k++) {
    const a = rot + ((k + 0.5) * 360) / petals;
    inner += `M${pt(r * 0.1, a)} L${pt(r * 0.42, a)}`;
    const [dx, dy] = polar(r * 0.52, a);
    inner += `M${fnum(dx - 1.6, 2)} ${fnum(dy, 2)} a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0`;
  }
  return `<g transform="translate(${fnum(cx, 2)} ${fnum(cy, 2)})" fill="none" stroke-width="${sw}">
<circle r="${fnum(r, 2)}"/>
<circle r="${fnum(ring, 2)}" stroke-opacity=".7"/>
<circle r="${fnum(r * 0.34, 2)}" stroke-opacity=".85"/>
<path d="${d}"/>
${scallops ? `<path d="${lace}" stroke-opacity=".85"/>` : ''}
<path d="${inner}" stroke-opacity=".85"/>
<circle r="${fnum(r * 0.07, 2)}" fill="currentColor" stroke="none"/>
</g>`;
}
function frostOrnaments(T) {
  const col = T.ornament;
  const stem = (d, sw = 0.75, op = 0.8) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" opacity="${op}"/>`;
  const diamond = (x, y, r, op = 0.85) => `<path d="M${x} ${y - r}l${r * 0.55} ${r * 0.45} ${r * 0.45} ${r * 0.55}-${r * 0.45} ${r * 0.55}-${r * 0.55} ${r * 0.45}-${r * 0.45}-${r * 0.55}-${r * 0.55}-${r * 0.45} ${r * 0.45}-${r * 0.55} ${r * 0.55}-${r * 0.45}z" fill="${col}" stroke="none" opacity="${op}"/>`;
  return `<g stroke="${col}" stroke-linecap="round" stroke-linejoin="round" color="${col}">
<g opacity="${T.ornamentOp}">
${mandala(32, 780, 56, { petals: 8, rot: 22.5, sw: 0.95 })}
${mandala(13, 820, 146, { petals: 6, rot: 0, sw: 0.8 })}
${mandala(11, 520, 40, { petals: 8, rot: 22.5, sw: 0.75, scallops: false })}
${mandala(11, 640, 318, { petals: 6, rot: 15, sw: 0.75, scallops: false })}
${stem('M748 88 Q734 102 724 118', 0.8)}
${stem('M748 88 Q760 102 762 118', 0.7)}
${stem('M818 162 Q828 176 826 192', 0.7)}
${stem('M652 314 Q666 322 678 334', 0.7)}
</g>
<g fill="none" opacity="${T.ornamentOp}">
${diamond(702, 42, 4.5, 0.9)}
${diamond(826, 110, 3.5, 0.8)}
${diamond(752, 246, 4, 0.8)}
${diamond(668, 330, 3.5, 0.8)}
${diamond(448, 62, 3.5, 0.75)}
${diamond(830, 320, 3.5, 0.8)}
${diamond(532, 330, 3.5, 0.75)}
</g>
</g>`;
}

// ---- snow ----
const FLAKES = [
  { l: 'far', x: 40, y: 92, d: 18, dl: 0 },
  { l: 'far', x: 196, y: 34, d: 14, dl: -3 },
  { l: 'far', x: 330, y: 60, d: 18, dl: -6 },
  { l: 'far', x: 448, y: 306, d: 18, dl: -2.25 },
  { l: 'far', x: 468, y: 112, d: 18, dl: -4.5 },
  { l: 'far', x: 556, y: 34, d: 16, dl: -8 },
  { l: 'far', x: 712, y: 74, d: 18, dl: -6.75 },
  { l: 'far', x: 812, y: 118, d: 20, dl: -9 },
  { l: 'mid', x: 462, y: 64, d: 13, sw: 12, sx: 2.5, dl: 0 },
  { l: 'mid', x: 470, y: 300, d: 13, sw: 12, sx: 2.5, dl: -2.17 },
  { l: 'mid', x: 470, y: 188, d: 13, sw: 12, sx: 2.5, dl: -4.33 },
  { l: 'mid', x: 534, y: 16, d: 13, sw: 10, sx: 2.5, dl: -6.5 },
  { l: 'near', x: 498, y: 130, d: 9, sw: 16, sx: 2, dl: 0 },
  { l: 'near', x: 800, y: 44, d: 9, sw: 16, sx: 2, dl: -2.25 },
  { l: 'near', x: 488, y: 300, d: 9, sw: 16, sx: 2, dl: -4.5 },
  { l: 'near', x: 760, y: 140, d: 9, sw: 16, sx: 2, dl: -6.75 }
];
const LAYER = {
  far: { size: 8, opacity: 0.35 },
  mid: { size: 12, opacity: 0.6 },
  near: { size: 18, opacity: 0.9 }
};
function snowNodes(theme) {
  const colors = { far: theme.flakeFar, mid: theme.flakeMid, near: theme.flakeNear };
  return FLAKES.map((fl) => {
    const p = LAYER[fl.l];
    const use = `<use href="#q-flake" x="${-p.size / 2}" y="${-p.size / 2}" width="${p.size}" height="${p.size}" color="${colors[fl.l]}" opacity="${p.opacity}"/>`;
    if (fl.l === 'far') {
      return `<g transform="translate(${fl.x} 0)"><g class="q-anim q-fall" style="--fd:${fl.d}s;--dl:${fl.dl}s" transform="translate(0 ${fl.y})">${use}</g></g>`;
    }
    const inner = fl.l === 'near' ? `<g class="q-anim q-flake-spin" style="--dl:${fl.dl}s">${use}</g>` : use;
    return `<g transform="translate(${fl.x} 0)"><g class="q-anim q-fall" style="--fd:${fl.d}s;--dl:${fl.dl}s" transform="translate(0 ${fl.y})"><g class="q-anim q-sway" style="--sd:${fl.sx}s;--sw:${fl.sw}px;--dl:${(fl.dl % 2).toFixed(2)}s">${inner}</g></g></g>`;
  }).join('');
}

function languageLogos(T) {
  const size = 20;
  const sc = size / 24;
  return LOGOS.map((l) => {
    const r = l.r;
    return `<g transform="translate(${l.x} ${l.y})">
<circle cy="2" r="${r}" fill="${T.avatarShadow}" opacity=".5"/>
<circle r="${r}" fill="url(#q-avatar-frame)"/>
<circle r="${r}" fill="none" stroke="url(#q-avatar-ring)" stroke-width="1.3"/>
<circle r="${r - 3}" fill="none" stroke="${T.innerEdge}" stroke-width=".9"/>
<path d="M${fnum(-r * 0.72, 2)} ${fnum(-r * 0.48, 2)} A${r} ${r} 0 0 1 ${fnum(-r * 0.1, 2)} ${fnum(-r * 0.97, 2)}" fill="none" stroke="${T.avatarRingA}" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>
</g>
<g class="q-anim q-logo-spin" style="transform-origin:${l.x}px ${l.y}px;--ld:${l.ld};--dl:${l.dl};--dir:${l.rev ? 'reverse' : 'normal'}"><path d="${l.d}" transform="translate(${fnum(l.x - size / 2, 2)} ${fnum(l.y - size / 2, 2)}) scale(${sc.toFixed(4)})" fill="url(#q-bigflake)"/></g>`;
  }).join('\n');
}

// ---- fine ice dust ----
const SPECKS = [
  [28, 58, 1.2], [52, 14, 1], [118, 6, 1.4], [206, 30, 0.9], [312, 12, 1.3],
  [402, 34, 0.9], [470, 8, 1.2], [806, 78, 1.1], [826, 168, 1.4], [812, 288, 1],
  [790, 388, 1.3], [742, 408, 0.9], [650, 414, 1.1], [520, 402, 1.2], [420, 384, 0.8],
  [336, 408, 1.1], [220, 400, 0.9], [86, 398, 1.3], [24, 312, 1.1], [12, 206, 0.9],
  [18, 128, 1.3], [340, 182, 0.8], [452, 70, 0.8], [500, 372, 0.9],
  [776, 152, 1.1], [748, 240, 0.9], [832, 254, 1.2]
];
function iceDust(color, opacity, yMin = 0) {
  return `<g fill="${color}" opacity="${opacity}">${SPECKS.filter(([, y]) => y >= yMin)
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`)
    .join('')}</g>`;
}

// ---- themes ----
const THEMES = {
  dark: {
    id: 'dark',
    bg: C['night-900'],
    bg2: C['night-800'],
    text: C.snow,
    name: C.snow,
    role: C['ice-300'],
    secondary: C.frost,
    accent: C['ice-500'],
    accent2: C['cyan-400'],
    edgeTop: 'rgba(242,251,255,.42)',
    edgeBottom: 'rgba(76,195,242,.26)',
    innerEdge: 'rgba(242,251,255,.10)',
    glassFill: 'rgba(165,228,255,.10)',
    glassFill2: 'rgba(34,211,238,.05)',
    glassDeep: 'rgba(6,11,24,.30)',
    glassStrokeTop: 'rgba(242,251,255,.55)',
    glassStrokeBottom: 'rgba(76,195,242,.30)',
    glassGlow: 'rgba(34,211,238,.14)',
    sheen: 'rgba(242,251,255,.20)',
    sheenSoft: 'rgba(242,251,255,.10)',
    frostWhite: 'rgba(242,251,255,1)',
    frostIce: C['ice-300'],
    ornament: C['ice-300'],
    ornamentOp: 0.5,
    dust: C.snow,
    flakeFar: C.frost,
    flakeMid: C['ice-300'],
    flakeNear: C.snow,
    bigFlakeA: C['ice-300'],
    bigFlakeB: C['ice-500'],
    halo: 'rgba(76,195,242,.34)',
    haloMid: 'rgba(34,211,238,.10)',
    aurora: 'rgba(34,211,238,.16)',
    aurora2: 'rgba(76,195,242,.12)',
    avatarShadow: 'rgba(0,0,0,.55)',
    avatarFrame: 'rgba(165,228,255,.12)',
    avatarRingA: 'rgba(242,251,255,.85)',
    avatarRingB: 'rgba(76,195,242,.35)',
    avatarInner: 'rgba(242,251,255,.18)',
    btn1FillTop: 'rgba(165,228,255,.30)',
    btn1FillBot: 'rgba(76,195,242,.14)',
    btn1EdgeTop: 'rgba(242,251,255,.75)',
    btn1EdgeBot: 'rgba(76,195,242,.40)',
    btn1Text: C.snow,
    btn2FillTop: 'rgba(124,156,196,.18)',
    btn2FillBot: 'rgba(124,156,196,.06)',
    btn2EdgeTop: 'rgba(242,251,255,.40)',
    btn2EdgeBot: 'rgba(76,195,242,.22)',
    btn2Text: C.snow,
    chipFillTop: 'rgba(165,228,255,.16)',
    chipFillBot: 'rgba(76,195,242,.06)',
    chipEdgeTop: 'rgba(242,251,255,.46)',
    chipEdgeBot: 'rgba(76,195,242,.24)',
    chipText: C.snow,
    btnSheen: 'rgba(242,251,255,.55)',
    btnShadow: 'rgba(0,0,0,.40)',
    noise: C.snow,
    noiseOp: 0.16,
    twinkle: C['cyan-400'],
    specG: C.snow
  },
  light: {
    id: 'light',
    bg: C.snow,
    bg2: 'rgba(165,228,255,.55)',
    text: C['night-900'],
    name: C['night-900'],
    role: C['night-700'],
    secondary: C['night-700'],
    accent: C['night-700'],
    accent2: C['ice-500'],
    edgeTop: 'rgba(255,255,255,.95)',
    edgeBottom: 'rgba(6,11,24,.22)',
    innerEdge: 'rgba(6,11,24,.06)',
    glassFill: 'rgba(255,255,255,.72)',
    glassFill2: 'rgba(165,228,255,.28)',
    glassDeep: 'rgba(6,11,24,.06)',
    glassStrokeTop: 'rgba(255,255,255,.98)',
    glassStrokeBottom: 'rgba(6,11,24,.18)',
    glassGlow: 'rgba(76,195,242,.14)',
    sheen: 'rgba(255,255,255,.75)',
    sheenSoft: 'rgba(255,255,255,.35)',
    frostWhite: 'rgba(255,255,255,1)',
    frostIce: C['ice-300'],
    ornament: C['ice-500'],
    ornamentOp: 0.62,
    dust: C['night-700'],
    flakeFar: C['ice-500'],
    flakeMid: C['ice-500'],
    flakeNear: C['night-700'],
    bigFlakeA: C['night-700'],
    bigFlakeB: C['ice-500'],
    halo: 'rgba(76,195,242,.30)',
    haloMid: 'rgba(34,211,238,.12)',
    aurora: 'rgba(76,195,242,.18)',
    aurora2: 'rgba(165,228,255,.35)',
    avatarShadow: 'rgba(6,11,24,.20)',
    avatarFrame: 'rgba(255,255,255,.75)',
    avatarRingA: 'rgba(255,255,255,1)',
    avatarRingB: 'rgba(6,11,24,.22)',
    avatarInner: 'rgba(6,11,24,.10)',
    btn1FillTop: 'rgba(6,11,24,.94)',
    btn1FillBot: 'rgba(6,11,24,.86)',
    btn1EdgeTop: 'rgba(6,11,24,.55)',
    btn1EdgeBot: 'rgba(76,195,242,.35)',
    btn1Text: C.snow,
    btn2FillTop: 'rgba(255,255,255,.85)',
    btn2FillBot: 'rgba(255,255,255,.55)',
    btn2EdgeTop: 'rgba(6,11,24,.32)',
    btn2EdgeBot: 'rgba(6,11,24,.14)',
    btn2Text: C['night-900'],
    chipFillTop: 'rgba(255,255,255,.82)',
    chipFillBot: 'rgba(255,255,255,.55)',
    chipEdgeTop: 'rgba(6,11,24,.28)',
    chipEdgeBot: 'rgba(6,11,24,.12)',
    chipText: C['night-900'],
    btnSheen: 'rgba(255,255,255,.85)',
    btnShadow: 'rgba(6,11,24,.14)',
    noise: C['night-900'],
    noiseOp: 0.07,
    twinkle: C['ice-500'],
    specG: C.snow
  }
};

// ---- glass controls ----
function buttonSvg(labelKey, w, theme, primary, idSuffix = '') {
  const id = `q-b${primary ? 'p' : 's'}${idSuffix}`;
  const fillTop = primary ? theme.btn1FillTop : theme.btn2FillTop;
  const fillBot = primary ? theme.btn1FillBot : theme.btn2FillBot;
  const edgeTop = primary ? theme.btn1EdgeTop : theme.btn2EdgeTop;
  const edgeBot = primary ? theme.btn1EdgeBot : theme.btn2EdgeBot;
  const textFill = primary ? theme.btn1Text : theme.btn2Text;
  const tw = textW(labelKey, BTN_SIZE, BTN_TRACK);
  const tx = (w - tw) / 2;
  const cap = 0.712 * BTN_SIZE;
  const ty = (BTN_H + cap) / 2;
  return `<defs>
<linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fillTop}"/><stop offset="1" stop-color="${fillBot}"/></linearGradient>
<linearGradient id="${id}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${edgeTop}"/><stop offset="1" stop-color="${edgeBot}"/></linearGradient>
<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${theme.btnSheen}" stop-opacity="0"/><stop offset=".5" stop-color="${theme.btnSheen}"/><stop offset="1" stop-color="${theme.btnSheen}" stop-opacity="0"/></linearGradient>
</defs>
<rect x="0" y="2" width="${w}" height="${BTN_H}" rx="14" fill="${theme.btnShadow}" opacity=".55"/>
<rect class="q-glass" x="0" y="0" width="${w}" height="${BTN_H}" rx="14" fill="url(#${id}f)"/>
<rect x=".75" y=".75" width="${w - 1.5}" height="${BTN_H - 1.5}" rx="13.25" fill="none" stroke="url(#${id}e)" stroke-width="1.5"/>
<rect x="2.5" y="2.5" width="${w - 5}" height="${BTN_H - 5}" rx="11.5" fill="none" stroke="${theme.innerEdge}" stroke-width="1"/>
<path d="M10 1.6 H${w - 10}" stroke="url(#${id}s)" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>
<path d="M5 5.5 Q5 3.5 7 3.5 H${w - 7} Q${w - 5} 3.5 ${w - 5} 5.5" fill="none" stroke="${theme.btnSheen}" stroke-width=".8" opacity=".35"/>
${textNode(labelKey, { x: tx, y: ty, size: BTN_SIZE, tracking: BTN_TRACK, fill: textFill })}
<circle cx="5.5" cy="${BTN_H - 9}" r="1.2" fill="${theme.accent2}" opacity=".55"/>`;
}

function chipSvg(key, w, theme, idSuffix = '') {
  const id = `q-c${idSuffix}`;
  const tw = textW(key, CHIP_SIZE, CHIP_TRACK);
  const tx = (w - tw) / 2;
  const cap = 0.712 * CHIP_SIZE;
  const ty = (CHIP_H + cap) / 2;
  return `<defs>
<linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${theme.chipFillTop}"/><stop offset="1" stop-color="${theme.chipFillBot}"/></linearGradient>
<linearGradient id="${id}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${theme.chipEdgeTop}"/><stop offset="1" stop-color="${theme.chipEdgeBot}"/></linearGradient>
</defs>
<rect x="0" y="1.5" width="${w}" height="${CHIP_H}" rx="15" fill="${theme.btnShadow}" opacity=".4"/>
<rect x="0" y="0" width="${w}" height="${CHIP_H}" rx="15" fill="url(#${id}f)"/>
<rect x=".6" y=".6" width="${w - 1.2}" height="${CHIP_H - 1.2}" rx="14.4" fill="none" stroke="url(#${id}e)" stroke-width="1.2"/>
<path d="M9 1.6 H${w - 9}" stroke="${theme.btnSheen}" stroke-width="1" stroke-linecap="round" opacity=".55"/>
${textNode(key, { x: tx, y: ty, size: CHIP_SIZE, tracking: CHIP_TRACK, fill: theme.chipText })}`;
}

// ---- SMIL typing timeline (proportional shaping) ----
function buildTyping() {
  const s1 = shape('line1');
  const s2 = shape('line2');
  const step = TYPE / TOTAL_CHARS;
  const x1px = (k) => s1.charX[k] * TYPED_SIZE + k * TYPED_TRACK;
  const x2px = (k) => s2.charX[k] * TYPED_SIZE + k * TYPED_TRACK;
  const end1 = x1px(LINE1.length) + 3;
  const end2 = x2px(LINE2.length) + 3;
  const top1 = TYPED_BASE1 - ASC.typed * TYPED_SIZE;
  const top2 = TYPED_BASE2 - ASC.typed * TYPED_SIZE;
  const events = [];
  const pad = 4;
  events.push({ t: 0, w1: 0, w2: 0, cx: TYPED_X('line1'), cy: top1 });
  events.push({ t: PRE, w1: 0, w2: 0, cx: TYPED_X('line1'), cy: top1 });
  for (let k = 1; k <= LINE1.length; k++) {
    const w = k === LINE1.length ? end1 : x1px(k) + pad;
    events.push({ t: PRE + k * step, w1: w, w2: 0, cx: TYPED_X('line1') + x1px(k) + CURSOR_GAP, cy: top1 });
  }
  for (let j = 1; j <= LINE2.length; j++) {
    const w = j === LINE2.length ? end2 : x2px(j) + pad;
    events.push({
      t: PRE + (LINE1.length + j) * step,
      w1: end1,
      w2: w,
      cx: TYPED_X('line2') + x2px(j) + CURSOR_GAP,
      cy: top2
    });
  }
  events.push({ t: TEND + 400, w1: end1, w2: end2, cx: TYPED_X('line2') + x2px(LINE2.length) + CURSOR_GAP, cy: top2 });
  const keyTimes = events.map((e) => (e.t / CYCLE).toFixed(5)).join(';');
  const v1 = events.map((e) => fnum(e.w1, 2)).join(';');
  const v2 = events.map((e) => fnum(e.w2, 2)).join(';');
  const cv = events.map((e) => `${fnum(e.cx, 2)} ${fnum(e.cy, 2)}`).join(';');
  const anim = (attr, values) => `<animate attributeName="${attr}" calcMode="discrete" dur="${CYCLE}ms" repeatCount="indefinite" keyTimes="${keyTimes}" values="${values}"/>`;
  return { keyTimes, v1, v2, cv, anim, top1, top2, end1, end2, endCursorX: TYPED_X('line2') + x2px(LINE2.length) + CURSOR_GAP };
}
const TYPING = buildTyping();

// ---- shared SVG fragments ----
const BG_DEFS = (T) => `<linearGradient id="q-bg" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="${T.bg}"/><stop offset="0.55" stop-color="${T.bg}"/><stop offset="1" stop-color="${T.bg2}"/></linearGradient>
<linearGradient id="q-tint" x1="0" y1="0" x2="0.65" y2="1"><stop offset="0" stop-color="${T.glassFill}"/><stop offset="0.55" stop-color="${T.glassFill2}"/><stop offset="1" stop-color="${T.glassGlow}"/></linearGradient>
<linearGradient id="q-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.edgeTop}"/><stop offset="0.5" stop-color="${T.innerEdge}"/><stop offset="1" stop-color="${T.edgeBottom}"/></linearGradient>
<linearGradient id="q-sheen-diag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.frostWhite}" stop-opacity=".10"/><stop offset="0.35" stop-color="${T.frostWhite}" stop-opacity="0"/></linearGradient>
<radialGradient id="q-frost-corner" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.frostWhite}" stop-opacity=".26"/><stop offset="0.55" stop-color="${T.frostIce}" stop-opacity=".10"/><stop offset="1" stop-color="${T.frostIce}" stop-opacity="0"/></radialGradient>
<linearGradient id="q-frost-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.frostWhite}" stop-opacity=".16"/><stop offset="1" stop-color="${T.frostWhite}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-frost-bottom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.frostIce}" stop-opacity="0"/><stop offset="1" stop-color="${T.frostIce}" stop-opacity=".16"/></linearGradient>
<pattern id="q-noise" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r=".7" fill="${T.noise}"/><circle cx="15" cy="16" r=".5" fill="${T.noise}"/></pattern>`;

function bgContent(T, stripOnly = false) {
  const strips = `<rect x="0" y="0" width="${W}" height="${H}" fill="${T.bg}"/>
<rect x="0" y="0" width="${W}" height="${H}" fill="url(#q-bg)"/>
<rect x="0" y="0" width="${W}" height="${H}" fill="url(#q-sheen-diag)"/>
<rect x="0" y="0" width="${W}" height="${H}" fill="url(#q-tint)" opacity=".65"/>
<rect x="0" y="0" width="${W}" height="${H}" fill="url(#q-noise)" opacity="${T.noiseOp}"/>`;
  if (stripOnly) {
    return `${strips}
<rect x="0" y="${H - 110}" width="${W}" height="110" fill="url(#q-frost-bottom)"/>
<circle cx="0" cy="${H}" r="170" fill="url(#q-frost-corner)"/>
<circle cx="${W}" cy="${H}" r="180" fill="url(#q-frost-corner)"/>
${iceDust(T.dust, 0.28, SPLIT - 4)}`;
  }
  return `${strips}
<g class="q-anim q-aurora"><ellipse cx="520" cy="170" rx="340" ry="170" fill="url(#q-aurora-g)"/></g>
<ellipse cx="740" cy="330" rx="220" ry="140" fill="url(#q-aurora2-g)"/>
<rect x="0" y="0" width="${W}" height="96" fill="url(#q-frost-top)"/>
<rect x="0" y="${H - 110}" width="${W}" height="110" fill="url(#q-frost-bottom)"/>
<circle cx="0" cy="0" r="180" fill="url(#q-frost-corner)"/>
<circle cx="${W}" cy="0" r="170" fill="url(#q-frost-corner)"/>
<circle cx="0" cy="${H}" r="170" fill="url(#q-frost-corner)"/>
<circle cx="${W}" cy="${H}" r="180" fill="url(#q-frost-corner)"/>
${iceDust(T.dust, 0.28)}`;
}

function controlsMarkup(T, withLinks = true) {
  const link = (href, inner, label) =>
    withLinks ? `<a href="${esc(href)}" target="_blank" rel="noopener" aria-label="${label}">${inner}</a>` : inner;
  const btns = `${link(HREF.projects, `<g transform="translate(${X} ${BTN_Y})"><g class="q-anim q-pop" style="--d:250ms">${buttonSvg('btnProjects', BTN1_W, T, true)}</g></g>`, 'View projects')}${link(HREF.contact, `<g transform="translate(${BTN2_X} ${BTN_Y})"><g class="q-anim q-pop" style="--d:290ms">${buttonSvg('btnContact', BTN2_W, T, false)}</g></g>`, 'Contact Qbert')}`;
  const chips = CHIPS.map((c, i) => {
    const g = `<g transform="translate(${c.x} ${CHIP_Y})"><g class="q-anim q-pop" style="--d:${330 + i * 30}ms">${chipSvg(c.key, c.w, T, c.name)}</g></g>`;
    return link(HREF.chip(c.lang), g, c.label);
  }).join('');
  return btns + chips;
}

function buildFigure(theme, mode) {
  const T = theme;
  const AV = { x: 600, y: 190 };
  const bigScale = 240 / 24;
  const bigT = `translate(${fnum(-bigScale * 12, 2)} ${fnum(-bigScale * 12, 2)}) scale(${(bigScale).toFixed(4)})`;
  const secondScale = 68 / 24;
  const secondT = `translate(${fnum(-secondScale * 12, 2)} ${fnum(-secondScale * 12, 2)}) scale(${secondScale.toFixed(4)})`;
  const vbH = mode === 'full' ? H : SPLIT;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${vbH}" viewBox="0 0 ${W} ${vbH}" role="img" aria-labelledby="q-title q-desc">
<title id="q-title">Qbert — Full-stack developer. Any whim — for the right price.</title>
<desc id="q-desc">Frozen-glass portfolio banner: Qbert in bold sans-serif on a liquid-glass nameplate, FULL-STACK DEVELOPER and the typed line Any whim — for the right price. in Golos Text, NixOS and CachyOS line, glass language buttons C#, Rust, C++, Python and Java, round GitHub avatar with rotating NixOS snowflakes, spinning programming-language badges and frost ornaments.</desc>
<defs>
<clipPath id="q-card"><rect x="0" y="0" width="${W}" height="${vbH}" rx="${RX}"/></clipPath>
<clipPath id="q-avatar-clip"><circle cx="0" cy="0" r="92"/></clipPath>
<clipPath id="q-plate-clip"><rect x="0" y="0" width="${NAME_PLATE_W}" height="${NAME_PLATE_H}" rx="32"/></clipPath>
<clipPath id="q-spec-clip"><rect x="0" y="0" width="${W}" height="2"/></clipPath>
${BG_DEFS(T)}
<linearGradient id="q-plate" x1="0" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="${T.sheenSoft}"/><stop offset="0.45" stop-color="${T.glassFill}"/><stop offset="1" stop-color="${T.glassFill2}"/></linearGradient>
<linearGradient id="q-plate-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.glassStrokeTop}"/><stop offset="1" stop-color="${T.glassStrokeBottom}"/></linearGradient>
<linearGradient id="q-sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.sheen}" stop-opacity="0"/><stop offset="0.5" stop-color="${T.sheen}"/><stop offset="1" stop-color="${T.sheen}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-avatar-ring" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="${T.avatarRingA}"/><stop offset="1" stop-color="${T.avatarRingB}"/></linearGradient>
<linearGradient id="q-avatar-frame" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="${T.avatarFrame}"/><stop offset="0.6" stop-color="${T.glassFill2}"/><stop offset="1" stop-color="${T.glassDeep}"/></linearGradient>
<linearGradient id="q-avatar-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.snow}" stop-opacity=".26"/><stop offset="0.42" stop-color="${C.snow}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-bigflake" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.bigFlakeA}"/><stop offset="1" stop-color="${T.bigFlakeB}"/></linearGradient>
<radialGradient id="q-halo-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.halo}"/><stop offset="0.55" stop-color="${T.haloMid}"/><stop offset="1" stop-color="${T.halo}" stop-opacity="0"/></radialGradient>
<radialGradient id="q-aurora-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.aurora}"/><stop offset="1" stop-color="${T.aurora}" stop-opacity="0"/></radialGradient>
<radialGradient id="q-aurora2-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.aurora2}"/><stop offset="1" stop-color="${T.aurora2}" stop-opacity="0"/></radialGradient>
<linearGradient id="q-spec-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.specG}" stop-opacity="0"/><stop offset="0.5" stop-color="${T.specG}" stop-opacity=".85"/><stop offset="1" stop-color="${T.specG}" stop-opacity="0"/></linearGradient>
<radialGradient id="q-avatar-shadow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.avatarShadow}"/><stop offset="1" stop-color="${T.avatarShadow}" stop-opacity="0"/></radialGradient>
${miniFlake()}
${GLYPH_LIST.map((g) => `<path id="${g.id}" d="${g.d}"/>`).join('\n')}
<g id="q-txt1">${textNode('line1', { x: TYPED_X('line1'), y: TYPED_BASE1, size: TYPED_SIZE, tracking: TYPED_TRACK, fill: T.text })}</g>
<g id="q-txt2">${textNode('line2', { x: TYPED_X('line2'), y: TYPED_BASE2, size: TYPED_SIZE, tracking: TYPED_TRACK, fill: T.text })}</g>
<style><![CDATA[${css()}]]></style>
</defs>

<g clip-path="url(#q-card)">
${bgContent(T)}
<g class="q-anim q-twinkle" style="--td:5s;--dl:0s"><path d="M470 56l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="${T.twinkle}"/></g>
<g class="q-anim q-twinkle" style="--td:6s;--dl:-2s"><path d="M808 240l1.8 5 5 1.8-5 1.8-1.8 5-1.8-5-5-1.8 5-1.8z" fill="${T.twinkle}"/></g>
<g class="q-anim q-twinkle" style="--td:5.5s;--dl:-3.5s"><path d="M476 300l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5z" fill="${T.twinkle}"/></g>
<g opacity=".7"><path d="M758 130l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5z" fill="${T.twinkle}"/></g>
${snowNodes(T)}
${frostOrnaments(T)}

<!-- liquid-glass nameplate -->
<g transform="translate(${NAME_PLATE_X} ${NAME_PLATE_Y})">
<g class="q-anim q-enter" style="--d:40ms">
<rect x="0" y="4" width="${NAME_PLATE_W}" height="${NAME_PLATE_H}" rx="32" fill="${T.avatarShadow}" opacity=".35"/>
<rect class="q-glass" x="0" y="0" width="${NAME_PLATE_W}" height="${NAME_PLATE_H}" rx="32" fill="url(#q-plate)"/>
<rect x="0.75" y="0.75" width="${NAME_PLATE_W - 1.5}" height="${NAME_PLATE_H - 1.5}" rx="31.25" fill="none" stroke="url(#q-plate-edge)" stroke-width="1.5"/>
<rect x="3" y="3" width="${NAME_PLATE_W - 6}" height="${NAME_PLATE_H - 6}" rx="29" fill="none" stroke="${T.innerEdge}" stroke-width="1"/>
<path d="M34 2 H${NAME_PLATE_W - 34}" stroke="${T.glassStrokeTop}" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>
<path d="M38 6 Q30 6 28 14" fill="none" stroke="${T.sheen}" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>
<ellipse cx="70" cy="20" rx="46" ry="18" fill="${T.sheenSoft}" opacity=".55"/>
<circle cx="${NAME_PLATE_W - 24}" cy="${NAME_PLATE_H - 18}" r="2" fill="${T.accent2}" opacity=".5"/>
${textNode('name', { x: (X - NAME_PLATE_X) - lsb('name', NAME_SIZE), y: NAME_BASE - NAME_PLATE_Y, size: NAME_SIZE, fill: T.name })}
</g>
<g clip-path="url(#q-plate-clip)"><g class="q-anim q-plate-sweep"><rect x="0" y="0" width="88" height="${NAME_PLATE_H}" fill="url(#q-sweep)" transform="skewX(-20)"/></g></g>
</g>

<!-- role in the same bold sans-serif -->
<g class="q-anim q-enter" style="--d:100ms">
${textNode('role', { x: X - lsb('role', ROLE_SIZE), y: ROLE_BASE, size: ROLE_SIZE, tracking: ROLE_TRACK, fill: T.role })}
</g>

<!-- typed tagline -->
<g class="q-anim q-enter" style="--d:160ms">
<g class="q-typed-fade">
<g class="q-type-anim">
<defs>
<clipPath id="q-clip1"><rect x="${fnum(TYPED_X('line1'), 2)}" y="${fnum(TYPING.top1 - 2, 2)}" width="0" height="${CURSOR_H + 6}">${TYPING.anim('width', TYPING.v1)}</rect></clipPath>
<clipPath id="q-clip2"><rect x="${fnum(TYPED_X('line2'), 2)}" y="${fnum(TYPING.top2 - 2, 2)}" width="0" height="${CURSOR_H + 6}">${TYPING.anim('width', TYPING.v2)}</rect></clipPath>
</defs>
<g clip-path="url(#q-clip1)"><use href="#q-txt1"/></g>
<g clip-path="url(#q-clip2)"><use href="#q-txt2"/></g>
<g><animateTransform attributeName="transform" type="translate" calcMode="discrete" dur="${CYCLE}ms" repeatCount="indefinite" keyTimes="${TYPING.keyTimes}" values="${TYPING.cv}"/>
<g class="q-anim q-blink"><rect x="0" y="0" width="${CURSOR_W}" height="${CURSOR_H}" rx="1" fill="${T.role}"/></g></g>
</g>
<g class="q-type-static">
<use href="#q-txt1"/>
<use href="#q-txt2"/>
<rect x="${fnum(TYPING.endCursorX, 2)}" y="${fnum(TYPING.top2, 2)}" width="${CURSOR_W}" height="${CURSOR_H}" rx="1" fill="${T.role}"/>
</g>
</g>
</g>

<g class="q-anim q-enter" style="--d:200ms">
${textNode('nixos', { x: X - lsb('nixos', NIX_SIZE), y: NIX_BASE, size: NIX_SIZE, tracking: NIX_TRACK, fill: T.accent })}
</g>

<!-- right illustration: round avatar, rotating NixOS snowflakes, spinning language badges -->
<g transform="translate(${AV.x} ${AV.y})">
<circle class="q-anim q-halo" r="148" fill="url(#q-halo-g)"/>
<g class="q-anim q-spinin" style="--d:320ms"><g class="q-anim q-bigflake-spin"><path d="${NIXOS_PATH}" transform="${bigT}" fill="url(#q-bigflake)" opacity=".78"/></g></g>
<ellipse cx="0" cy="112" rx="76" ry="13" fill="url(#q-avatar-shadow)" opacity=".8"/>
<g class="q-anim q-pop" style="--d:280ms"><g class="q-anim q-float">
<circle class="q-glass" r="100" fill="url(#q-avatar-frame)"/>
<circle r="100" fill="none" stroke="url(#q-avatar-ring)" stroke-width="1.6"/>
<circle r="95" fill="none" stroke="${T.innerEdge}" stroke-width="1"/>
<g clip-path="url(#q-avatar-clip)">
<image href="${AVATAR}" x="-92" y="-92" width="184" height="184" preserveAspectRatio="xMidYMid slice"/>
<rect x="-92" y="-92" width="184" height="184" fill="url(#q-avatar-sheen)" opacity=".3"/>
<circle cx="0" cy="0" r="91.2" fill="none" stroke="${T.avatarInner}" stroke-width="1.6"/>
</g>
<path d="M-72 -67 A99 99 0 0 1 31 -94" fill="none" stroke="${T.avatarRingA}" stroke-width="2" stroke-linecap="round" opacity=".8"/>
<path d="M75 64 A99 99 0 0 0 88 45" fill="none" stroke="${T.accent2}" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>
<circle cx="-68" cy="-72" r="2.2" fill="${T.frostWhite}" opacity=".9"/>
<circle cx="-58" cy="-79" r="1.2" fill="${T.frostWhite}" opacity=".65"/>
</g></g>
</g>
<g transform="translate(792 292)">
<g class="q-anim q-spinin" style="--d:380ms"><g class="q-anim q-bigflake-rev"><path d="${NIXOS_PATH}" transform="${secondT}" fill="url(#q-bigflake)" opacity=".74"/></g></g>
</g>
${languageLogos(T)}

<!-- top-edge specular sweep -->
<g class="q-anim q-spec-op" clip-path="url(#q-spec-clip)"><g class="q-anim q-spec"><rect x="0" y="0" width="160" height="2" fill="url(#q-spec-g)"/></g></g>
${mode === 'full' ? controlsMarkup(T, true) : ''}
</g>
<rect x="0.75" y="0.75" width="${W - 1.5}" height="${vbH - 1.5}" rx="${RX - 0.75}" fill="none" stroke="url(#q-edge)" stroke-width="1.5"/>
</svg>
`;
}

// ---- standalone README pills & card ----
function buildPill(theme, kind) {
  const T = theme;
  let inner, w, key, label;
  if (kind.name === 'projects' || kind.name === 'contact') {
    const primary = kind.name === 'projects';
    w = primary ? BTN1_W : BTN2_W;
    key = primary ? 'btnProjects' : 'btnContact';
    label = primary ? 'View projects' : 'Contact Qbert';
    inner = buttonSvg(key, w, T, primary);
  } else {
    const c = CHIPS.find((v) => v.name === kind.name);
    w = c.w;
    key = c.key;
    label = c.label;
    inner = `<g transform="translate(0 ${(PILL_H - CHIP_H) / 2})">${chipSvg(c.key, c.w, T, c.name)}</g>`;
  }
  const defs = (inner.match(/<defs>([\s\S]*?)<\/defs>/) || ['', ''])[1];
  const body = inner.replace(/^<defs>[\s\S]*?<\/defs>\n?/, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${PILL_H}" viewBox="0 0 ${w} ${PILL_H}" role="img" aria-label="${esc(label)}">
<defs>
${defs}
${glyphDefsFor([key])}
</defs>
${body}
</svg>
`;
}

function readmeImg(theme, name, w, h, alt) {
  return `<picture><source media="(prefers-color-scheme: ${theme})" srcset="assets/${name}-${theme}.svg"><img src="assets/${name}-dark.svg" width="${w}" height="${h}" alt="${alt}"></picture>`;
}
function buildReadmeBlock() {
  const card = `<a href="${esc(HREF.projects)}">${readmeImg('light', 'hero-card', W, SPLIT, 'Qbert — Full-stack developer. Any whim — for the right price.')}</a>`;
  const pills = [
    `<a href="${esc(HREF.projects)}">${readmeImg('light', 'pill-projects', BTN1_W, PILL_H, 'View projects')}</a>`,
    `<a href="${esc(HREF.contact)}">${readmeImg('light', 'pill-contact', BTN2_W, PILL_H, 'Contact Qbert')}</a>`,
    ...CHIPS.map((c) => `<a href="${esc(HREF.chip(c.lang))}">${readmeImg('light', `pill-${c.name}`, c.w, PILL_H, c.label)}</a>`)
  ];
  const row = pills.join('&nbsp;&nbsp;');
  return `<div align="center">\n${card}\n</div>\n<p align="center">\n  ${row}\n</p>`;
}

// ---- write everything ----
for (const key of ['dark', 'light']) {
  const theme = THEMES[key];
  const full = buildFigure(theme, 'full');
  writeFileSync(`${ROOT}assets/hero-${key}.svg`, compact(full));
  const card = buildFigure(theme, 'card');
  writeFileSync(`${ROOT}assets/hero-card-${key}.svg`, compact(card));
  for (const kind of [{ name: 'projects' }, { name: 'contact' }, ...CHIPS]) {
    writeFileSync(`${ROOT}assets/pill-${kind.name}-${key}.svg`, compact(buildPill(theme, kind)));
  }
  console.log(`hero-${key}.svg`, Buffer.byteLength(compact(full)), '| hero-card', Buffer.byteLength(compact(card)));
}
const block = buildReadmeBlock();
console.log('readme block chars', block.length);
writeFileSync(`${ROOT}data/readme-banner.html`, block + '\n');
