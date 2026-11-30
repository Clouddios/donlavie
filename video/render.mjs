// Renderiza o vídeo quadro a quadro no Chrome e codifica com o ffmpeg.
// node render.mjs 16x9|9x16 [--previa 1.5,6,12] [--ate 20]
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { servir } from './src/servidor.mjs';

const args = process.argv.slice(2);
const formato = args[0] === '9x16' ? '9x16' : '16x9';
const opt = n => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const previa = opt('--previa')?.split(',').map(Number);
const ate = opt('--ate') ? Number(opt('--ate')) : null;
const [W, H] = formato === '9x16' ? [1080, 1920] : [1920, 1080];
const SAIDA = new URL('./saida/', import.meta.url).pathname;
await mkdir(SAIDA + 'previa', { recursive: true });

const srv = await servir();
const nav = await chromium.launch({ channel: 'chrome', args: ['--force-color-profile=srgb', '--hide-scrollbars'] });
const pg = await nav.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await pg.addInitScript({ content: await readFile(new URL('./src/relogio.js', import.meta.url), 'utf8') });
pg.on('pageerror', e => console.error('erro na página:', e.message));
pg.on('console', m => { if (m.type() === 'error' && !m.text().includes('404')) console.error('console:', m.text()); });
await pg.goto(`${srv.url}/video/comp.html?formato=${formato}`);
await pg.evaluate(() => window.comp.pronto());
const total = await pg.evaluate(() => window.comp.total);
const fim = ate ? Math.min(total, Math.round(ate * 30)) : total;
const cdp = await pg.context().newCDPSession(pg);
const foto = async () => Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false })).data, 'base64');

let ff;
if (!previa) {
  const trilha = `${SAIDA}trilha-${formato}.wav`;
  ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'png', '-i', '-', '-i', trilha,
    '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-b:v', '12M', '-minrate', '12M', '-maxrate', '12M', '-bufsize', '12M', '-x264-params', 'nal-hrd=cbr',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', `${SAIDA}donlavie-${formato}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
}
const alvos = new Set((previa ?? []).map(s => Math.round(s * 30)));
const t0 = Date.now();
let ultimo;
for (let i = 0; i < fim; i++) {
  await pg.evaluate(i => window.comp.quadro(i), i);
  if (previa) {
    if (alvos.has(i)) await writeFile(`${SAIDA}previa/${formato}-${(i / 30).toFixed(1)}.png`, await foto());
    if (i > Math.max(...alvos)) break;
    continue;
  }
  ultimo = await foto();
  if (!ff.stdin.write(ultimo)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 150 === 0) console.log(`${formato}: ${i}/${fim} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
if (ff) {
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await writeFile(`${SAIDA}capa-${formato}.png`, ultimo);
}
await nav.close(); srv.fechar();
console.log('pronto em', ((Date.now() - t0) / 1000).toFixed(0), 's');
