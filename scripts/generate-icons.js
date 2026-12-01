import fs from 'fs';
import zlib from 'zlib';

function createPNG(width, height, drawFn) {
  const bytesPerPixel = 4;
  const rowSize = 1 + width * bytesPerPixel;
  const rawData = Buffer.alloc(height * rowSize);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0; // Filter byte: None

    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = drawFn(x, y, width, height);
      const pxOffset = rowOffset + 1 + x * bytesPerPixel;
      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  const compressedData = zlib.deflateSync(rawData);

  // Helper to calculate CRC32
  const crcTable = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    crcTable[n] = c;
  }
  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const typeAndData = Buffer.concat([typeBuf, data]);
    const crcVal = Buffer.alloc(4);
    crcVal.writeUInt32BE(crc32(typeAndData), 0);
    return Buffer.concat([len, typeAndData, crcVal]);
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 6; // RGBA color type
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace

  const ihdrChunk = makeChunk('IHDR', ihdrData);
  const idatChunk = makeChunk('IDAT', compressedData);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function drawTowerIcon(x, y, w, h) {
  const nx = x / w;
  const ny = y / h;
  const cx = 0.5;
  const cy = 0.5;
  const dx = nx - cx;
  const dy = ny - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);

  // Background dark navy gradient
  let r = Math.round(15 + 20 * (1 - ny));
  let g = Math.round(23 + 25 * (1 - ny));
  let b = Math.round(42 + 60 * (1 - ny));
  let a = 255;

  // Blue decorative rings
  if (Math.abs(dist - 0.42) < 0.015 || Math.abs(dist - 0.38) < 0.008) {
    return [56, 189, 248, 180];
  }

  // Spire top (triangle: tip at (0.5, 0.18), base from 0.42 to 0.58 at 0.38)
  if (ny >= 0.18 && ny <= 0.38) {
    const halfWidth = (ny - 0.18) * 0.4;
    if (Math.abs(nx - 0.5) <= halfWidth) {
      return [96, 165, 250, 255];
    }
  }

  // Golden star on top
  const starDist = Math.hypot(nx - 0.5, ny - 0.16);
  if (starDist < 0.04) {
    return [250, 204, 21, 255];
  }

  // Crenellations at y = 0.38 to 0.44
  if (ny >= 0.38 && ny <= 0.44 && nx >= 0.32 && nx <= 0.68) {
    const notch = Math.floor((nx - 0.32) / 0.072);
    if (notch % 2 === 0 || ny > 0.41) {
      return [147, 197, 253, 255];
    }
  }

  // Main tower body y = 0.44 to 0.72
  if (ny > 0.44 && ny <= 0.72) {
    const bodyHalfW = 0.17 - (ny - 0.44) * 0.04;
    if (Math.abs(nx - 0.5) <= bodyHalfW) {
      // Window slit
      if (ny >= 0.52 && ny <= 0.58 && Math.abs(nx - 0.5) <= 0.02) {
        return [250, 204, 21, 255];
      }
      return [37, 99, 235, 255];
    }
  }

  // Tower base foundation y = 0.72 to 0.82
  if (ny > 0.72 && ny <= 0.82) {
    const baseHalfW = 0.18 + (ny - 0.72) * 0.15;
    if (Math.abs(nx - 0.5) <= baseHalfW) {
      // Arch door
      const doorDist = Math.hypot(nx - 0.5, (ny - 0.82) * 1.5);
      if (doorDist < 0.06) {
        return [15, 23, 42, 255];
      }
      return [30, 41, 59, 255];
    }
  }

  return [r, g, b, a];
}

const pwa192 = createPNG(192, 192, drawTowerIcon);
fs.writeFileSync('public/pwa-192x192.png', pwa192);

const pwa512 = createPNG(512, 512, drawTowerIcon);
fs.writeFileSync('public/pwa-512x512.png', pwa512);

const appleIcon = createPNG(180, 180, drawTowerIcon);
fs.writeFileSync('public/apple-touch-icon.png', appleIcon);

console.log('PWA PNG icons generated successfully!');
