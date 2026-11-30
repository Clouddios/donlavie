// Gera as imagens leves (webp) em public/img a partir dos originais em assets/img.
// Rode `npm run images` sempre que trocar ou adicionar uma foto.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const IG = 'assets/img/instagram/';
const out = 'public/img/';
await mkdir(out, { recursive: true });

// [origem, destino, largura, recorte opcional {left, top, width, height} em fração da imagem]
const lista = [
  [IG + 'DdwTnFsFulV_1.jpg', 'hero', 1200],
  [IG + 'DdcRYRuTcuy.jpg', 'hero-antes-depois', 700],
  [IG + 'DQhoZOfCRU8.jpg', 'don-alexandre', 1000, { left: 0, top: 0.02, width: 1, height: 0.66 }],
  ['assets/img/frente-salao.jpg', 'salao-frente', 1400],
  ['assets/img/interior-salao.jpg', 'salao-interior', 850],
  [IG + 'DeCVQWLFqdn_1.jpg', 'metodo-1', 800],
  [IG + 'DeCVQWLFqdn_2.jpg', 'metodo-2', 800],
  [IG + 'DdwTnFsFulV_2.jpg', 'metodo-3', 800],
  [IG + 'DQm8UKciQqr.jpg', 'metodo-4', 800, { left: 0, top: 0.05, width: 1, height: 0.62 }],
  ...['DfDoTmlTNny', 'DdAhobRzks5', 'Dd75c-VzRwi', 'DdPrUcbz4mq', 'DdPpS-7T_Em', 'DdunCYzTDdY', 'DdPp0lsTsMi', 'DdPrKAmz5eJ']
    .map((id, i) => [IG + id + '.jpg', `trabalho-${i + 1}`, 1100]),
];

for (const [src, nome, largura, corte] of lista) {
  let img = sharp(src).rotate();
  if (corte) {
    const { width, height } = await sharp(src).metadata();
    img = img.extract({
      left: Math.round(corte.left * width), top: Math.round(corte.top * height),
      width: Math.round(corte.width * width), height: Math.round(corte.height * height),
    });
  }
  const info = await img.resize({ width: largura, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`${out}${nome}.webp`);
  console.log(`${nome}.webp  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}


// ---------- Marca ----------
// Logo atual: "Don La Vie Visagismo" (novembro/2026). As versões transparentes, preta e creme,
// saem de scripts/marca-visagismo.mjs a partir do JPG original. O logo anterior (coroa dourada)
// continua guardado em assets/img/marca/, sem uso no site.
const M = 'assets/img/marca/2026-11-visagismo/';
await sharp(M + 'logo-escuro.png').png({ compressionLevel: 9 }).toFile(out + 'logo-escuro.png');
await sharp(M + 'logo-claro.png').png({ compressionLevel: 9 }).toFile(out + 'logo-claro.png');
// O símbolo: os três "D" sobrepostos, recortados do lado direito do logo.
const { width: lw, height: lh } = await sharp(M + 'logo-claro.png').metadata();
const simbolo = { left: Math.round(lw * 0.565), top: 0, width: lw - Math.round(lw * 0.565), height: lh };
await sharp(M + 'logo-claro.png').extract(simbolo).png({ compressionLevel: 9 }).toFile(out + 'simbolo-claro.png');
// Ícones: o símbolo creme sobre o fundo escuro do site, num quadrado.
async function icone(lado, dest) {
  const miolo = Math.round(lado * 0.74);
  const d = await sharp(M + 'logo-claro.png').extract(simbolo).resize(miolo, miolo, { fit: 'contain', background: '#0000' }).png().toBuffer();
  await sharp({ create: { width: lado, height: lado, channels: 4, background: '#15100E' } })
    .composite([{ input: d, gravity: 'centre' }]).png({ compressionLevel: 9 }).toFile(dest);
}
await icone(64, out + 'favicon.png');
await icone(180, out + 'apple-touch-icon.png');
await icone(512, out + 'icone-512.png');
console.log('marca e ícones prontos');

// Imagem de compartilhamento (WhatsApp, Instagram): a fachada escurecida com a logo por cima. Precisa ser jpg.
const fundoShare = await sharp('assets/img/frente-salao.jpg').resize(1200, 630, { fit: 'cover', position: 'centre' })
  .composite([{ input: Buffer.from('<svg width="1200" height="630"><rect width="1200" height="630" fill="#15100E" fill-opacity=".8"/></svg>') }]).toBuffer();
const logoShare = await sharp(M + 'logo-claro.png').resize({ width: 640 }).toBuffer();
await sharp(fundoShare).composite([{ input: logoShare, gravity: 'centre' }]).jpeg({ quality: 84 }).toFile(out + 'share.jpg');
console.log('share.jpg 1200x630');
