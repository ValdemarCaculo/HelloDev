import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// O GitHub Pages devolve 404.html para qualquer caminho que não existe.
// Uma cópia do index.html faz com que /HelloDev/cursos (por exemplo) abra a app.
const spaFallback = {
  name: 'spa-fallback-404',
  closeBundle() {
    const dist = path.resolve(import.meta.dirname, 'dist')
    if (fs.existsSync(path.join(dist, 'index.html'))) fs.copyFileSync(path.join(dist, 'index.html'), path.join(dist, '404.html'))
  },
}

export default defineConfig(({ command, isPreview }) => ({
  // Em produção a app vive em https://valdemarcaculo.github.io/HelloDev/
  base: command === 'build' || isPreview ? '/HelloDev/' : '/',
  plugins: [react(), tailwindcss(), spaFallback],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  server: { port: 5180 },
}))
