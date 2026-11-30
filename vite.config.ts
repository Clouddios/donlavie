import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// O mesmo código publica em dois lugares:
// - GitHub Pages: https://clouddios.github.io/donlavie/ (o site mora em /donlavie/)
// - Vercel: na raiz do domínio. O Vercel define VERCEL=1 no build, e aí a base vira '/'.
// BASE no ambiente força outro caminho, se precisar.
export default defineConfig({
  base: process.env.BASE ?? (process.env.VERCEL ? '/' : '/donlavie/'),
  plugins: [react()],
});
