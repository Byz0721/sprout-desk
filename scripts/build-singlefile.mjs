import fs from 'node:fs';
import path from 'node:path';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const rootDir = process.cwd();
const tmpOut = path.join(rootDir, 'dist-offline');
const releaseDir = path.join(rootDir, 'release');
const outFile = path.join(releaseDir, '青芽书桌.html');

// Build a clean IIFE bundle so file:// and Android content:// work in 100% of browsers
await build({
  root: rootDir,
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: tmpOut,
    emptyOutDir: true,
    sourcemap: false,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
        entryFileNames: 'bundle.js',
        assetFileNames: 'bundle.[ext]',
      },
    },
  },
});

let html = fs.readFileSync(path.join(tmpOut, 'index.html'), 'utf8');

// Inline SVG favicon as data URI
const iconSvgPath = path.join(tmpOut, 'icons', 'icon.svg');
if (fs.existsSync(iconSvgPath)) {
  const iconB64 = fs.readFileSync(iconSvgPath).toString('base64');
  const dataUri = `data:image/svg+xml;base64,${iconB64}`;
  html = html.replace(/\.\/icons\/icon\.svg/g, dataUri);
}

// Remove manifest link (not applicable for standalone local HTML)
html = html.replace(/\s*<link[^>]*rel="manifest"[^>]*>\s*/g, '\n');

// Inline CSS (use callback to avoid $-replacement pattern corruption)
const cssPath = path.join(tmpOut, 'bundle.css');
const css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';
html = html.replace(/<link[^>]*rel="stylesheet"[^>]*>/g, () => `<style>\n${css}\n</style>`);

// Remove original script tag from head/body and inject classic IIFE script at end of body
const jsPath = path.join(tmpOut, 'bundle.js');
const js = fs.readFileSync(jsPath, 'utf8').replace(/<\/script>/gi, '<\\/script>');
html = html.replace(/<script[^>]*src="[^"]*bundle\.js"[^>]*><\/script>/g, '');
html = html.replace('</body>', () => `<script>\n${js}\n</script>\n</body>`);

fs.mkdirSync(releaseDir, { recursive: true });
fs.writeFileSync(outFile, html, 'utf8');
fs.rmSync(tmpOut, { recursive: true, force: true });

const sizeKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`Generated standalone offline HTML: ${outFile} (${sizeKb} KB)`);
