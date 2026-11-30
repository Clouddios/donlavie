// Servidor estático local: o site pronto (dist/) na raiz e a composição do vídeo em /video/.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const ROTAS = [
  ['/video/marca/', join(RAIZ, 'assets/img/marca/2026-11-visagismo/versoes/')],
  ['/video/fontes/newsreader/', join(RAIZ, 'node_modules/@fontsource-variable/newsreader/files/')],
  ['/video/fontes/assinatura.woff2', join(RAIZ, 'node_modules/@fontsource/mrs-saint-delafield/files/mrs-saint-delafield-latin-400-normal.woff2')],
  ['/video/fontes/manrope/', join(RAIZ, 'node_modules/@fontsource-variable/manrope/files/')],
  ['/video/', join(RAIZ, 'video/src/')],
  ['/', join(RAIZ, 'dist/')],
];
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.txt': 'text/plain' };

export function servir(porta = 4789) {
  const srv = createServer(async (req, res) => {
    let caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    for (const [pre, dir] of ROTAS) {
      if (!caminho.startsWith(pre)) continue;
      let arq = normalize(join(dir, caminho.slice(pre.length)));
      if (!arq.startsWith(dir)) break;
      try { if ((await stat(arq)).isDirectory()) arq = join(arq, 'index.html'); } catch { break; }
      try {
        const corpo = await readFile(arq);
        res.writeHead(200, { 'content-type': TIPOS[extname(arq)] ?? 'application/octet-stream', 'cache-control': 'max-age=3600' });
        return res.end(corpo);
      } catch { break; }
    }
    res.writeHead(404); res.end('404');
  });
  return new Promise(ok => srv.listen(porta, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${porta}`, fechar: () => srv.close() })));
}

if (import.meta.url === `file://${process.argv[1]}`) servir().then(s => console.log(s.url));
