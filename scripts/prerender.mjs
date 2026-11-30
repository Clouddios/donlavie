// Depois do build: escreve o HTML da página dentro de dist/index.html,
// para o Google e as prévias de link lerem o conteúdo sem depender de JavaScript.
import { readFile, writeFile, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const { render } = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href);
const file = 'dist/index.html';
const html = await readFile(file, 'utf8');
if (!html.includes('<!--app-->')) throw new Error('marcador <!--app--> não encontrado em dist/index.html');
await writeFile(file, html.replace('<!--app-->', render()));

// Endereço público do site. Os arquivos fonte usam o do GitHub Pages; aqui ele é trocado
// pelo do lugar onde o build está rodando. SITE_URL no ambiente tem prioridade
// (use para o domínio próprio); no Vercel vale o domínio de produção do projeto.
const PADRAO = 'https://clouddios.github.io/donlavie/';
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = (process.env.SITE_URL || (vercel ? `https://${vercel}/` : PADRAO)).replace(/\/?$/, '/');
if (site !== PADRAO) {
  for (const f of ['dist/index.html', 'dist/sitemap.xml', 'dist/robots.txt', 'dist/llms.txt']) {
    await writeFile(f, (await readFile(f, 'utf8')).replaceAll(PADRAO, site));
  }
}
console.log(`endereço do site: ${site}`);
await rm('dist-ssr', { recursive: true, force: true });
console.log('prerender: dist/index.html pronto');
