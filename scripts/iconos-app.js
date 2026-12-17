// Genera las imágenes base de la app nativa en assets/ a partir de public/favicon.svg.
// Luego: npx @capacitor/assets generate (crea todos los tamaños para iOS y Android).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const raiz = path.resolve(__dirname, '..');
const svg = fs.readFileSync(path.join(raiz, 'public/favicon.svg'), 'utf8');
const TINTA = '#17262f';
const fuente = fs.readFileSync(path.join(raiz, 'node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2')).toString('base64');
const css = `<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${fuente}) format('woff2');font-weight:100 900;font-stretch:62% 125%}</style>`;
const pieza = (lado, escala, fondo, extra = '') => `${css}<body style="margin:0;width:${lado}px;height:${lado}px;background:${fondo};display:grid;place-items:center">
  <div style="display:grid;justify-items:center;gap:${lado * 0.03}px">${svg.replace('<svg', `<svg width="${Math.round(lado * escala)}" height="${Math.round(lado * escala)}"`)}${extra}</div></body>`;
const nombre = (lado) => `<div style="font:850 ${lado * 0.045}px/1 A, sans-serif;font-stretch:125%;color:#fff;letter-spacing:-0.01em">Appriete</div>`;
(async () => {
  const b = await chromium.launch();
  const hacer = async (archivo, lado, html, transparente = false) => {
    const p = await b.newPage({ viewport: { width: lado, height: lado } });
    await p.setContent(html);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(raiz, 'assets', archivo), omitBackground: transparente });
    await p.close();
  };
  await hacer('icon-only.png', 1024, pieza(1024, 0.74, TINTA));
  await hacer('icon-foreground.png', 1024, pieza(1024, 0.5, 'transparent'), true);
  await hacer('icon-background.png', 1024, pieza(1024, 0, TINTA).replace(/<svg[\s\S]*<\/svg>/, ''));
  await hacer('splash.png', 2732, pieza(2732, 0.16, TINTA, nombre(2732)));
  await hacer('splash-dark.png', 2732, pieza(2732, 0.16, TINTA, nombre(2732)));
  await b.close();
})();
