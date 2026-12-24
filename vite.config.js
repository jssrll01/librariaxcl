import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const csp = "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'self'"

export default defineConfig({
  base: '/librariaxcl/',
  plugins: [react(), {
    name: 'csp',
    apply: 'build',
    transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' }]
  }]
})
