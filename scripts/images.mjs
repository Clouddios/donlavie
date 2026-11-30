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
// Os arquivos originais (texto branco + coroa dourada, fundo transparente) ficam em assets/img/marca.
// Para o tema claro geramos uma versão com o texto na cor da tinta; a coroa dourada fica igual.
const M = 'assets/img/marca/';
const TINTA = [27, 21, 18];
async function tingir(src, dest, largura) {
  const { data, info } = await sharp(src).resize({ width: largura, withoutEnlargement: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    if (sat < 40) { data[i] = TINTA[0]; data[i + 1] = TINTA[1]; data[i + 2] = TINTA[2]; } // branco/cinza vira tinta
  }
  await sharp(data, { raw: info }).png({ compressionLevel: 9 }).toFile(dest);
  console.log(dest);
}
await sharp(M + 'logo-horizontal.png').png({ compressionLevel: 9 }).toFile(out + 'logo-claro.png');
await tingir(M + 'logo-horizontal.png', out + 'logo-escuro.png');
await sharp(M + 'logo-grande.png').resize({ width: 800 }).png({ compressionLevel: 9 }).toFile(out + 'logo-grande.png');
await sharp(M + 'coroa.png').png({ compressionLevel: 9 }).toFile(out + 'coroa.png');
// Ícones: a coroa dourada centralizada. Na aba fica transparente; no celular, sobre o fundo escuro do site.
async function icone(lado, dest, fundo) {
  const miolo = Math.round(lado * 0.8), borda = Math.round((lado - miolo) / 2);
  let img = sharp(await sharp(M + 'coroa.png').resize(miolo, miolo, { fit: 'contain', background: '#0000' }).png().toBuffer())
    .extend({ top: borda, bottom: lado - miolo - borda, left: borda, right: lado - miolo - borda, background: '#0000' });
  if (fundo) img = sharp(await img.png().toBuffer()).flatten({ background: fundo });
  await img.png({ compressionLevel: 9 }).toFile(dest);
}
await icone(64, out + 'favicon.png');
await icone(180, out + 'apple-touch-icon.png', '#15100E');
await icone(512, out + 'icone-512.png', '#15100E');
console.log('ícones prontos');

// Imagem de compartilhamento (WhatsApp, Instagram): a fachada escurecida com a logo por cima. Precisa ser jpg.
const fundoShare = await sharp('assets/img/frente-salao.jpg').resize(1200, 630, { fit: 'cover', position: 'centre' })
  .composite([{ input: Buffer.from('<svg width="1200" height="630"><rect width="1200" height="630" fill="#15100E" fill-opacity=".72"/></svg>') }]).toBuffer();
const logoShare = await sharp(M + 'logo-grande.png').resize({ width: 720 }).toBuffer();
await sharp(fundoShare).composite([{ input: logoShare, gravity: 'centre' }]).jpeg({ quality: 84 }).toFile(out + 'share.jpg');
console.log('share.jpg 1200x630');
