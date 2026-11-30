# Vídeo de apresentação do site

Gera os dois vídeos (16:9, 60 s e 9:16, 36 s) direto do site, quadro a quadro.

```sh
cd .. && VERCEL=1 npm run build      # o vídeo usa o site pronto em dist/
cd video && npm install
npm run trilha                       # trilha original em saida/*.wav
npm run 16x9 && npm run 9x16         # saida/donlavie-*.mp4 e saida/capa-*.png
node render.mjs 16x9 --previa 5,12.5 # só alguns quadros em saida/previa/, para conferir
```

Como funciona:
- `src/comp.html` + `src/comp.js`: a composição (mockups, títulos, cortinas, roteiro).
  Cada cena dura um número inteiro de compassos (2,4 s a 100 BPM), então os cortes caem no tempo da música.
- O site aparece de verdade, em iframes. `src/relogio.js` troca o relógio de cada iframe por um
  relógio virtual que só anda quando a composição manda; assim as animações do site
  (títulos, fotos, contagens, estrelas) saem iguais e lisas em todo quadro.
- `src/trilha.mjs`: trilha instrumental sintetizada aqui (piano elétrico + house lento),
  sem amostras de terceiros. Para usar uma faixa de banco de música licenciada, troque
  `saida/trilha-*.wav` por ela (mesma duração) antes de renderizar.
- Precisa do Google Chrome instalado e do ffmpeg.
