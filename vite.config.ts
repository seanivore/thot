import { defineConfig } from 'vite'

// Thot is deliberately NOT a PWA: browser-first until real native shells ship.
// public/sw.js is a self-destroying service worker that unregisters any SW
// installed by the pre-v6 deployments — do not remove it until well after the
// production domain has served it (it is what frees previously-installed copies).
//
// THOT_DEMO=1 builds the portfolio demo. Only the Vercel project `thot` sets it.
// The demo is served under /markdown-editor/prototype/, written to the matching
// folder inside dist/ so the project serves that path as plain files, and titled
// "Markdown Editor". Unset, the build is unchanged: root base, dist/, title "Thot".
const DEMO_BASE = '/markdown-editor/prototype/'
const demo = process.env.THOT_DEMO === '1'

export default defineConfig({
  base: demo ? DEMO_BASE : '/',
  build: { outDir: demo ? `dist${DEMO_BASE}` : 'dist' },
  plugins: [
    {
      name: 'demo-title',
      transformIndexHtml: (html) =>
        demo ? html.replace('<title>Thot</title>', '<title>Markdown Editor</title>') : html,
    },
  ],
})
