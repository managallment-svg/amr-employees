import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';

const BUILD_ID = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14);

// The hosted File runtime provides these three helpers. Outside it they come from a small shim.
const shim = path.resolve(__dirname, 'src/lib/files-shim.tsx');

const EXTRA_ASSETS = [
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
];

function serviceWorker(): import('vite').Plugin {
  return {
    name: 'amr-service-worker',
    apply: 'build',
    generateBundle(_options, bundle) {
      const precache = new Set<string>(['./', './index.html', './manifest.webmanifest']);
      for (const name of Object.keys(bundle)) {
        if (/\.(js|css|woff2|png|svg)$/.test(name)) precache.add('./' + name);
      }
      for (const extra of EXTRA_ASSETS) precache.add('./' + extra);
      const template = fs.readFileSync(path.resolve(__dirname, 'sw-template.js'), 'utf8');
      const source = template
        .replace('__CACHE_VERSION__', BUILD_ID)
        .replace('__PRECACHE__', JSON.stringify([...precache], null, 2));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), serviceWorker()],
  resolve: { alias: { '@instinct/files': shim } },
  build: {
    outDir: 'docs',
    emptyOutDir: true,
    target: 'es2019',
  },
});
