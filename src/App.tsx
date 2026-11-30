import { MotionConfig } from 'motion/react';
import { PedidoProvider } from './pedido';
import { Hero, Nav } from './components/Topo';
import { Avaliacoes, BarraWa, Contato, Don, Duvidas, Fecho, MegaHair, Rodape, Salao, Servicos, Trabalhos } from './components/Secoes';

export default function App() {
  return (
    // reducedMotion="user": quem pede menos movimento no sistema vê a página parada e completa
    <MotionConfig reducedMotion="user">
      <PedidoProvider>
        <a className="pular" href="#main">Pular para o conteúdo</a>
        <Nav />
        <main id="main">
          <Hero />
          <Salao />
          <Servicos />
          <Trabalhos />
          <MegaHair />
          <Don />
          <Avaliacoes />
          <Duvidas />
          <Contato />
          <Fecho />
        </main>
        <Rodape />
        <BarraWa />
      </PedidoProvider>
    </MotionConfig>
  );
}
