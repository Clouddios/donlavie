import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { google, img } from '../data';
import { usePedido } from '../pedido';
import { BotaoWa, Estrelas, Linhas, Seta, SUAVE } from './ui';

const LINKS = [['#salao', 'O salão'], ['#mega-hair', 'Mega hair'], ['#don', 'Don Alexandre'], ['#avaliacoes', 'Avaliações'], ['#contato', 'Contato']];

/** Alterna entre tema claro e escuro. A escolha fica salva no navegador;
 *  ?tema=escuro ou ?tema=claro no endereço força um deles (útil para mostrar ao cliente). */
function BotaoTema() {
  const [escuro, setEscuro] = useState(false);
  useEffect(() => { setEscuro(document.documentElement.dataset.theme === 'dark'); }, []);
  const trocar = () => {
    const novo = !escuro;
    setEscuro(novo);
    document.documentElement.dataset.theme = novo ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', novo ? '#15100E' : '#F3ECE2');
    try { localStorage.setItem('tema', novo ? 'escuro' : 'claro'); } catch { /* navegação privada */ }
  };
  return (
    <button type="button" className="tema-btn" onClick={trocar} aria-pressed={escuro} aria-label={escuro ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'} title={escuro ? 'Tema claro' : 'Tema escuro'}>
      {escuro ? (
        <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></svg>
      ) : (
        <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 14.2A8 8 0 0 1 9.8 4a8 8 0 1 0 10.2 10.2z" /></svg>
      )}
    </button>
  );
}

export function Nav() {
  const { link } = usePedido();
  const [rolou, setRolou] = useState(false);
  const [aberto, setAberto] = useState(false);
  useEffect(() => {
    const f = () => setRolou(scrollY > 30);
    f();
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);
  const { scrollYProgress } = useScroll();
  const progresso = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });
  return (
    <nav className={`nav${rolou ? ' nav--rolou' : ''}${aberto ? ' nav--aberto' : ''}`} aria-label="Principal">
      <div className="wrap nav-in">
        <a href="#inicio" className="marca" aria-label="Don La Vie, voltar ao início">
          <img className="marca-escura" src={img('logo-escuro.png')} alt="" width={524} height={247} />
          <img className="marca-clara" src={img('logo-claro.png')} alt="" width={524} height={247} />
        </a>
        <div className="nav-links" id="nav-links">
          {LINKS.map(([h, t]) => <a key={h} href={h} onClick={() => setAberto(false)}>{t}</a>)}
          <a className="nav-cta" href={link} target="_blank" rel="noopener">Agendar</a>
        </div>
        <div className="nav-dir">
          <BotaoTema />
          <button className="menu-btn" type="button" aria-expanded={aberto} aria-controls="nav-links" aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} onClick={() => setAberto(a => !a)}>
            <span /><span />
          </button>
        </div>
      </div>
      <motion.div className="progresso" style={{ scaleX: progresso }} aria-hidden="true" />
    </nav>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const yFoto = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const yPeq = useTransform(scrollYProgress, [0, 1], ['0%', '-34%']);
  const yTexto = useTransform(scrollYProgress, [0, 1], ['0%', '-10%']);
  return (
    <header className="hero" id="inicio" ref={ref}>
      <div className="wrap">
        <motion.div className="edicao" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.5 }}>
          <span>Sorocaba Shopping</span><span className="so-desk">Cabelo · Barba · Unhas · Mega hair</span><span>Seg a sáb · 10h às 22h</span>
        </motion.div>
        <div className="hero-grid">
          <motion.div className="hero-texto" style={{ y: yTexto }}>
            <h1><Linhas aoCarregar atraso={0.1} linhas={['Salão de', 'beleza no', <em key="e">Sorocaba Shopping.</em>]} /></h1>
            <motion.p className="lede" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.55, ease: SUAVE }}>
              Corte, cor, mega hair, barbearia e manicure com direção de visagismo de Don Alexandre. De segunda a sábado, das 10h às 22h.
            </motion.p>
            <motion.div className="acoes" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.68, ease: SUAVE }}>
              <BotaoWa />
              <a className="link" href="#servicos">Ver os serviços <Seta /></a>
            </motion.div>
          </motion.div>
          <div className="colagem">
            <motion.div className="colagem-grande" initial={{ clipPath: 'inset(0 0 100% 0 round 6px)' }} animate={{ clipPath: 'inset(0 0 0% 0 round 6px)' }} transition={{ duration: 1.3, delay: 0.1, ease: SUAVE }}>
              <motion.img style={{ y: yFoto }} initial={{ scale: 1.3 }} animate={{ scale: 1 }} transition={{ duration: 2, delay: 0.1, ease: SUAVE }} src={img('salao-frente.webp')} alt="Fachada do Don La Vie no Sorocaba Shopping, com o letreiro e a bancada de espelhos redondos iluminados" width={960} height={682} fetchPriority="high" />
            </motion.div>
            <motion.div className="colagem-pequena" style={{ y: yPeq }} initial={{ opacity: 0, rotate: 12, scale: 0.8 }} animate={{ opacity: 1, rotate: 4, scale: 1 }} transition={{ duration: 0.9, delay: 0.85, ease: SUAVE }} whileHover={{ rotate: 0, scale: 1.05 }}>
              <img src={img('salao-interior.webp')} alt="Interior do salão, com as estações de cabelo e os espelhos iluminados" width={425} height={680} />
            </motion.div>
            <motion.a className="nota-google" href={google.link} target="_blank" rel="noopener" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1, ease: SUAVE }} whileHover={{ y: -4 }}>
              <b>{google.nota.toLocaleString('pt-BR')}</b>
              <span><Estrelas nota={google.nota} tamanho={15} /><small>{google.total} avaliações no Google</small></span>
            </motion.a>
            <motion.div className="selo-pos" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 1.15, ease: SUAVE }}>
              <svg className="selo" viewBox="0 0 120 120" aria-hidden="true">
                <defs><path id="selo-c" d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" /></defs>
                <text fontSize="11" fontWeight="700"><textPath href="#selo-c" textLength="264" lengthAdjust="spacing">AGENDE PELO WHATSAPP ✦ AGENDE PELO WHATSAPP ✦</textPath></text>
              </svg>
              <span className="selo-oi" aria-hidden="true">oi!</span>
            </motion.div>
          </div>
        </div>
      </div>
    </header>
  );
}
