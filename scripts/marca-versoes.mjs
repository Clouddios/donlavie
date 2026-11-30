// Gera as versões do logo "Don La Vie Visagismo" em vetor (SVG) e PNG.
// O original é um JPG pequeno; aqui ele é ampliado, suavizado e contornado (potrace),
// separando o símbolo (os três "D") do texto. Daí saem as montagens e as cores.
// Rode com: node scripts/marca-versoes.mjs
import sharp from 'sharp';
import potrace from 'potrace';
import { promisify } from 'node:util';
import { mkdir, writeFile } from 'node:fs/promises';

const trace = promisify(potrace.trace);
const ORIG = 'assets/img/marca/2026-11-visagismo/logo-original.jpg';
const OUT = 'assets/img/marca/2026-11-visagismo/versoes/';
await mkdir(OUT, { recursive: true });

const CORES = { tinta: '#1B1512', creme: '#F3ECE2', vinho: '#7A1F2B' };
const ESCALA = 4;

// 1. Base: recorte do logo, ampliado e suavizado
const base = await sharp(ORIG).extract({ left: 69, top: 57, width: 524, height: 247 })
  .resize({ width: 524 * ESCALA, kernel: 'lanczos3' }).greyscale().blur(3.2).png().toBuffer();
const { width: BW, height: BH } = await sharp(base).metadata();
const CORTE = Math.round(BW * 0.58); // o texto fica à esquerda, o símbolo à direita

// 2. Contorna uma região e devolve { d, w, h } já recortada ao conteúdo
async function contorno(regiao) {
  const parte = await sharp(base).extract(regiao).png().toBuffer();
  // apara o branco em volta, para a parte ficar justa
  const { data, info } = await sharp(parte).trim({ background: '#ffffff', threshold: 60 }).png().toBuffer({ resolveWithObject: true });
  const svg = await trace(data, { threshold: 140, turdSize: 20, optTolerance: 0.8, alphaMax: 1.1 });
  const d = svg.match(/ d="([^"]+)"/g).map(m => m.slice(4, -1)).join(' ');
  return { d, w: info.width, h: info.height };
}
const simbolo = await contorno({ left: CORTE, top: 0, width: BW - CORTE, height: BH });
const texto = await contorno({ left: 0, top: 0, width: CORTE, height: BH });
const completo = await contorno({ left: 0, top: 0, width: BW, height: BH });

// 3. Monta um SVG com partes posicionadas
const svg = (w, h, partes, fundo) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">` +
  (fundo ? `<rect width="${w}" height="${h}" fill="${fundo}"/>` : '') +
  partes.map(p => `<path transform="translate(${p.x} ${p.y}) scale(${p.s ?? 1})" fill="${p.cor}" fill-rule="evenodd" d="${p.d}"/>`).join('') +
  `</svg>`;

async function salvar(nome, conteudo, larguraPng) {
  await writeFile(OUT + nome + '.svg', conteudo);
  await sharp(Buffer.from(conteudo)).resize({ width: larguraPng }).png({ compressionLevel: 9 }).toFile(OUT + nome + '.png');
  console.log(nome);
}

for (const [nomeCor, cor] of Object.entries(CORES)) {
  // Horizontal (o logo como veio)
  await salvar(`horizontal-${nomeCor}`, svg(completo.w, completo.h, [{ ...completo, x: 0, y: 0, cor }]), 2000);
  // Só o símbolo
  await salvar(`simbolo-${nomeCor}`, svg(simbolo.w, simbolo.h, [{ ...simbolo, x: 0, y: 0, cor }]), 1000);
  // Só o texto
  await salvar(`texto-${nomeCor}`, svg(texto.w, texto.h, [{ ...texto, x: 0, y: 0, cor }]), 1600);
  // Vertical: símbolo em cima, texto embaixo, centralizados
  const escS = (texto.h * 0.95) / simbolo.h, gap = Math.round(texto.h * 0.16);
  const sw = simbolo.w * escS, sh = simbolo.h * escS;
  const W = Math.max(sw, texto.w), H = sh + gap + texto.h;
  await salvar(`vertical-${nomeCor}`, svg(Math.round(W), Math.round(H), [
    { ...simbolo, x: (W - sw) / 2, y: 0, s: escS, cor },
    { ...texto, x: (W - texto.w) / 2, y: sh + gap, cor },
  ]), 1400);
}

// Avatares quadrados para redes sociais e WhatsApp: símbolo claro sobre fundo de cor
const LADO = 2000;
for (const [nomeFundo, fundo] of [['vinho', CORES.vinho], ['tinta', CORES.tinta]]) {
  const s = (LADO * 0.56) / Math.max(simbolo.w, simbolo.h);
  await salvar(`avatar-simbolo-${nomeFundo}`, svg(LADO, LADO, [
    { ...simbolo, x: (LADO - simbolo.w * s) / 2, y: (LADO - simbolo.h * s) / 2, s, cor: CORES.creme },
  ], fundo), 1080);
  const sc = (LADO * 0.78) / completo.w;
  await salvar(`avatar-logo-${nomeFundo}`, svg(LADO, LADO, [
    { ...completo, x: (LADO - completo.w * sc) / 2, y: (LADO - completo.h * sc) / 2, s: sc, cor: CORES.creme },
  ], fundo), 1080);
}
