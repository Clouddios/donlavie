// Trilha original, sintetizada aqui mesmo (sem amostras de terceiros, então sem licença a pagar).
// Piano elétrico suave + house lento a 100 BPM. Um compasso = 2,4 s; as cenas do vídeo cortam no compasso.
// uso: node src/trilha.mjs <compassos> <saida.wav>
import { writeFile } from 'node:fs/promises';

const SR = 48000, BPM = 100, BEAT = 60 / BPM, BAR = BEAT * 4;
const hz = m => 440 * 2 ** ((m - 69) / 12);

export function trilha(compassos) {
  const dur = compassos * BAR + 2.5; // rabo de reverb
  const N = Math.ceil(dur * SR);
  const piano = [new Float32Array(N), new Float32Array(N)];
  const seco = [new Float32Array(N), new Float32Array(N)];
  let semente = 7;
  const rnd = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);

  // Fmaj9 – Em7 – Dm9 – Cmaj7/G (IV–iii–ii–I), voicings fechados no meio do teclado
  const acordes = [
    { baixo: 41, notas: [57, 60, 64, 67], alto: [72, 76, 79, 81] },
    { baixo: 40, notas: [55, 59, 62, 64], alto: [71, 74, 76, 79] },
    { baixo: 38, notas: [57, 60, 62, 65], alto: [69, 72, 76, 77] },
    { baixo: 43, notas: [55, 59, 64, 67], alto: [71, 72, 76, 79] },
  ];
  const ultimo = compassos - 1;
  const fimBateria = compassos - 3; // dois últimos compassos: só piano
  const respiro = compassos >= 20 ? [compassos - 5, compassos - 4] : []; // pausa da bateria (tema escuro)

  function nota(m, t0, vel, len, pan = 0, buf = piano) {
    const f = hz(m), i0 = Math.floor(t0 * SR), n = Math.min(N - i0, Math.floor((len + 1.8) * SR));
    const gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4);
    const solta = len * SR;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      let s = 0;
      for (let k = 1; k <= 6; k++) {
        const fk = f * k * (1 + 0.0004 * k * k);
        s += Math.sin(2 * Math.PI * fk * t + k) * Math.exp(-t * (0.9 + 0.9 * k)) / k ** 1.6;
      }
      // tine do piano elétrico: um toque metálico curto
      s += 0.18 * Math.sin(2 * Math.PI * f * 7.1 * t) * Math.exp(-t * 28);
      const ataque = Math.min(1, i / (0.004 * SR));
      const sol = i > solta ? Math.exp(-(i - solta) / (0.25 * SR)) : 1;
      const v = s * vel * ataque * sol * 0.16;
      buf[0][i0 + i] += v * gl; buf[1][i0 + i] += v * gr;
    }
  }
  function bumbo(t0, vel) {
    const i0 = Math.floor(t0 * SR), n = Math.floor(0.45 * SR);
    let fase = 0;
    for (let i = 0; i < n && i0 + i < N; i++) {
      const t = i / SR, f = 48 + 70 * Math.exp(-t * 32);
      fase += 2 * Math.PI * f / SR;
      const v = Math.sin(fase) * Math.exp(-t * 7.5) * vel * 0.55;
      seco[0][i0 + i] += v; seco[1][i0 + i] += v;
    }
  }
  function ruido(t0, vel, decai, pan, corte, len = 0.25) {
    const i0 = Math.floor(t0 * SR), n = Math.floor(len * SR);
    let lp = 0, ant = 0;
    const gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4);
    for (let i = 0; i < n && i0 + i < N; i++) {
      const x = rnd() * 2 - 1;
      lp += corte * (x - lp);           // passa-baixa
      const hp = lp - ant; ant = lp;     // e um passa-alta: fica só o "chiado" do meio
      const v = hp * Math.exp(-i / SR * decai) * vel;
      seco[0][i0 + i] += v * gl; seco[1][i0 + i] += v * gr;
    }
  }
  function baixo(m, t0, len, vel) {
    const f = hz(m), i0 = Math.floor(t0 * SR), n = Math.floor((len + 0.15) * SR);
    for (let i = 0; i < n && i0 + i < N; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.012) * (t > len ? Math.exp(-(t - len) * 25) : Math.exp(-t * 1.2));
      const v = (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(4 * Math.PI * f * t)) * env * vel * 0.32;
      seco[0][i0 + i] += v; seco[1][i0 + i] += v;
    }
  }

  // arpejo do piano: colcheias espaçadas, com pequenas variações de tempo e força
  const desenho = [[0, 0], [1.5, 2], [2.5, 1], [3.5, 3]];
  for (let c = 0; c < compassos; c++) {
    const a = acordes[c % 4], t = c * BAR;
    const fim = c === ultimo;
    const vel0 = c < 2 ? 0.75 : 0.9;
    a.notas.forEach((m, j) => nota(m, t + j * 0.012, vel0 * 0.8, fim ? 3.5 : BAR * 0.95, (j - 1.5) * 0.25));
    if (fim) { nota(a.baixo + 12, t, 0.7, 3.5, 0); nota(a.alto[3], t + 0.3, 0.5, 3, 0.3); continue; }
    if (c >= 1) for (const [b, k] of desenho) nota(a.alto[k], t + b * BEAT + (rnd() - 0.5) * 0.01, 0.42 + rnd() * 0.12, BEAT * 0.9, k % 2 ? 0.45 : -0.45);
    if (c >= 2 && c < fimBateria) {
      baixo(a.baixo, t, BEAT * 1.4, 0.9);
      baixo(a.baixo, t + 2.5 * BEAT, BEAT * 0.9, 0.7);
      baixo(a.baixo + 12, t + 3.5 * BEAT, BEAT * 0.4, 0.45);
    }
    if (c >= 2 && c < fimBateria) {
      const pausa = respiro.includes(c);
      for (let b = 0; b < 4; b++) {
        if (!pausa) bumbo(t + b * BEAT, c < 4 ? 0.6 : 0.85);
        ruido(t + (b + 0.5) * BEAT, 0.32, 38, 0.2, 0.9, 0.12);       // chimbal no contratempo
        if (!pausa) ruido(t + (b + 0.25) * BEAT, 0.08, 70, -0.4, 0.95, 0.06);
        if (!pausa) ruido(t + (b + 0.75) * BEAT, 0.08, 70, 0.4, 0.95, 0.06);
        if (!pausa && b % 2 === 1 && c >= 4) ruido(t + b * BEAT, 0.42, 16, 0, 0.35, 0.3); // palma suave
      }
    }
  }

  // reverb de Schroeder no piano
  const reverb = src => {
    const out = new Float32Array(N);
    for (const [d, g] of [[1557, 0.84], [1617, 0.83], [1491, 0.85], [1422, 0.84], [1277, 0.83], [1356, 0.84]]) {
      const buf = new Float32Array(d); let p = 0, lp = 0;
      for (let i = 0; i < N; i++) { const y = buf[p]; lp = y * 0.6 + lp * 0.4; buf[p] = src[i] + lp * g; p = (p + 1) % d; out[i] += y / 6; }
    }
    for (const d of [225, 556]) {
      const buf = new Float32Array(d); let p = 0;
      for (let i = 0; i < N; i++) { const b = buf[p], x = out[i], y = -x * 0.5 + b; buf[p] = x + b * 0.5; out[i] = y; p = (p + 1) % d; }
    }
    return out;
  };
  const rl = reverb(piano[0]), rr = reverb(piano[1]);
  const L = new Float32Array(N), R = new Float32Array(N);
  const fimS = compassos * BAR;
  let pico = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    let g = Math.min(1, t / 0.6);
    if (t > fimS - 1.2) g *= Math.max(0, (fimS + 0.4 - t) / 1.6);
    L[i] = (piano[0][i] + rl[i] * 0.55 + seco[0][i]) * g;
    R[i] = (piano[1][i] + rr[i] * 0.55 + seco[1][i]) * g;
    pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i]));
  }
  // normaliza e limita de leve
  const n2 = Math.floor(fimS * SR);
  const buf = Buffer.alloc(44 + n2 * 4);
  const lim = x => Math.tanh(x * 1.1) / Math.tanh(1.1);
  for (let i = 0; i < n2; i++) {
    buf.writeInt16LE(Math.round(lim(L[i] / pico * 0.92) * 32000), 44 + i * 4);
    buf.writeInt16LE(Math.round(lim(R[i] / pico * 0.92) * 32000), 46 + i * 4);
  }
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n2 * 4, 4); buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n2 * 4, 40);
  return buf;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [c, saida] = process.argv.slice(2);
  await writeFile(saida, trilha(Number(c)));
  console.log('trilha:', saida);
}
