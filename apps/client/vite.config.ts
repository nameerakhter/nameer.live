import path from 'path'

import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { type Plugin, defineConfig } from 'vite'

import { PAGES, headOf, pageAt } from './src/pages'

export default defineConfig({
  plugins: [
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
    }),
    react(),
    tailwindcss(),
    pageHeads(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/scheduler/')
          ) {
            return 'react-vendor'
          }
          if (id.includes('node_modules/@tanstack/react-router')) {
            return 'router'
          }
        },
      },
    },
  },
})

function pageHeads(): Plugin {
  return {
    name: 'page-heads',
    enforce: 'post',
    transformIndexHtml: (html, { originalUrl = '/' }) =>
      html.replace('<!-- page-head -->', headOf(pageAt(originalUrl))),
    generateBundle(_, bundle) {
      const file = bundle['index.html']
      if (file?.type !== 'asset') throw new Error('index.html is missing')
      this.emitFile({
        type: 'asset',
        fileName: 'work/index.html',
        source: String(file.source).replace(
          headOf(PAGES.story),
          headOf(PAGES.work),
        ),
      })
    },
  }
}
