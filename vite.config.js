import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Base path para GitHub Pages: muda automaticamente conforme variável de ambiente.
// - Em produção (build no GitHub Actions): usa /<repo>/  (definido em VITE_BASE)
// - Em dev local: usa /
// Para rodar localmente: `npm run dev`
// Para publicar em GitHub Pages: o workflow define VITE_BASE.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? (process.env.VITE_BASE || './') : '/',
  plugins: [react()],
}))
