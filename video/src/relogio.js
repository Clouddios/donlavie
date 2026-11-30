// Relógio virtual, injetado em cada iframe do site antes de qualquer script.
// O tempo só anda quando a composição chama __vt.tick(ms): requestAnimationFrame,
// performance.now, Date.now e todas as animações CSS/WAAPI seguem esse relógio.
// Assim cada quadro do vídeo mostra exatamente o mesmo estado, por mais lenta que seja a captura.
(() => {
  if (window.top === window) return;
  let vt = 0;
  const data0 = Date.now();
  const RealDate = Date;
  performance.now = () => vt;
  Date.now = () => data0 + vt;
  let fila = new Map(), prox = 0;
  window.requestAnimationFrame = cb => { prox++; fila.set(prox, cb); return prox; };
  window.cancelAnimationFrame = id => { fila.delete(id); };

  const nasc = new WeakMap();
  const prender = a => {
    if (nasc.has(a)) return nasc.get(a);
    const n = { vt, ct: Number(a.currentTime) || 0 };
    nasc.set(a, n);
    try { a.pause(); } catch {}
    return n;
  };
  const sincronizar = avancar => {
    let lista;
    try { lista = document.getAnimations(); } catch { return; }
    for (const a of lista) {
      const n = prender(a);
      if (!avancar) continue;
      const fim = a.effect?.getComputedTiming().endTime ?? Infinity;
      const ct = n.ct + (vt - n.vt);
      try {
        if (Number.isFinite(fim) && ct >= fim) a.finish();
        else a.currentTime = ct;
      } catch {}
    }
  };
  const animar = Element.prototype.animate;
  Element.prototype.animate = function (...args) { const a = animar.apply(this, args); prender(a); return a; };
  // animações CSS nascem durante a renderização real; prende cada uma assim que aparece
  setInterval(() => sincronizar(false), 0);
  document.addEventListener('transitionrun', () => sincronizar(false), true);
  document.addEventListener('animationstart', () => sincronizar(false), true);

  // imagens preguiçosas carregam todas de uma vez (sem depender da rolagem)
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) {
    if (n.nodeType !== 1) continue;
    for (const im of [n, ...n.querySelectorAll('img')]) if (im.tagName === 'IMG' && im.loading === 'lazy') im.loading = 'eager';
  } }).observe(document, { childList: true, subtree: true });

  window.__vt = {
    get agora() { return vt; },
    tick(ms) {
      vt += ms;
      sincronizar(true);
      const cbs = [...fila.values()]; fila.clear();
      for (const cb of cbs) { try { cb(vt); } catch (e) { console.error(e); } }
      sincronizar(true);
    },
    async pronto() {
      await document.fonts.ready;
      await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(ok => { i.onload = i.onerror = ok; })));
    },
  };
})();
