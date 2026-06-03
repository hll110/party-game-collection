/**
 * 生成 tabBar 图标（81x81，简约线性风格）
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function crc32(buf) {
  let c = 0xffffffff;
  const table = crc32.table || (crc32.table = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c;
    }
    return t;
  })());
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function createPngFromPixels(getPixel) {
  const width = 81;
  const height = 81;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  let o = 0;
  for (let y = 0; y < height; y++) {
    raw[o++] = 0;
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = getPixel(x, y, width, height);
      raw[o++] = r;
      raw[o++] = g;
      raw[o++] = b;
      raw[o++] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

function inRect(x, y, rx, ry, rw, rh) {
  return x >= rx && x < rx + rw && y >= ry && y < ry + rh;
}

function strokeRect(x, y, w, h, thickness, px, py, pw, ph, color) {
  for (let t = 0; t < thickness; t++) {
    if (inRect(px, py, x + t, y + t, w - 2 * t, thickness)) return color;
    if (inRect(px, py, x + t, y + h - thickness + t, w - 2 * t, thickness)) return color;
    if (inRect(px, py, x + t, y + t, thickness, h - 2 * t)) return color;
    if (inRect(px, py, x + w - thickness + t, y + t, thickness, h - 2 * t)) return color;
  }
  return null;
}

function drawHome(px, py, color) {
  const cx = 40;
  const roof = (x, y) => Math.abs(x - cx) + (y - 18) * 1.2 < 22 && y >= 18 && y <= 38;
  const body = inRect(px, py, 22, 36, 37, 32);
  const door = inRect(px, py, 34, 52, 13, 16);
  if (roof(px, py) || body) return [...color, 255];
  if (door) return [255, 255, 255, 180];
  return [0, 0, 0, 0];
}

function drawGrid(px, py, color) {
  const gap = 6;
  const size = 20;
  const ox = 16;
  const oy = 16;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const x = ox + col * (size + gap);
      const y = oy + row * (size + gap);
      if (inRect(px, py, x, y, size, size)) return [...color, 255];
    }
  }
  return [0, 0, 0, 0];
}

function iconPng(drawFn) {
  return createPngFromPixels((x, y, w, h) => drawFn(x, y, w, h) || [0, 0, 0, 0]);
}

const outDir = path.join(__dirname, '../miniprogram/images');
const gray = [148, 163, 184];
const primary = [79, 70, 229];

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const icons = [
  ['home.png', (x, y) => drawHome(x, y, gray)],
  ['home-active.png', (x, y) => drawHome(x, y, primary)],
  ['category.png', (x, y) => drawGrid(x, y, gray)],
  ['category-active.png', (x, y) => drawGrid(x, y, primary)]
];

icons.forEach(([name, fn]) => {
  fs.writeFileSync(path.join(outDir, name), iconPng(fn));
  console.log('created', name);
});

// 分享图：渐变背景
const share = createPngFromPixels((x, y, w, h) => {
  const t = (x + y) / (w + h);
  const r = Math.round(79 + t * 60);
  const g = Math.round(70 + t * 40);
  const b = Math.round(229 - t * 80);
  return [r, g, b, 255];
});
// 500x500 share
function createLargePng(size, getPixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  let o = 0;
  for (let y = 0; y < size; y++) {
    raw[o++] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = getPixel(x, y, size, size);
      raw[o++] = r;
      raw[o++] = g;
      raw[o++] = b;
      raw[o++] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

fs.writeFileSync(
  path.join(outDir, 'share-bg.png'),
  createLargePng(500, (x, y, w, h) => {
    const t = (x / w + y / h) / 2;
    return [Math.round(79 + t * 80), Math.round(70 + t * 50), Math.round(200 - t * 40), 255];
  })
);
console.log('created share-bg.png');
