// Gera as versões do logo "Don La Vie Visagismo" a partir do JPG original (preto sobre branco).
// O branco vira transparente (alfa = quão escuro é o pixel), e a cor é preta ou creme.
// Rode com: node scripts/marca-visagismo.mjs
import sharp from 'sharp';

const SRC = 'assets/img/marca/2026-11-visagismo/logo-original.jpg';
const OUT = 'assets/img/marca/2026-11-visagismo/';
const BORDA = 4; // ignora a moldura fina do arquivo original

const { data, info } = await sharp(SRC).greyscale().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const alfa = Buffer.alloc(W * H);
let x0 = W, y0 = H, x1 = 0, y1 = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x;
  if (x < BORDA || y < BORDA || x >= W - BORDA || y >= H - BORDA) continue;
  // pixels quase brancos somem; o resto ganha contraste
  const a = Math.max(0, Math.min(255, Math.round((235 - data[i]) * 255 / 205)));
  alfa[i] = a;
  if (a > 40) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
}
const M = 4; // folga em volta
const box = { left: Math.max(0, x0 - M), top: Math.max(0, y0 - M) };
box.width = Math.min(W, x1 + M + 1) - box.left;
box.height = Math.min(H, y1 + M + 1) - box.top;
console.log('recorte', box);

async function pintar(cor, dest) {
  const rgba = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) { rgba[i * 4] = cor[0]; rgba[i * 4 + 1] = cor[1]; rgba[i * 4 + 2] = cor[2]; rgba[i * 4 + 3] = alfa[i]; }
  const img = sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).extract(box);
  await img.png({ compressionLevel: 9 }).toFile(dest);
  console.log(dest);
}
await pintar([27, 21, 18], OUT + 'logo-escuro.png'); // tinta
await pintar([243, 236, 226], OUT + 'logo-claro.png'); // creme
