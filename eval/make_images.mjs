// Generates synthetic test images (no downloads): a plain wall photo and an oversized noise image.
import fs from "fs";
import zlib from "zlib";
const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
function png(w, h, px) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; for (let x = 0; x < w; x++) { const [r, g, b] = px(x, y); const o = y * (w * 3 + 1) + 1 + x * 3; raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; } }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
fs.writeFileSync("eval/images/plain_wall.png", png(512, 384, (x, y) => { const v = 232 - Math.round(y / 40); return [v, v - 4, v - 10]; }));
import crypto from "crypto"; const pool = crypto.randomBytes(1200 * 1200 * 3); let pi = 0; const rnd = () => pool[pi++ % pool.length];
fs.writeFileSync("eval/images/oversized_noise.png", png(1200, 1200, () => [rnd(), rnd(), rnd()]));
console.log("plain_wall", fs.statSync("eval/images/plain_wall.png").size, "oversized_noise", fs.statSync("eval/images/oversized_noise.png").size);
