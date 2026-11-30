# Don La Vie — Landing Page

Site institucional do salão Don La Vie (Sorocaba Shopping, Sorocaba/SP).

## Estrutura

```
donlavie/
├── index.html              HTML base: metadados, ícones, JSON-LD (o conteúdo vem do React)
├── src/
│   ├── data.ts             todos os textos, serviços, avaliações e contatos
│   ├── components/         Topo (nav e abertura), Secoes (demais seções), ui (peças reutilizáveis)
│   └── styles.css          todos os estilos, temas claro e escuro
├── scripts/images.mjs      gera public/img a partir de assets/img (npm run images)
├── assets/img/
│   ├── marca/              logos originais (texto branco + coroa dourada, fundo transparente)
│   ├── instagram/          fotos dos trabalhos, tiradas do Instagram
│   ├── frente-salao.jpg    fachada (abertura e imagem de compartilhamento)
│   └── interior-salao.jpg  interior do salão
└── public/img/             imagens já otimizadas que o site usa (geradas pelo script)
```

### Onde a marca aparece

Logo atual: **Don La Vie Visagismo** (novembro/2026). O original (JPG preto sobre branco) fica em `assets/img/marca/2026-11-visagismo/logo-original.jpg`. Para gerar as versões transparentes, rode `node scripts/marca-visagismo.mjs` e depois `npm run images`. O logo anterior, com a coroa dourada, continua guardado em `assets/img/marca/`, sem uso no site.

| Arquivo em `public/img` | Uso |
|---|---|
| `logo-escuro.png` | menu, tema claro |
| `logo-claro.png` | menu no tema escuro, rodapé |
| `simbolo-claro.png` (os três "D") | fecho ("Vem.") |
| `favicon.png`, `apple-touch-icon.png`, `icone-512.png` | símbolo creme sobre fundo escuro: aba do navegador, tela inicial do celular, logo no JSON-LD |
| `share.jpg` | fachada escurecida com o logo por cima: prévia ao compartilhar no WhatsApp/Instagram |

## Rodando localmente

O site é feito em React (Vite + TypeScript). Precisa do Node 22 ou mais novo.

```bash
npm install
npm run dev      # abre em http://localhost:5173/donlavie/
npm run build    # gera a pasta dist/ pronta para publicar
npm run images   # refaz as imagens leves de public/img a partir de assets/img
```

- Textos, serviços, perguntas e contatos ficam em `src/data.ts`.
- Itens marcados com `provisorio: true` ainda precisam ser confirmados pelo salão. Abra o site com `?revisao` no endereço para ver uma etiqueta em cada um.
- As fotos originais ficam em `assets/img/`; a lista do que vira imagem do site está em `scripts/images.mjs`.
- O site antigo (HTML/CSS/JS puro) está guardado em `legacy/`.

## Responsividade

- **Desktop (>900px):** menu horizontal, hero em duas colunas (texto e espelho), bancada de serviços em 3 colunas.
- **Tablet (≤900px):** hero empilha em uma coluna, menu vira um botão hambúrguer com painel dropdown.
- **Celular (≤560px):** espelhos de serviço em 2 colunas, vitrine do Instagram com 3 posts, barra de agendamento fixa que respeita a área segura (notch/home indicator) via `env(safe-area-inset-bottom)`.

Teste manualmente redimensionando a janela do navegador ou usando o modo de dispositivo móvel (DevTools → Toggle device toolbar).

## Editando conteúdo

- **Textos e seções:** direto no `index.html`.
- **Cores e estilos:** variáveis no topo do `css/style.css` (`:root { --preto, --ouro, --luz, ... }`). O visual segue a direção "Espelho de Camarim": preto como ambiente, dourado só onde há luz, toda moldura é um espelho com anel de LED.
- **Serviços (seção `#servicos`):** cada espelho é uma caixa de seleção. O `value` do `<input>` é o nome que vai para a mensagem do WhatsApp; para incluir ou trocar um serviço, copie um `<li class="espelho">` e ajuste `id`, `for`, `value`, o nome e a descrição. Atualize também o JSON-LD e o `llms.txt`.
- **Fotos de trabalhos:** a seção `#trabalhos` mostra só os posts do Instagram. Não há galeria de antes e depois; quando houver fotos reais, coloque os arquivos em `assets/img/` e crie a galeria nessa seção.
- **Vitrine do Instagram (seção `#trabalhos`):** usa o embed oficial e gratuito do Instagram (`instagram-media` + `embed.js`), sem API, sem token, sem custo. Não atualiza sozinha — para trocar um post, edite o `data-instgrm-permalink` (e o `href` do link de fallback logo abaixo) do card correspondente em `index.html` com o link do novo post.
  - **Importante:** use sempre o formato curto `instagram.com/p/CÓDIGO/` (posts) ou `instagram.com/reel/CÓDIGO/` (reels) — **sem** o nome de usuário no meio do link. O formato `instagram.com/usuario/p/CÓDIGO/` que aparece ao copiar o link de dentro do perfil de alguém não é reconhecido de forma confiável pelo embed do Instagram e o post não carrega. Se o link que você copiou tiver o usuário no meio, é só apagar essa parte.
  - Se mesmo assim algum post não carregar (visualmente aparece só um link "Ver post/reel no Instagram"), é uma limitação do próprio widget gratuito do Instagram com múltiplos embeds na mesma página — o link de fallback garante que o visitante ainda consegue acessar o post.
- **WhatsApp:** o número aparece nos links do `index.html` (`wa.me/5515988245917`), na constante `WA` do `js/main.js`, no JSON-LD e no `llms.txt`. Troque em todos se mudar.
- **Mapa (seção `#contato`):** embed gratuito do Google Maps (sem chave de API), busca pelo endereço em texto. Se o endereço mudar, edite a URL do `<iframe>` (parâmetro `q=`) em `index.html`.
- **Telefones:** já são clicáveis (`tel:`) — no celular, tocar neles abre o discador direto.

## SEO e leitura por IAs

- **Dados do salão em quatro lugares:** o texto visível da seção `#contato`, o JSON-LD no `<head>` do `index.html`, o `llms.txt` e (para o endereço) o `<iframe>` do mapa. Se mudar endereço, telefone, horário ou serviços, atualize todos, senão o Google e os assistentes de IA passam a ver informações diferentes.
- **Troca de domínio:** `canonical`, `og:url`, `og:image`, as URLs do JSON-LD, o `robots.txt`, o `sitemap.xml` e o `llms.txt` apontam para `clouddios.github.io/donlavie`. Ao publicar no domínio definitivo, troque em todos (busque por `clouddios.github.io`).
- **Depois de publicar:** cadastre o site no Google Search Console, envie o `sitemap.xml` e coloque o endereço do site no Perfil da Empresa no Google (Google Meu Negócio). Para busca local, o perfil pesa mais que a página.
- **Instagram:** o `embed.js` só é baixado quando a vitrine se aproxima da tela, para não atrasar o carregamento inicial.

## Deploy

O mesmo código publica em dois lugares, sem mudar nada entre um e outro.

- **GitHub Pages** (`https://clouddios.github.io/donlavie/`): o workflow `.github/workflows/deploy.yml` publica a cada push na `main`.
- **Vercel:** em vercel.com → *Add New… → Project* → importe o repositório `Clouddios/donlavie`. O Vercel reconhece o Vite sozinho (build `npm run build`, saída `dist`); não precisa mudar nenhum campo nem criar variável. A cada push na `main` ele publica de novo, e cada branch ganha um link de prévia.

Como o build se adapta: no Vercel existe a variável `VERCEL=1`, e aí o site passa a morar na raiz (`base: '/'` em `vite.config.ts`). Depois do build, `scripts/prerender.mjs` troca o endereço do GitHub Pages pelo domínio oficial, `https://donlavie.com.br/`, em `index.html` (canonical, prévia de link, JSON-LD), `sitemap.xml`, `robots.txt` e `llms.txt`.

### Domínio donlavie.com.br (Registro.br)

1. No Vercel, em *Settings → Domains* do projeto, adicione `donlavie.com.br` e `www.donlavie.com.br` (deixe o `www` redirecionando para o `donlavie.com.br`).
2. No painel do Registro.br, em *DNS → Editar zona* (modo "DNS do Registro.br"), crie os registros que o Vercel mostrar na tela de Domains. Normalmente são:
   - tipo **A**, nome vazio (`donlavie.com.br`), apontando para o IP indicado pelo Vercel;
   - tipo **CNAME**, nome `www`, apontando para o endereço `…vercel-dns.com` indicado pelo Vercel.
3. Espere a propagação (de minutos a algumas horas). O Vercel emite o certificado HTTPS sozinho quando o domínio passar a apontar para ele.

Prefira editar a zona no Registro.br a trocar os servidores DNS para os do Vercel: assim registros que já existam (por exemplo, de e-mail) continuam funcionando.

O endereço oficial fica em `DOMINIO`, no `scripts/prerender.mjs`. Para usar outro sem mexer no código, crie a variável `SITE_URL` no Vercel.

## SEO e compartilhamento

- **Preview ao compartilhar (Open Graph):** já configurado com título, descrição e a foto da fachada — o link mandado pelo WhatsApp/Instagram/Facebook aparece com um card visual em vez de só texto.
- **Dados estruturados (JSON-LD):** informa ao Google que é um salão de beleza, com endereço, telefone e horário de funcionamento — ajuda a aparecer com informações ricas na busca. Se o horário ou endereço mudar, atualize tanto o bloco `<script type="application/ld+json">` no `<head>` quanto o texto visível na seção de contato.

## Acessibilidade

- Link "Pular para o conteúdo" aparece ao navegar por teclado (Tab a partir do topo da página), para pular o menu.
- Foco de teclado tem contorno dourado visível em links e botões.
- Conteúdo principal está dentro de `<main id="main">`, seções usam títulos hierárquicos (`h1` → `h2` → `h3`).
