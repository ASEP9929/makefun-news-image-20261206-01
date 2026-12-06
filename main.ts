// news-image-20261206 — sums up Sunday 6 December 2026's world news in one
// newspaper-front-page image. Pure Node 22 stdlib, zero dependencies, no network.
// Deterministic: fixed layout, fixed palette, zlib level 9. Writes entry.png.
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { join } from "node:path";

const W = 1024;
const H = 1024;

// ---------- palette ----------
const PAPER = [246, 241, 227];
const INK = [26, 26, 26];
const NAVY = [22, 35, 63];
const RED = [176, 32, 32];
const GOLD = [201, 162, 39];
const WHITE = [255, 255, 255];
const BLUE = [43, 94, 167];
const SKY = [174, 205, 235];
const GREY = [120, 120, 118];
const DARK = [48, 48, 48];
const ORANGE = [232, 110, 20];
const YELLOW = [245, 196, 40];
const BROWN = [122, 84, 52];
const GREEN = [46, 110, 64];
const LIGHTGREY = [226, 222, 210];

// ---------- framebuffer ----------
const px = new Uint8Array(W * H * 3);
function setPix(x: number, y: number, c: number[]) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function fillRect(x: number, y: number, w: number, h: number, c: number[]) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) setPix(i, j, c);
}
function border(x: number, y: number, w: number, h: number, c: number[], t = 3) {
  fillRect(x, y, w, t, c);
  fillRect(x, y + h - t, w, t, c);
  fillRect(x, y, t, h, c);
  fillRect(x + w - t, y, t, h, c);
}
function hline(x0: number, x1: number, y: number, c: number[]) {
  for (let x = x0; x <= x1; x++) setPix(x, y, c);
}
function line(x0: number, y0: number, x1: number, y1: number, c: number[]) {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, x = x0, y = y0;
  for (;;) {
    setPix(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
}
function fillCircle(cx: number, cy: number, r: number, c: number[]) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    if (x * x + y * y <= r * r) setPix(cx + x, cy + y, c);
  }
}
function fillTriangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: number[]) {
  const minX = Math.min(x0, x1, x2), maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2), maxY = Math.max(y0, y1, y2);
  const d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    const a = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / d;
    const b = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / d;
    const cc = 1 - a - b;
    if (a >= 0 && b >= 0 && cc >= 0) setPix(x, y, c);
  }
}

// ---------- 5x7 bitmap font (capitals, digits, punctuation) ----------
const FONT: Record<string, number[]> = {
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  D: [0x1e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1e],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  J: [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  N: [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11],
  X: [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  Y: [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  "0": [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  "1": [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "2": [0x0e, 0x11, 0x01, 0x06, 0x08, 0x10, 0x1f],
  "3": [0x1f, 0x02, 0x04, 0x02, 0x01, 0x11, 0x0e],
  "4": [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  "5": [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  "6": [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  "7": [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  "8": [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  "9": [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  " ": [0, 0, 0, 0, 0, 0, 0],
  ".": [0, 0, 0, 0, 0, 0x0c, 0x0c],
  ",": [0, 0, 0, 0, 0x0c, 0x04, 0x08],
  ":": [0, 0x0c, 0x0c, 0, 0x0c, 0x0c, 0],
  "'": [0x04, 0x04, 0x08, 0, 0, 0, 0],
  "-": [0, 0, 0, 0x1f, 0, 0, 0],
  "!": [0x04, 0x04, 0x04, 0x04, 0x04, 0, 0x04],
  "?": [0x0e, 0x11, 0x01, 0x02, 0x04, 0, 0x04],
  "/": [0x01, 0x01, 0x02, 0x04, 0x08, 0x10, 0x10],
  "(": [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ")": [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  "&": [0x0c, 0x12, 0x14, 0x08, 0x15, 0x12, 0x0d],
  "%": [0x19, 0x19, 0x02, 0x04, 0x08, 0x13, 0x13],
  "+": [0, 0x04, 0x04, 0x1f, 0x04, 0x04, 0],
  "=": [0, 0, 0x1f, 0, 0x1f, 0, 0],
  $: [0x04, 0x0f, 0x14, 0x0e, 0x05, 0x1e, 0x04],
  '"': [0x0a, 0x0a, 0x0a, 0, 0, 0, 0],
};
const CHAR_W = 6; // 5px glyph + 1px gap, times scale
function textWidth(s: string, scale: number): number {
  return s.length * CHAR_W * scale - scale;
}
function drawText(x: number, y: number, s: string, scale: number, c: number[]) {
  let cx = x;
  for (const ch of s.toUpperCase()) {
    const g = FONT[ch] ?? FONT["?"];
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 5; col++) {
        if (g[r] & (1 << (4 - col))) fillRect(cx + col * scale, y + r * scale, scale, scale, c);
      }
    }
    cx += CHAR_W * scale;
  }
}
function drawTextCentered(cx: number, y: number, s: string, scale: number, c: number[]) {
  drawText(cx - Math.floor(textWidth(s, scale) / 2), y, s, scale, c);
}
function wrapText(s: string, maxW: number, scale: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (textWidth(t, scale) <= maxW) cur = t;
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function drawPara(x: number, y: number, s: string, maxW: number, scale: number, c: number[], lh: number): number {
  const lines = wrapText(s, maxW, scale);
  lines.forEach((ln, i) => drawText(x, y + i * lh, ln, scale, c));
  return y + lines.length * lh;
}

// ---------- PNG encoder ----------
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------- scene ----------
fillRect(0, 0, W, H, PAPER);

// Masthead
fillRect(0, 0, W, 116, NAVY);
drawTextCentered(512, 22, "THE WORLD TODAY", 6, WHITE);
fillRect(0, 116, W, 6, RED);
// Date strip
drawTextCentered(512, 134, "SUNDAY 6 DECEMBER 2026", 4, RED);
drawTextCentered(512, 166, "SIX STORIES FROM AROUND THE GLOBE", 2, INK);

// ---- Lead story: Fort Hood execution ----
const LX = 24, LY = 188, LW = 976, LH = 298;
fillRect(LX, LY, LW, LH, WHITE);
border(LX, LY, LW, LH, INK, 3);
// Flag + base gate drawing, left column
const DX = LX + 16, DY = LY + 44, DW = 350, DH = 226;
fillRect(DX, DY, DW, DH, SKY);
// ground
fillRect(DX, DY + DH - 34, DW, 34, GREEN);
// flag pole
fillRect(DX + 40, DY + 8, 6, DH - 40, DARK);
// US flag
const FX = DX + 46, FY = DY + 10, FW = 210, FH = 108;
for (let s = 0; s < 13; s++) {
  fillRect(FX, FY + Math.floor((s * FH) / 13), FW, Math.ceil(FH / 13), s % 2 === 0 ? RED : WHITE);
}
fillRect(FX, FY, 84, 58, NAVY);
for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
  fillRect(FX + 6 + c * 16, FY + 6 + r * 13, 5, 5, WHITE);
}
// base gate
fillRect(DX + 60, DY + DH - 78, 230, 44, LIGHTGREY);
fillRect(DX + 60, DY + DH - 88, 230, 10, DARK);
drawText(DX + 78, DY + DH - 66, "FORT HOOD", 2, INK);
fillRect(DX + 150, DY + DH - 34, 50, 34, DARK);
// kicker + headline + body, right column
const TX = LX + 392, TW = LW - 392 - 20;
drawText(TX, LY + 14, "LEAD STORY - UNITED STATES", 2, RED);
drawPara(TX, LY + 44, "FORT HOOD SHOOTER EXECUTED BY FIRING SQUAD", TW, 4, INK, 34);
drawPara(TX, LY + 158,
  "FORMER US ARMY MAJ. NIDAL HASAN, WHO KILLED 13 PEOPLE IN 2009, WAS EXECUTED ON SATURDAY AT FORT HOOD, TEXAS.",
  TW, 2, INK, 17);
drawPara(TX, LY + 232,
  "THE FIRST US MILITARY FIRING-SQUAD EXECUTION IN DECADES.",
  TW, 2, DARK, 17);

// ---- Mid row: China + Pakistan ----
function midPanel(x: number, kicker: string, headline: string, body: string, draw: (x: number, y: number, w: number, h: number) => void) {
  const y = 498, w = 476, h = 228;
  fillRect(x, y, w, h, WHITE);
  border(x, y, w, h, INK, 3);
  drawText(x + 14, y + 12, kicker, 2, RED);
  draw(x + 14, y + 36, w - 28, 84);
  drawPara(x + 14, y + 130, headline, w - 28, 3, INK, 24);
  drawPara(x + 14, y + 130 + wrapText(headline, w - 28, 3).length * 24 + 6, body, w - 28, 2, INK, 16);
}
// China tunnel fire
midPanel(24, "CHINA - DISASTER", "TUNNEL FIRE KILLS 26 IN CHINA",
  "A LORRY CAUGHT FIRE IN THE JIKENG TUNNEL IN FUJIAN ON FRIDAY NIGHT.",
  (x, y, w, h) => {
    fillRect(x, y, w, h, DARK);
    // tunnel mouth: arched opening
    fillRect(x + w / 2 - 90, y + 14, 180, h - 14, [16, 16, 16]);
    fillTriangle(x + w / 2 - 90, y + 14, x + w / 2 + 90, y + 14, x + w / 2, y + 34, [70, 70, 70]);
    fillRect(x + w / 2 - 90, y + 8, 180, 8, GREY);
    // flames
    fillTriangle(x + w / 2 - 55, y + h - 8, x + w / 2 - 15, y + h - 8, x + w / 2 - 35, y + 22, ORANGE);
    fillTriangle(x + w / 2 - 10, y + h - 8, x + w / 2 + 35, y + h - 8, x + w / 2 + 12, y + 30, YELLOW);
    fillTriangle(x + w / 2 + 30, y + h - 8, x + w / 2 + 70, y + h - 8, x + w / 2 + 50, y + 44, RED);
    // truck
    fillRect(x + 18, y + h - 30, 70, 22, BLUE);
    fillRect(x + 88, y + h - 26, 26, 18, SKY);
    fillCircle(x + 34, y + h - 6, 6, INK);
    fillCircle(x + 72, y + h - 6, 6, INK);
  });
// Pakistan mine attack
midPanel(524, "PAKISTAN - ATTACK", "MINE ATTACK KILLS 8 IN PAKISTAN",
  "MILITANTS STORMED THE REKO DIQ MINE. EIGHT DEAD, FOREIGNERS AMONG THEM.",
  (x, y, w, h) => {
    fillRect(x, y, w, h, SKY);
    fillTriangle(x + 10, y + h, x + 130, y + h, x + 70, y + 8, BROWN);
    fillTriangle(x + 110, y + h, x + 260, y + h, x + 185, y + 2, GREY);
    fillTriangle(x + 300, y + h, x + 420, y + h, x + 360, y + 14, BROWN);
    fillTriangle(x + 170, y + 16, x + 200, y + 16, x + 185, y + 2, WHITE);
    // mine entrance
    fillRect(x + w / 2 - 34, y + h - 34, 68, 34, DARK);
    fillTriangle(x + w / 2 - 34, y + h - 34, x + w / 2 + 34, y + h - 34, x + w / 2, y + h - 52, DARK);
    fillRect(x + w / 2 - 34, y + h - 34, 68, 4, RED);
  });

// ---- Bottom row: Hormuz, Ukraine, Waltz ----
function botPanel(x: number, kicker: string, headline: string, body: string, draw: (x: number, y: number, w: number, h: number) => void) {
  const y = 738, w = 320, h = 230;
  fillRect(x, y, w, h, WHITE);
  border(x, y, w, h, INK, 3);
  drawText(x + 12, y + 10, kicker, 2, RED);
  draw(x + 12, y + 32, w - 24, 80);
  drawPara(x + 12, y + 122, headline, w - 24, 3, INK, 24);
  drawPara(x + 12, y + 122 + wrapText(headline, w - 24, 3).length * 24 + 4, body, w - 24, 2, INK, 16);
}
// Hormuz F-16
botPanel(24, "THE GULF - TENSIONS", "US JET DOWN NEAR HORMUZ",
  "A US F-16 WENT DOWN NEAR HORMUZ. PILOT RESCUED.",
  (x, y, w, h) => {
    fillRect(x, y, w, h, SKY);
    fillRect(x, y + h - 26, w, 26, BLUE);
    // parachute
    fillCircle(x + w - 70, y + 22, 18, RED);
    fillRect(x + w - 70, y + 22, 36, 4, RED);
    line(x + w - 88, y + 22, x + w - 60, y + 48, INK);
    line(x + w - 52, y + 22, x + w - 60, y + 48, INK);
    // jet: nose right, swept wings, tail fin
    fillRect(x + 16, y + 40, 88, 8, GREY);
    fillTriangle(x + 104, y + 40, x + 118, y + 44, x + 104, y + 48, GREY);
    fillTriangle(x + 34, y + 40, x + 58, y + 22, x + 66, y + 40, DARK);
    fillTriangle(x + 92, y + 40, x + 108, y + 30, x + 108, y + 50, DARK);
    fillTriangle(x + 20, y + 40, x + 44, y + 56, x + 52, y + 40, DARK);
    fillRect(x + 96, y + 44, 14, 5, YELLOW);
  });
// Ukraine toll
botPanel(352, "UKRAINE - WAR", "600,000 RUSSIAN TROOPS KILLED",
  "THE TOLL WAS GIVEN BY BRITAIN'S SPY CHIEF.",
  (x, y, w, h) => {
    fillRect(x, y, w, h, LIGHTGREY);
    // bar chart
    const base = y + h - 12;
    fillRect(x + 30, base - 18, 44, 18, BLUE);
    fillRect(x + 100, base - 30, 44, 30, BLUE);
    fillRect(x + 170, base - 44, 44, 44, RED);
    hline(x + 20, x + w - 20, base, INK);
    drawText(x + 170, base - 62, "600,000", 2, RED);
  });
// Waltz
botPanel(680, "USA - WHITE HOUSE", "TRUMP NAMES WALTZ PRESS SECRETARY",
  "MIKE WALTZ TAKES THE JOB ON 1 JANUARY.",
  (x, y, w, h) => {
    fillRect(x, y, w, h, SKY);
    // White House
    fillRect(x + 60, y + h - 40, 176, 40, WHITE);
    fillRect(x + 110, y + 18, 76, 18, WHITE);
    fillTriangle(x + 100, y + 18, x + 196, y + 18, x + 148, y + 2, WHITE);
    for (let i = 0; i < 4; i++) fillRect(x + 76 + i * 40, y + h - 40, 12, 40, LIGHTGREY);
    fillRect(x + 60, y + h - 46, 176, 6, DARK);
    drawText(x + 78, y + h - 28, "WHITE HOUSE", 2, INK);
  });

// Footer
fillRect(0, 980, W, 44, NAVY);
drawTextCentered(512, 994, "WORLD NEWS - SUNDAY 6 DECEMBER 2026 - SIX STORIES, ONE DAY", 2, WHITE);

// ---------- write ----------
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const buf = encodePNG();
writeFileSync(join(outDir, "entry.png"), buf);
console.log(`wrote entry.png ${buf.length} bytes`);
