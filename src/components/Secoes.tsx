import { AnimatePresence, motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { contato, diferenciais, don, duvidas, google, img, listar, megaHair, numeros, servicos, trabalhos } from '../data';
import { usePedido } from '../pedido';
import { BotaoWa, Cabecalho, Contagem, Estrelas, FotoRevela, Linhas, Magnetico, Prov, Revela, Seta, SUAVE } from './ui';

/* ---------- 01 O salão ---------- */
const PALAVRAS = [['Corte', 'Coloração', 'Mechas', 'Luzes', 'Visagismo'], ['Barba', 'Manicure', 'Pedicure', 'Sobrancelha', 'Mega hair']];
function Correndo({ p, palavras, de, ate }: { p: MotionValue<number>; palavras: string[]; de: string; ate: string }) {
  const x = useTransform(p, [0, 1], [de, ate]);
  return (
    <motion.p className="correndo" style={{ x }} aria-hidden="true">
      {[...palavras, ...palavras].map((w, i) => <span key={i} className={i % 2 ? 'vazado' : ''}>{w}<i>✦</i></span>)}
    </motion.p>
  );
}
export function Salao() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  return (
    <section className="sec" id="salao">
      <div className="wrap">
        <Cabecalho num="01" linhas={['Um salão inteiro', <em key="e">dentro do shopping.</em>]}>
          Para mulheres e homens, do corte de rotina à mudança completa. Cada área tem os seus profissionais, e todo atendimento segue a direção de visagismo de Don Alexandre.
        </Cabecalho>
      </div>
      <div className="correndo-caixa" ref={ref}>
        <Correndo p={scrollYProgress} palavras={PALAVRAS[0]} de="0%" ate="-30%" />
        <Correndo p={scrollYProgress} palavras={PALAVRAS[1]} de="-30%" ate="0%" />
      </div>
      <div className="wrap">
        <dl className="diferenciais">
          {diferenciais.map((d, i) => <Revela key={d.titulo} atraso={i * 0.08}><div><dt><span className="dif-n">{String(i + 1).padStart(2, '0')}</span>{d.titulo}</dt><dd>{d.texto}</dd></div></Revela>)}
        </dl>
        <ul className="numeros">
          {numeros.map((n, i) => (
            <Revela key={n.texto} atraso={i * 0.06}>
              <li><b><Contagem valor={n.valor} sufixo={n.sufixo} casas={n.casas} /></b><span>{n.texto}</span></li>
            </Revela>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- 02 Serviços ---------- */
export function Servicos() {
  const { escolhidos, alternar } = usePedido();
  return (
    <section className="sec sec--papel" id="servicos">
      <div className="wrap">
        <Cabecalho num="02" linhas={['Do corte à unha,', <em key="e">tudo aqui.</em>]}>
          Toque nas áreas para marcar o que você quer fazer. A mensagem do WhatsApp já sai com a sua lista.
        </Cabecalho>
        <ul className="servicos">
          {servicos.map((s, i) => {
            const on = escolhidos.includes(s.nome);
            return (
              <Revela key={s.nome} atraso={i * 0.05}>
                <li>
                  <button type="button" className={`servico${on ? ' servico--on' : ''}`} aria-pressed={on} onClick={() => alternar(s.nome)}>
                    <span className="servico-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    <span className="servico-nome">{s.nome}</span>
                    <span className="servico-texto">
                      {s.texto}
                      <span className="servico-itens">{s.itens.map(t => <span key={t}>{t}</span>)}</span>
                    </span>
                    <span className="servico-marca" aria-hidden="true">{on ? 'Marcado ✓' : 'Marcar +'}</span>
                  </button>
                </li>
              </Revela>
            );
          })}
        </ul>
        <div className="pedido" aria-live="polite">
          <p key={escolhidos.join()} className="troca">{escolhidos.length ? `Você escolheu: ${listar(escolhidos)}.` : 'Nenhum serviço marcado ainda.'}</p>
          <BotaoWa />
        </div>
      </div>
    </section>
  );
}

/* ---------- 03 Trabalhos ---------- */
export function Trabalhos() {
  const [aberto, setAberto] = useState<number | null>(null);
  const fechar = () => setAberto(null);
  useEffect(() => {
    if (aberto === null) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fechar();
      if (e.key === 'ArrowRight') setAberto(a => (a === null ? a : (a + 1) % trabalhos.length));
      if (e.key === 'ArrowLeft') setAberto(a => (a === null ? a : (a - 1 + trabalhos.length) % trabalhos.length));
    };
    addEventListener('keydown', tecla);
    document.documentElement.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', tecla); document.documentElement.style.overflow = ''; };
  }, [aberto]);
  const t = aberto === null ? null : trabalhos[aberto];
  return (
    <section className="sec" id="trabalhos">
      <div className="wrap">
        <Cabecalho num="03" linhas={['Antes, depois e o', 'caminho entre os dois.']}>
          Trabalhos feitos aqui no salão. Toque em uma foto para ampliar.
        </Cabecalho>
        <ul className="mural">
          {trabalhos.map((tr, i) => (
            <Revela key={tr.foto} atraso={(i % 4) * 0.07}>
              <li>
                <motion.button type="button" className="mural-item" onClick={() => setAberto(i)} whileHover={{ y: -8, rotate: i % 2 ? 1.2 : -1.2 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }} aria-label={`Ampliar: ${tr.rotulo}`}>
                  <motion.img layoutId={`trab-${i}`} src={img(tr.foto)} alt={tr.alt} loading="lazy" decoding="async" />
                  <b aria-hidden="true">{String(i + 1).padStart(2, '0')}</b>
                  <span>{tr.rotulo}</span>
                </motion.button>
              </li>
            </Revela>
          ))}
        </ul>
        <Revela><p className="mural-mais"><a className="link" href={contato.instagram[0].href} target="_blank" rel="noopener">Ver mais no Instagram <Seta /></a></p></Revela>
      </div>
      <AnimatePresence>
        {t && aberto !== null && (
          <motion.div className="luz" role="dialog" aria-modal="true" aria-label={t.rotulo} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={fechar}>
            <motion.img layoutId={`trab-${aberto}`} src={img(t.foto)} alt={t.alt} onClick={e => e.stopPropagation()} />
            <p>{String(aberto + 1).padStart(2, '0')} · {t.rotulo}</p>
            <button type="button" className="luz-x" onClick={fechar} aria-label="Fechar" autoFocus>×</button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ---------- 04 Mega hair (só de fita) ---------- */
export function MegaHair() {
  return (
    <section className="sec sec--papel" id="mega-hair">
      <div className="wrap">
        <Cabecalho num="04" linhas={['Mega hair', <em key="e">que parece seu.</em>]} />
        <div className="mh">
          <FotoRevela className="mh-foto" src={img(megaHair.foto)} alt="Cliente de costas com mega hair de fita, cabelo castanho liso e longo, no salão" largura={800} altura={1036} />
          <div className="mh-corpo">
            <Revela><p className="mh-texto">{megaHair.texto}</p></Revela>
            <ul className="mh-pontos">
              {megaHair.pontos.map((t, i) => (
                <Revela key={t.titulo} atraso={0.1 + i * 0.08}><li><span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><p><b>{t.titulo}</b>{t.texto}</p></li></Revela>
              ))}
            </ul>
            <Revela atraso={0.3}><p className="mh-acoes"><Prov quando={megaHair.provisorio} /> <a className="link" href={contato.instagram[1].href} target="_blank" rel="noopener">Ver o mega hair no Instagram <Seta /></a></p></Revela>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 05 Don Alexandre ---------- */
function Palavra({ children, p, de, ate }: { children: string; p: MotionValue<number>; de: number; ate: number }) {
  const opacity = useTransform(p, [de, ate], [0.22, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}
export function Don() {
  const ref = useRef<HTMLQuoteElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'start 35%'] });
  const palavras = `“${don.frase}”`.split(' ');
  return (
    <section className="sec don" id="don">
      <div className="don-fundo" aria-hidden="true">Don</div>
      <div className="wrap don-grid">
        <Revela className="retrato">
          <div className="retrato-foto"><img src={img('don-alexandre.webp')} alt="Don Alexandre trabalhando na bancada do salão" width={1000} height={1169} loading="lazy" decoding="async" /></div>
        </Revela>
        <div>
          <Revela><small className="sobre">05 · Quem assina <Prov quando={don.provisorio} /></small></Revela>
          <blockquote ref={ref}>
            {palavras.map((w, i) => <Palavra key={i} p={scrollYProgress} de={i / palavras.length} ate={(i + 1) / palavras.length}>{w}</Palavra>)}
          </blockquote>
          <Revela atraso={0.1}><p className="don-bio">{don.bio}</p></Revela>
          <Revela atraso={0.15}><div className="assina" aria-hidden="true">Don Alexandre</div></Revela>
          <ul className="don-fatos">
            {don.fatos.map((f, i) => <Revela key={f.valor} atraso={0.1 + i * 0.08}><li><b>{f.valor}</b><span>{f.texto}</span></li></Revela>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- 06 Avaliações do Google ---------- */
export function Avaliacoes() {
  const cartoes = (k: string) => (
    <div className="av-grupo" key={k} aria-hidden={k !== 'a'}>
      {google.avaliacoes.map(a => (
        <figure className="av" key={a.nome}>
          <Estrelas nota={5} tamanho={14} />
          <blockquote>“{a.texto}”</blockquote>
          <figcaption>{a.nome} <span>no Google</span></figcaption>
        </figure>
      ))}
    </div>
  );
  return (
    <section className="sec" id="avaliacoes">
      <div className="wrap av-topo">
        <Cabecalho num="06" linhas={['Quem vem,', <em key="e">volta.</em>]} />
        <Revela className="av-nota" atraso={0.1}>
          <b><Contagem valor={google.nota} casas={1} /></b>
          <div>
            <Estrelas nota={google.nota} tamanho={22} />
            <p><Contagem valor={google.total} /> avaliações no Google <Prov quando={google.provisorio} /></p>
            <a className="link" href={google.link} target="_blank" rel="noopener">Ver todas no Google <Seta /></a>
          </div>
        </Revela>
      </div>
      <div className="av-faixa">
        <div className="av-trilho">{cartoes('a')}{cartoes('b')}</div>
      </div>
    </section>
  );
}

/* ---------- 07 Dúvidas ---------- */
export function Duvidas() {
  const [aberta, setAberta] = useState<number | null>(0);
  return (
    <section className="sec sec--papel" id="duvidas">
      <div className="wrap duvidas-grid">
        <Cabecalho num="07" linhas={['Antes de', 'você perguntar.']} />
        <ul className="duvidas">
          {duvidas.map((d, i) => {
            const on = aberta === i;
            return (
              <li key={d.p} className={on ? 'on' : ''}>
                <h3><button type="button" aria-expanded={on} aria-controls={`duv-${i}`} onClick={() => setAberta(on ? null : i)}>
                  <span>{d.p} <Prov quando={d.provisorio} /></span><i aria-hidden="true" />
                </button></h3>
                <motion.div id={`duv-${i}`} initial={false} animate={{ height: on ? 'auto' : 0, opacity: on ? 1 : 0 }} transition={{ duration: 0.45, ease: SUAVE }} style={{ overflow: 'hidden' }} aria-hidden={!on}>
                  <p>{d.r}</p>
                </motion.div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------- 08 Contato ---------- */
export function Contato() {
  return (
    <section className="sec" id="contato">
      <div className="wrap">
        <Cabecalho num="08" linhas={['Onde a gente', 'se encontra.']} />
        <div className="contato-grid">
          <Revela className="contato-info">
            <div><h3>Endereço</h3><address>{contato.endereco}<br /><span>{contato.complemento}</span></address></div>
            <div><h3>Horário</h3><p>{contato.horario}<br /><span>{contato.fechado}</span></p></div>
            <div><h3>Telefones</h3><ul>{contato.telefones.map(t => <li key={t.href}><a href={t.href}>{t.numero}</a> <span>{t.tipo}</span></li>)}</ul></div>
            <div><h3>Instagram</h3><ul>{contato.instagram.map(i => <li key={i.href}><a href={i.href} target="_blank" rel="noopener">{i.nome}</a></li>)}</ul></div>
          </Revela>
          <Revela className="mapa" atraso={0.1}>
            <iframe src={contato.mapa} title="Localização do Don La Vie no Sorocaba Shopping" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          </Revela>
        </div>
      </div>
    </section>
  );
}

/* ---------- Fecho, rodapé e barra do celular ---------- */
export function Fecho() {
  return (
    <section className="fecho" id="agendar">
      <div className="wrap">
        <motion.img className="fecho-simbolo" src={img('simbolo-claro.png')} alt="" width={228} height={247} loading="lazy" decoding="async"
          initial={{ opacity: 0, y: 24, scale: 0.85 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease: SUAVE }} />
        <h2><Linhas linhas={['Vem.']} /></h2>
        <Revela atraso={0.2}><p>Seu horário começa numa mensagem. Sorocaba Shopping, de segunda a sábado, das 10h às 22h.</p></Revela>
        <Revela atraso={0.3}><Magnetico><BotaoWa claro grande /></Magnetico></Revela>
      </div>
    </section>
  );
}

export function Rodape() {
  return (
    <footer className="rodape">
      <div className="wrap rodape-in">
        <img className="rodape-logo" src={img('logo-claro.png')} alt="Don La Vie Visagismo" width={524} height={247} loading="lazy" decoding="async" />
        <div>{contato.instagram.slice(0, 2).map(i => <a key={i.href} href={i.href} target="_blank" rel="noopener">{i.nome}</a>)}</div>
        <p>© 2026 Don La Vie · Sorocaba/SP</p>
      </div>
    </footer>
  );
}

/** No celular, o botão de agendar fica fixo embaixo depois que o topo sai da tela. */
export function BarraWa() {
  const { link, rotulo } = usePedido();
  const [ver, setVer] = useState(false);
  useEffect(() => {
    const f = () => {
      const fim = document.documentElement.scrollHeight - innerHeight - 500;
      setVer(scrollY > innerHeight * 0.8 && scrollY < fim);
    };
    f();
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  return <a className={`barra${ver ? ' barra--ver' : ''}`} href={link} target="_blank" rel="noopener" tabIndex={ver ? 0 : -1}>{rotulo}</a>;
}
