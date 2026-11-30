// Composição do vídeo de apresentação do site Don La Vie.
// Tudo é função do quadro: render.mjs chama comp.quadro(i) em ordem, tira uma foto
// da tela e manda para o ffmpeg. O site aparece de verdade, em iframes com relógio virtual
// (relogio.js), então as animações dele (títulos, fotos, contagens) entram no vídeo.

const P = new URLSearchParams(location.search);
const VERT = P.get('formato') === '9x16';
const W = VERT ? 1080 : 1920, H = VERT ? 1920 : 1080, FPS = 30;
const BAR = 2.4; // um compasso a 100 BPM; as cenas cortam no compasso

/* ---------- utilidades ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
function bezier(x1, y1, x2, y2) {
  const ax = 1 - 3 * x2 + 3 * x1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
  const ay = 1 - 3 * y2 + 3 * y1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
  return t => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let u = t;
    for (let i = 0; i < 10; i++) {
      const x = ((ax * u + bx) * u + cx) * u - t, dx = (3 * ax * u + 2 * bx) * u + cx;
      if (Math.abs(x) < 1e-6 || Math.abs(dx) < 1e-6) break;
      u = clamp(u - x / dx);
    }
    return ((ay * u + by) * u + cy) * u;
  };
}
const SUAVE = bezier(0.22, 1, 0.36, 1);
const MEIO = bezier(0.65, 0, 0.35, 1);
const p = (t, a, b, e = SUAVE) => (Number.isFinite(a) ? e(clamp((t - a) / (b - a))) : 0);

function el(tag, cls, pai, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  if (pai) pai.appendChild(e);
  return e;
}
const pos = (e, x, y, s = 1) => { e.style.transform = `translate(${x}px,${y}px) scale(${s})`; };
const cssVal = (e, k, v) => { if (e.style[k] !== v) e.style[k] = v; };
const proximoQuadro = () => new Promise(r => requestAnimationFrame(() => r()));

const palco = document.getElementById('palco');
palco.style.width = W + 'px';
palco.style.height = H + 'px';

/* ---------- o site em iframe ---------- */
const sites = [];
class Site {
  constructor(pai, { tema = 'claro', w = 1440, h = 900, desde = 0 }) {
    this.iframe = el('iframe', '', pai);
    this.iframe.src = `/?tema=${tema}`;
    this.iframe.width = w; this.iframe.height = h;
    this.w = w; this.desde = desde; this.y = 0;
    sites.push(this);
  }
  get win() { return this.iframe.contentWindow; }
  get doc() { return this.iframe.contentDocument; }
  async pronto() {
    while (!this.win?.__vt || this.doc.readyState !== 'complete') await new Promise(r => setTimeout(r, 50));
    await this.win.__vt.pronto();
    this.win.scrollTo({ top: 0, behavior: 'instant' });
  }
  q(sel) { const e = this.doc.querySelector(sel); if (!e) throw new Error('não achei ' + sel); return e; }
  topo(sel) { const r = this.q(sel).getBoundingClientRect(); return r.top + this.win.scrollY; }
  rolar(y) { y = Math.round(y); if (y !== this.y) { this.y = y; this.win.scrollTo({ top: y, behavior: 'instant' }); } }
  css(texto) { el('style', '', this.doc.head, texto); }
  /** ponto de um elemento do site em coordenadas do palco */
  ponto(sel, ax = 0.5, ay = 0.5) {
    const fr = this.iframe.getBoundingClientRect(), pr = palco.getBoundingClientRect();
    const s = fr.width / this.w, r = this.q(sel).getBoundingClientRect();
    return { x: fr.left - pr.left + (r.left + r.width * ax) * s, y: fr.top - pr.top + (r.top + r.height * ay) * s, w: r.width * s, h: r.height * s };
  }
}

/* ---------- molduras ---------- */
const CADEADO = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
function navegador(pai, opc = {}) {
  const m = el('div', `nav-mock abs${opc.tema === 'escuro' ? ' escuro' : ''}`, pai);
  const b = el('div', 'barra', m, '<i></i><i></i><i></i>');
  el('div', 'url', b, `${CADEADO}donlavie.com.br`);
  const site = new Site(m, opc);
  return { m, site };
}
const ICONES = '<span class="ic"><svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="5" width="3" height="7" rx="1" fill="currentColor"/><rect x="10" y="2.5" width="3" height="9.5" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/></svg><svg width="26" height="13" viewBox="0 0 26 13"><rect x=".5" y=".5" width="22" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2.5" y="2.5" width="16" height="8" rx="2" fill="currentColor"/><rect x="23.5" y="4.5" width="2" height="4" rx="1" fill="currentColor" opacity=".4"/></svg></span>';
function celular(pai, opc = {}) {
  const c = el('div', 'cel abs', pai);
  const tela = el('div', 'tela', c);
  el('div', 'ilha', tela);
  el('div', 'status', tela, `<span>14:32</span>${ICONES}`);
  const site = new Site(tela, { w: 390, h: 794, ...opc });
  const toque = el('div', 'toque', pai);
  return { c, tela, site, toque };
}
/** um toque de dedo: aparece, aperta e some (t relativo ao toque) */
function animaToque(toque, t, x, y) {
  const a = p(t, -0.35, 0, SUAVE), sai = p(t, 0.18, 0.55);
  const aperta = t > -0.05 && t < 0.18 ? 0.82 : 1;
  toque.style.opacity = (a * (1 - sai)).toFixed(3);
  toque.style.left = x + 'px'; toque.style.top = y + 'px';
  toque.style.transform = `scale(${(lerp(1.3, 1, a) * aperta * lerp(1, 1.25, sai)).toFixed(3)})`;
}

/* ---------- títulos ---------- */
function titulo(pai, linhas, { tam = 92, cor, alinhar = 'left', largura } = {}) {
  const t = el('div', 'titulo abs', pai);
  t.style.fontSize = tam + 'px';
  t.style.textAlign = alinhar;
  if (cor) t.style.color = cor;
  if (largura) t.style.width = largura + 'px';
  const spans = linhas.map(l => el('span', '', el('span', 'linha', t), l));
  return {
    el: t,
    /** entra em `ent`; sai (sobe e some) em `sai` */
    quadro(tl, ent, sai = Infinity) {
      spans.forEach((s, i) => {
        const y = 110 * (1 - p(tl, ent + i * 0.09, ent + i * 0.09 + 0.9));
        const ys = -110 * p(tl, sai + i * 0.06, sai + i * 0.06 + 0.6, MEIO);
        s.style.transform = `translateY(${(y + ys).toFixed(2)}%)`;
      });
    },
  };
}
function rotulo(pai, html) { return el('div', 'rotulo abs', pai, html); }
const fade = (e, tl, ent, dur = 0.7, sai = Infinity, desloc = 14) => {
  const a = p(tl, ent, ent + dur) * (1 - p(tl, sai, sai + 0.5, MEIO));
  e.style.opacity = a.toFixed(3);
  e.style.translate = `0 ${((1 - p(tl, ent, ent + dur)) * desloc).toFixed(2)}px`;
};

/* ---------- logo ---------- */
let SIMB, TEXTO;
async function carregaMarca() {
  const d = async n => (await (await fetch(`marca/${n}-creme.svg`)).text()).match(/ d="([^"]+)"/)[1];
  [SIMB, TEXTO] = await Promise.all([d('simbolo'), d('texto')]);
}
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs, pai) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (pai) pai.appendChild(e); return e; };
/** logo com o símbolo que se desenha traço a traço e o texto que sobe por trás de uma máscara */
function logo(pai, { tipo = 'horizontal', cor = '#F3ECE2', largura = 800, soSimbolo = false } = {}) {
  const geo = soSimbolo ? { vb: [866, 951], simb: '', txt: null }
    : tipo === 'horizontal' ? { vb: [2067, 961], simb: 'translate(1201 0)', txt: 'translate(0 199)' }
      : { vb: [1108, 1608], simb: 'translate(224.4 0) scale(0.7612)', txt: 'translate(0 845.9)' };
  const svg = svgEl('svg', { viewBox: `0 0 ${geo.vb[0]} ${geo.vb[1]}`, width: largura, height: largura * geo.vb[1] / geo.vb[0], class: 'abs', style: 'overflow:visible' });
  pai.appendChild(svg);
  const gs = svgEl('g', { transform: geo.simb }, svg);
  const cheio = svgEl('path', { d: SIMB, fill: cor, 'fill-rule': 'evenodd', opacity: 0 }, gs);
  const tracos = SIMB.split(/(?=M )/).filter(s => s.trim()).map(d => svgEl('path', { d, fill: 'none', stroke: cor, 'stroke-width': 7, 'stroke-linejoin': 'round' }, gs));
  const comp = tracos.map(t => t.getTotalLength());
  // ordena da esquerda para a direita: os três "D" se desenham um depois do outro
  const ordem = tracos.map((t, i) => [t.getBBox().x + t.getBBox().width * 0.2, i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  let gt;
  if (geo.txt) {
    const cid = 'm' + Math.random().toString(36).slice(2);
    const clip = svgEl('clipPath', { id: cid }, svgEl('defs', {}, svg));
    svgEl('rect', { x: -20, y: -20, width: 1160, height: 820 }, clip);
    const gm = svgEl('g', { transform: geo.txt, 'clip-path': `url(#${cid})` }, svg);
    gt = svgEl('g', {}, gm);
    svgEl('path', { d: TEXTO, fill: cor, 'fill-rule': 'evenodd' }, gt);
  }
  return {
    svg,
    /** desenha em [a, a+dur]; preenche logo depois; texto sobe a partir de `txt` */
    quadro(tl, { a = 0, dur = 2.2, txt = a + dur * 0.8, pronto = false } = {}) {
      ordem.forEach((i, k) => {
        const ini = a + (k / ordem.length) * dur * 0.55;
        const f = pronto ? 1 : p(tl, ini, ini + dur * 0.6, MEIO);
        tracos[i].setAttribute('stroke-dasharray', `${comp[i]} ${comp[i]}`);
        tracos[i].setAttribute('stroke-dashoffset', (comp[i] * (1 - f)).toFixed(1));
      });
      const enche = pronto ? 1 : p(tl, a + dur * 0.85, a + dur * 0.85 + 0.7);
      cheio.setAttribute('opacity', enche.toFixed(3));
      tracos.forEach(t => t.setAttribute('opacity', (1 - enche).toFixed(3)));
      if (gt) gt.setAttribute('transform', `translate(0 ${pronto ? 0 : (800 * (1 - p(tl, txt, txt + 1.0))).toFixed(1)})`);
    },
  };
}

/* ---------- cenas ---------- */
const cenas = [];
function cena(de, ate, montar) {
  const root = el('div', 'cena', palco);
  root.style.zIndex = cenas.length + 1;
  const c = { de, ate, root, quadro: () => {} };
  cenas.push(c);
  c.montar = async () => { Object.assign(c, await montar(root)); };
  return c;
}
const bg = (root, cor) => { const f = el('div', 'fundo', root); f.style.background = cor; return f; };
const T = s => s * BAR; // compassos -> segundos

/* 1 · abertura: o símbolo se desenha, o nome sobe, cortina creme */
function abertura(de, ate) {
  return cena(de, ate, root => {
    bg(root, 'var(--tinta)');
    const lg = VERT ? logo(root, { tipo: 'vertical', largura: 560 }) : logo(root, { tipo: 'horizontal', largura: 860 });
    const lw = VERT ? 560 : 860, lh = VERT ? 560 * 1608 / 1108 : 860 * 961 / 2067;
    pos(lg.svg, (W - lw) / 2, (H - lh) / 2 - (VERT ? 60 : 30));
    const r = rotulo(root, 'O novo site');
    r.style.color = 'rgba(243,236,226,.7)';
    r.style.fontSize = VERT ? '26px' : '17px';
    r.style.width = W + 'px'; r.style.textAlign = 'center';
    r.style.top = ((H + lh) / 2 + (VERT ? 70 : 60)) + 'px';
    const cort = el('div', 'cortina', root); cort.style.background = 'var(--creme)';
    const dur = ate - de;
    return {
      quadro(tl) {
        lg.quadro(tl, { a: 0.25, dur: 2.3, txt: 2.2 });
        fade(r, tl, 3.0, 0.9);
        cort.style.transform = `translateY(${(100 * (1 - p(tl, dur - 0.55, dur, MEIO))).toFixed(2)}%)`;
      },
    };
  });
}

/* 2 · primeira dobra: o navegador sobe com o topo do site; destaque na nota do Google */
function primeiraDobra(de, ate) {
  return cena(de, ate, root => {
    bg(root, 'var(--creme)');
    const { m, site } = navegador(root, { desde: de + 0.25 });
    const s0 = 0.86, mw = 1440 * s0, mh = 952 * s0;
    const x0 = (W - mw) / 2, y0 = (H - mh) / 2 + 10;
    const anel = el('div', 'abs', root);
    Object.assign(anel.style, { border: '2px solid var(--vinho)', borderRadius: '14px', opacity: 0 });
    let alvo;
    return {
      quadro(tl) {
        const sobe = p(tl, 0, 1.3);
        // aproxima de leve da nota do Google, crescendo em volta dela (nada sai do quadro)
        const z = p(tl, 2.2, 4.2, MEIO);
        if (!alvo && tl > 1.5) { const pt = site.ponto('.nota-google', 0, 0); alvo = { x: (pt.x - x0) / s0, y: (pt.y - y0) / s0, w: pt.w / s0, h: pt.h / s0 }; }
        const s = s0 * lerp(1, 1.2, z);
        let x = x0, y = y0 + (1 - sobe) * (H - y0 + 40);
        if (alvo) { x = x0 + alvo.x * s0 - alvo.x * s; y += alvo.y * s0 - alvo.y * s; }
        pos(m, x, y, s);
        if (alvo) {
          const a = p(tl, 2.7, 3.4) * (1 - p(tl, 4.3, 4.7));
          const pad = 10 + 8 * (1 - p(tl, 2.7, 3.4));
          Object.assign(anel.style, { left: (x + alvo.x * s - pad) + 'px', top: (y + alvo.y * s - pad) + 'px', width: (alvo.w * s + pad * 2) + 'px', height: (alvo.h * s + pad * 2) + 'px', opacity: a.toFixed(3) });
        }
      },
    };
  });
}

/* 2 (vertical) · o topo do site no celular */
function primeiraDobraCel(de, ate) {
  return cena(de, ate, root => {
    bg(root, 'var(--creme)');
    const tt = titulo(root, ['O novo', '<em>site.</em>'], { tam: 118, alinhar: 'center', largura: W });
    pos(tt.el, 0, 270);
    const cel = celular(root, { desde: de + 0.35 });
    const s = 1.36, cx = (W - 414 * s) / 2, cy = 560;
    const anel = el('div', 'abs', root);
    Object.assign(anel.style, { border: '3px solid var(--vinho)', borderRadius: '16px', opacity: 0 });
    return {
      quadro(tl) {
        tt.quadro(tl, 0.15);
        pos(cel.c, cx, cy + (1 - p(tl, 0, 1.3)) * 1400, s);
        if (tl > 2) {
          const pt = cel.site.ponto('.nota-google', 0, 0);
          const a = p(tl, 2.6, 3.3) * (1 - p(tl, 4.3, 4.7));
          const pad = 10 + 10 * (1 - p(tl, 2.6, 3.3));
          Object.assign(anel.style, { left: (pt.x - pad) + 'px', top: (pt.y - pad) + 'px', width: (pt.w + pad * 2) + 'px', height: (pt.h + pad * 2) + 'px', opacity: a.toFixed(3) });
        }
      },
    };
  });
}

/* 3 · o salão: rolagem pela seção 01, palavras correndo e números contando */
function salao(de, ate) {
  return cena(de, ate, root => {
    bg(root, 'var(--creme)');
    const { m, site } = navegador(root);
    const s = 0.7, mw = 1440 * s, mh = 952 * s;
    const mx = 110, my = (H - mh) / 2;
    const r = rotulo(root, '<b>01</b> — O salão');
    const tt = titulo(root, ['Tudo num', '<em>lugar só.</em>'], { tam: 104 });
    const tx = mx + mw + 90;
    pos(r, tx, H / 2 - 150); pos(tt.el, tx, H / 2 - 110);
    let y0, y1;
    return {
      quadro(tl) {
        if (y0 == null) { y0 = site.topo('#salao') - 70; y1 = site.topo('.numeros') - 460; }
        site.rolar(lerp(y0, y1, p(tl, 0.2, 6.4, MEIO)));
        pos(m, mx, my + (1 - p(tl, 0, 1.0)) * 60 - p(tl, 0, ate - de, t => t) * 20, s);
        m.style.opacity = p(tl, 0, 0.6).toFixed(3);
        fade(r, tl, 0.7, 0.8);
        tt.quadro(tl, 0.9);
      },
    };
  });
}

/* WhatsApp: tela com a mensagem já preenchida */
const MSG = 'Olá! Quero agendar no Don La Vie: Cabelo e Cor e Unhas.';
const ENVIAR = '<svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg>';
function whatsapp(tela) {
  const w = el('div', 'wa', tela);
  el('div', 'wa-status', w, `<span>14:32</span>${ICONES}`);
  el('div', 'wa-topo', w, `<svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="#1DAA61" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2 2 10l8 8"/></svg><div class="wa-av"><img src="marca/simbolo-creme.svg" alt=""></div><div><div class="wa-nome">Don La Vie</div><div class="wa-sub">Sorocaba Shopping</div></div>`);
  const chat = el('div', 'wa-chat', w);
  el('div', 'wa-dia', chat, 'Hoje');
  const bolha = el('div', 'wa-bolha', chat, `${MSG}<span class="wa-hora">14:32<b>✓✓</b></span>`);
  const base = el('div', 'wa-base', w);
  const campo = el('div', 'wa-campo', base, MSG);
  const env = el('div', 'wa-env', base, ENVIAR);
  return {
    w, env,
    quadro(tl, entra, envia) {
      const a = p(tl, entra, entra + 0.7);
      w.style.transform = `translateY(${(100 * (1 - a)).toFixed(2)}%)`;
      w.style.visibility = tl >= entra ? 'visible' : 'hidden';
      const foi = tl >= envia;
      campo.textContent = foi ? 'Mensagem' : MSG;
      campo.classList.toggle('vazio', foi);
      const b = p(tl, envia, envia + 0.5);
      bolha.style.display = foi ? '' : 'none';
      bolha.style.transform = `scale(${lerp(0.85, 1, b).toFixed(3)})`;
      bolha.style.opacity = b.toFixed(3);
    },
  };
}

/* 4 · serviços com agendamento: toques no celular e o WhatsApp abrindo pronto */
function servicos(de, ate) {
  return cena(de, ate, root => {
    bg(root, 'var(--papel)');
    const cel = celular(root);
    const wa = whatsapp(cel.tela);
    let s, cx, cy;
    const linhasA = ['A cliente', '<em>escolhe.</em>'], linhasB = ['A mensagem já', '<em>chega pronta.</em>'];
    let tA, tB, r;
    if (VERT) {
      s = 1.36; cx = (W - 414 * s) / 2; cy = 560;
      tA = titulo(root, linhasA, { tam: 108, alinhar: 'center', largura: W });
      tB = titulo(root, linhasB, { tam: 108, alinhar: 'center', largura: W });
      pos(tA.el, 0, 280); pos(tB.el, 0, 280);
    } else {
      s = 1.06; cx = 360; cy = (H - 868 * s) / 2;
      r = rotulo(root, '<b>02</b> — Serviços');
      tA = titulo(root, linhasA, { tam: 100 });
      tB = titulo(root, linhasB, { tam: 100 });
      const tx = cx + 414 * s + 150;
      pos(r, tx, H / 2 - 170); pos(tA.el, tx, H / 2 - 130); pos(tB.el, tx, H / 2 - 130);
    }
    const st = cel.site;
    let pos0;
    const toques = [[1.6, '.servicos > :nth-child(1) .servico-marca'], [3.6, '.servicos > :nth-child(4) .servico-marca'], [5.4, '.pedido .btn']];
    const feito = new Set();
    return {
      quadro(tl) {
        if (!pos0) {
          const base = st.topo('.servicos') - 150;
          pos0 = { a: base - 140, b: base, c: st.topo('.servicos > :nth-child(4)') - 300, d: st.topo('.pedido') - 470 };
        }
        const y = tl < 2.2 ? lerp(pos0.a, pos0.b, p(tl, 0, 1.1, MEIO))
          : tl < 4.2 ? lerp(pos0.b, pos0.c, p(tl, 2.2, 3.1, MEIO))
            : lerp(pos0.c, pos0.d, p(tl, 4.2, 5.0, MEIO));
        st.rolar(y);
        pos(cel.c, cx, cy + (1 - p(tl, 0, 1.1)) * (VERT ? 1400 : 1000), s);
        // toques: o dedo aparece um pouco antes e o clique acontece no instante do toque
        let algum = false;
        for (const [quando, sel] of toques) {
          if (tl > quando - 0.4 && tl < quando + 0.6) {
            const pt = sel === '.pedido .btn' ? st.ponto(sel, 0.5, 0.5) : st.ponto(sel, 0.5, 0.5);
            animaToque(cel.toque, tl - quando, pt.x, pt.y);
            algum = true;
          }
          if (tl >= quando && !feito.has(sel)) {
            feito.add(sel);
            if (sel !== '.pedido .btn') st.q(sel).closest('button').click();
          }
        }
        // toque no botão de enviar do WhatsApp
        const envia = 7.0;
        if (tl > envia - 0.4 && tl < envia + 0.6) {
          const fr = wa.env.getBoundingClientRect(), pr = palco.getBoundingClientRect();
          animaToque(cel.toque, tl - envia, fr.left - pr.left + fr.width / 2, fr.top - pr.top + fr.height / 2);
          algum = true;
        }
        if (!algum) cel.toque.style.opacity = 0;
        wa.quadro(tl, 5.75, envia);
        if (r) fade(r, tl, 0.6, 0.8);
        tA.quadro(tl, 0.7, 5.3);
        tB.quadro(tl, 6.0);
      },
    };
  });
}

/* 5 · trabalhos: o mural, um clique e a foto em tela cheia */
const SETA = '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M4 2.5v17.2l4.6-4.3 3 6.6 2.9-1.3-3-6.5 6.3-.3z" fill="#1B1512" stroke="#F3ECE2" stroke-width="1.4" stroke-linejoin="round"/></svg>';
function trabalhos(de, ate) {
  return cena(de, ate, root => {
    bg(root, 'var(--creme)');
    const { m, site } = navegador(root);
    const cur = el('div', 'cursor', root, SETA);
    const s0 = 0.86, x0 = (W - 1440 * s0) / 2, y0 = (H - 952 * s0) / 2;
    let ya, yb, clicou = false;
    const ITEM = '.mural > :nth-child(3) .mural-item';
    return {
      quadro(tl) {
        if (ya == null) { yb = site.topo('.mural') - 150; ya = yb - 420; }
        site.rolar(lerp(ya, yb, p(tl, 0, 1.5, MEIO)));
        // depois do clique, aproxima até a foto ampliada ocupar a tela
        const z = p(tl, 2.3, 4.2, MEIO);
        const s = s0 * lerp(1, 1.36, z);
        const cxm = 1440 / 2, cym = 52 + 450;
        const x = W / 2 - cxm * s, y = H / 2 - cym * s + lerp(y0 + cym * s0 - H / 2, 0, z);
        pos(m, x, y, s);
        if (tl > 1.0 && tl < 2.4) {
          const pt = site.ponto(ITEM, 0.55, 0.5);
          const k = p(tl, 1.0, 1.75, MEIO);
          cur.style.left = lerp(W * 0.78, pt.x, k) + 'px';
          cur.style.top = lerp(H * 0.9, pt.y, k) + 'px';
          cur.style.opacity = (p(tl, 1.0, 1.3) * (1 - p(tl, 2.0, 2.3))).toFixed(3);
          cur.style.transform = `scale(${tl > 1.8 && tl < 1.95 ? 0.85 : 1})`;
        } else cur.style.opacity = 0;
        if (tl >= 1.85 && !clicou) { clicou = true; site.q(ITEM).click(); }
      },
    };
  });
}

/* 6 · mega hair: a foto se revela e as três etapas entram */
function megaHair(de, ate, cel = false) {
  return cena(de, ate, root => {
    bg(root, 'var(--papel)');
    if (cel) {
      const tt = titulo(root, ['Mega hair', '<em>que parece seu.</em>'], { tam: 100, alinhar: 'center', largura: W });
      pos(tt.el, 0, 280);
      const c = celular(root);
      const s = 1.36, cx = (W - 414 * s) / 2, cy = 560;
      let ya, yb;
      return {
        quadro(tl) {
          if (ya == null) { ya = c.site.topo('#mega-hair') - 40; yb = c.site.topo('.mh-pontos') - 380; }
          c.site.rolar(tl < 1.9 ? ya : lerp(ya, yb, p(tl, 1.9, 4.2, MEIO)));
          pos(c.c, cx, cy + (1 - p(tl, 0, 0.9)) * 120, s);
          c.c.style.opacity = p(tl, 0, 0.5).toFixed(3);
          tt.quadro(tl, 0.2);
        },
      };
    }
    const { m, site } = navegador(root);
    const s = 0.94;
    let ya, yb;
    return {
      quadro(tl) {
        if (ya == null) { ya = site.topo('#mega-hair') - 160; yb = site.topo('#mega-hair') + 60; }
        site.rolar(lerp(ya, yb, p(tl, 0, 3.4, MEIO)));
        // enquadramento mais fechado, subindo devagar
        pos(m, (W - 1440 * s) / 2, 70 - p(tl, 0, ate - de, t => t) * 50, s);
      },
    };
  });
}

/* 7 · Don Alexandre: retrato em P&B que ganha cor; a frase acende palavra por palavra */
function don(de, ate) {
  return cena(de, ate, root => {
    bg(root, '#221A16');
    const fw = 600, fh = 750, fx = 220, fy = (H - fh) / 2;
    const moldura = el('div', 'abs', root);
    Object.assign(moldura.style, { width: fw + 'px', height: fh + 'px', border: '1px solid #E7B7AE', borderRadius: '8px' });
    pos(moldura, fx + 22, fy + 22);
    const caixa = el('div', 'abs', root);
    Object.assign(caixa.style, { width: fw + 'px', height: fh + 'px', overflow: 'hidden', borderRadius: '8px' });
    pos(caixa, fx, fy);
    const foto = el('img', '', caixa);
    foto.src = '/img/don-alexandre.webp';
    Object.assign(foto.style, { width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 0', transformOrigin: '50% 60%' });
    const tx = fx + fw + 140, larg = W - tx - 150;
    const r = rotulo(root, '<b style="color:#E7B7AE">05</b> — Quem assina');
    r.style.color = 'rgba(243,236,226,.65)';
    pos(r, tx, fy + 40);
    const q = el('div', 'titulo abs', root);
    Object.assign(q.style, { fontSize: '96px', fontStyle: 'italic', fontWeight: 400, color: '#F3ECE2', width: larg + 'px', lineHeight: 1.04 });
    const palavras = '“Todo cabelo começa pelo seu rosto.”'.split(' ').map(w => el('span', '', q, w + ' '));
    pos(q, tx, fy + 100);
    const ass = el('div', 'abs', root, 'Don Alexandre');
    Object.assign(ass.style, { fontFamily: 'Assinatura', fontSize: '110px', color: '#E7B7AE', whiteSpace: 'nowrap', lineHeight: 1.3 });
    pos(ass, tx, fy + 470);
    const sub = rotulo(root, 'Visagista · 27 anos trabalhando com cor');
    sub.style.color = 'rgba(243,236,226,.65)';
    pos(sub, tx, fy + 640);
    return {
      quadro(tl) {
        const abre = p(tl, 0, 1.3);
        caixa.style.clipPath = `inset(${(100 * (1 - abre)).toFixed(2)}% 0 0 0 round 8px)`;
        moldura.style.opacity = p(tl, 0.8, 1.6).toFixed(3);
        foto.style.transform = `scale(${lerp(1.22, 1, p(tl, 0, 2.2)) * lerp(1, 1.05, p(tl, 2.2, ate - de, t => t))})`;
        const cor = p(tl, 2.6, 5.0, MEIO);
        foto.style.filter = `grayscale(${(1 - cor).toFixed(3)}) contrast(${lerp(1.05, 1, cor).toFixed(3)})`;
        fade(r, tl, 0.5, 0.8);
        palavras.forEach((w, i) => {
          const a = p(tl, 1.0 + i * 0.42, 1.6 + i * 0.42, MEIO);
          w.style.opacity = lerp(0.18, 1, a).toFixed(3);
        });
        q.style.opacity = p(tl, 0.4, 1.0).toFixed(3);
        ass.style.clipPath = `inset(-20% ${(100 * (1 - p(tl, 4.4, 5.8, MEIO))).toFixed(2)}% -20% 0)`;
        fade(sub, tl, 5.3, 0.8);
      },
    };
  });
}

/* 8 · avaliações: a nota contando, estrelas e cartões deslizando */
function avaliacoes(de, ate, cel = false) {
  return cena(de, ate, root => {
    bg(root, 'var(--creme)');
    if (cel) {
      const tt = titulo(root, ['Quem vem,', '<em>volta.</em>'], { tam: 118, alinhar: 'center', largura: W });
      pos(tt.el, 0, 280);
      const c = celular(root);
      c.site.css('.av-trilho{animation-duration:26s!important}');
      const s = 1.36, cx = (W - 414 * s) / 2, cy = 560;
      let ya, yb;
      return {
        quadro(tl) {
          if (ya == null) { yb = c.site.topo('#avaliacoes') - 20; ya = yb - 300; }
          c.site.rolar(lerp(ya, yb, p(tl, 0, 1.6, MEIO)));
          pos(c.c, cx, cy + (1 - p(tl, 0, 0.9)) * 120, s);
          c.c.style.opacity = p(tl, 0, 0.5).toFixed(3);
          tt.quadro(tl, 0.2);
        },
      };
    }
    const { m, site } = navegador(root);
    site.css('.av-trilho{animation-duration:24s!important}');
    const s = 0.86;
    let ya, yb;
    return {
      quadro(tl) {
        if (ya == null) { yb = site.topo('#avaliacoes') - 130; ya = yb - 320; }
        site.rolar(lerp(ya, yb, p(tl, 0, 1.5, MEIO)));
        pos(m, (W - 1440 * s) / 2, (H - 952 * s) / 2 + 30 - p(tl, 0, ate - de, t => t) * 40, s);
      },
    };
  });
}

/* 9 · tema escuro: uma cortina troca o site do claro para o escuro */
function temaEscuro(de, ate) {
  return cena(de, ate, root => {
    const claro = el('div', 'fundo', root); claro.style.background = 'var(--creme)';
    const escuro = el('div', 'fundo', root); escuro.style.background = '#15100E';
    const a = navegador(claro, { tema: 'claro' });
    const b = navegador(escuro, { tema: 'escuro' });
    const faixa = el('div', 'abs', root);
    Object.assign(faixa.style, { width: '120px', height: H + 'px', background: 'var(--vinho)' });
    const rA = rotulo(claro, 'Tema claro'), rB = rotulo(escuro, 'Tema escuro');
    rB.style.color = 'rgba(243,236,226,.7)';
    const s = 0.8, mx = (W - 1440 * s) / 2, my = (H - 952 * s) / 2 - 20;
    for (const r of [rA, rB]) { r.style.width = W + 'px'; r.style.textAlign = 'center'; r.style.top = (my + 952 * s + 40) + 'px'; }
    return {
      quadro(tl) {
        const y = lerp(0, 1300, p(tl, 0, ate - de, MEIO));
        a.site.rolar(y); b.site.rolar(y);
        pos(a.m, mx, my, s); pos(b.m, mx, my, s);
        // a cortina corre da esquerda para a direita; atrás dela, o tema escuro
        const k = p(tl, 1.0, 2.6, MEIO);
        const borda = lerp(-120, W + 120, k);
        escuro.style.clipPath = `inset(0 ${Math.max(0, W - borda)}px 0 0)`;
        faixa.style.transform = `translateX(${borda - 60}px)`;
        faixa.style.opacity = k > 0 && k < 1 ? 1 : 0;
      },
    };
  });
}

/* 10 · fecho: cortina vinho, "Vem.", o endereço e o logo completo */
function fecho(de, ate) {
  return cena(de, ate, root => {
    const cort = el('div', 'cortina', root); cort.style.background = 'var(--vinho)';
    const simbW = VERT ? 200 : 150;
    const sb = logo(root, { soSimbolo: true, largura: simbW });
    const sbH = simbW * 951 / 866;
    const vem = titulo(root, ['<em style="color:#F3ECE2">Vem.</em>'], { tam: VERT ? 300 : 260, alinhar: 'center', largura: W, cor: '#F3ECE2' });
    const url = el('div', 'abs', root, 'donlavie.com.br');
    Object.assign(url.style, { width: W + 'px', textAlign: 'center', font: `500 ${VERT ? 46 : 36}px/1 var(--sans)`, letterSpacing: '.04em', color: '#F3ECE2' });
    const bloco = VERT ? 1000 : 640, topo = (H - bloco) / 2;
    pos(sb.svg, (W - simbW) / 2, topo);
    pos(vem.el, 0, topo + sbH + (VERT ? 40 : 10));
    url.style.top = (topo + bloco - (VERT ? 60 : 40)) + 'px';
    const lw = VERT ? 640 : 760, lg = logo(root, { tipo: VERT ? 'vertical' : 'horizontal', largura: lw });
    const lh = VERT ? lw * 1608 / 1108 : lw * 961 / 2067;
    pos(lg.svg, (W - lw) / 2, (H - lh) / 2 - (VERT ? 70 : 40));
    const fim = el('div', 'rotulo abs', root, 'Sorocaba Shopping · donlavie.com.br');
    Object.assign(fim.style, { width: W + 'px', textAlign: 'center', color: 'rgba(243,236,226,.78)', fontSize: VERT ? '28px' : '18px', top: ((H + lh) / 2 + (VERT ? 10 : 30)) + 'px' });
    const troca = VERT ? 4.2 : 4.4;
    return {
      quadro(tl) {
        cort.style.transform = `translateY(${(100 * (1 - p(tl, 0, 0.7, MEIO))).toFixed(2)}%)`;
        const sai = p(tl, troca, troca + 0.6, MEIO);
        sb.quadro(tl, { a: 0.5, dur: 1.6 });
        sb.svg.style.opacity = 1 - sai;
        sb.svg.style.translate = `0 ${-30 * sai}px`;
        vem.quadro(tl, 1.3, troca);
        fade(url, tl, 2.1, 0.8, troca);
        const ent = troca + 0.5;
        lg.svg.style.opacity = p(tl, ent, ent + 0.6).toFixed(3);
        lg.quadro(tl, { a: ent, dur: 1.4, txt: ent + 0.5 });
        fade(fim, tl, ent + 1.2, 0.9);
      },
    };
  });
}

/* ---------- roteiro ---------- */
if (VERT) {
  // 15 compassos = 36 s
  abertura(0, T(2));
  primeiraDobraCel(T(2), T(4));
  servicos(T(4), T(8));
  megaHair(T(8), T(10), true);
  avaliacoes(T(10), T(12), true);
  fecho(T(12), T(15));
} else {
  // 25 compassos = 60 s
  abertura(0, T(2));
  primeiraDobra(T(2), T(4));
  salao(T(4), T(7));
  servicos(T(7), T(11));
  trabalhos(T(11), T(13));
  megaHair(T(13), T(15));
  don(T(15), T(18));
  avaliacoes(T(18), T(20));
  temaEscuro(T(20), T(22) + 0.8); // fica embaixo da cortina do fecho
  fecho(T(22), T(25));
}
const DURACAO = VERT ? T(15) : T(25);

/* ---------- API para o render ---------- */
window.comp = {
  W, H, FPS, DURACAO, total: Math.round(DURACAO * FPS),
  async pronto() {
    await document.fonts.load('400 40px Newsreader'); await document.fonts.load('italic 400 40px Newsreader');
    await document.fonts.load('500 20px Manrope'); await document.fonts.load('40px Assinatura');
    await carregaMarca();
    for (const c of cenas) { c.root.style.display = 'block'; await c.montar(); }
    await Promise.all(sites.map(s => s.pronto()));
    await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
    for (const c of cenas) c.root.style.display = 'none';
  },
  async quadro(i) {
    const t = i / FPS;
    for (const c of cenas) {
      const ativa = t >= c.de && t < c.ate;
      cssVal(c.root, 'display', ativa ? 'block' : 'none');
    }
    for (const c of cenas) if (t >= c.de && t < c.ate) c.quadro(t - c.de);
    await proximoQuadro();
    for (const s of sites) if (t >= s.desde) s.win.__vt.tick(1000 / FPS);
    await proximoQuadro();
    await proximoQuadro();
  },
};
