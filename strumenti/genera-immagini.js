/* Genera le immagini di condivisione (1200×630) in img/og/: una per pagina e una per guida.
   Stile FORWINE: avorio, bordeaux e oro, titoli in Playfair Display, la foto del vigneto ad arco come nella home.
   Uso, dalla cartella del sito (serve Playwright):  node strumenti/genera-immagini.js
   Facoltativo: FW_FONT_DIR=/cartella/con/i/woff2 per usare i caratteri senza internet
   (playfair-display-latin-400-normal.woff2, playfair-display-latin-700-normal.woff2). */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'img', 'og');
fs.mkdirSync(OUT, { recursive: true });
const GUIDE = require('./guide-contenuti.js');

const IMMAGINI = [
  ['home', 'Il sommelier in tasca', 'Stasera cosa mangi? Ti diciamo cosa stappare.'],
  ['confronta', 'Confronta', 'Due vini, un confronto chiaro'],
  ['wine-dna', 'Wine DNA', 'Il tuo profilo di gusto, in sette domande'],
  ['tavola', 'La Tavola', 'Un vino per ogni portata, nel tuo budget'],
  ['cantina-poggio-al-pino', 'Cantina partner', 'Poggio al Pino: vini in terracotta da Cerreto Guidi'],
  ['cantina-ca-matta', 'Cantina partner', 'Cà Matta: vini biologici da Marano di Valpolicella'],
  ['cantina-sesi', 'Cantina partner', 'Cantina SeSì: vini biologici da Appignano del Tronto'],
  ['cantine-partner', 'Cantine partner', 'Le cantine che collaborano con FORWINE'],
  ['f-for-restaurant', 'F for Restaurant', 'La carta delle bevande, consigliata piatto per piatto'],
  ['ricerca', 'Cerca', 'Un vino per nome, piatto o aroma'],
  ['instagram', 'Da Instagram', 'Dici cosa mangi, ti diciamo cosa stappare'],
  ['chi-siamo', 'Chi siamo', 'Due studenti del Sud e una domanda: che vino apriamo stasera?'],
  ['guide', 'Guide agli abbinamenti', 'Che vino scegliere con ogni piatto'],
  ...GUIDE.map(g => ['guide-' + g.slug, 'Guida agli abbinamenti', g.h1])
];

const fontDir = process.env.FW_FONT_DIR;
const fontCss = fontDir
  ? [400, 700].map(w => `@font-face{font-family:'Playfair Display';font-weight:${w};src:url(data:font/woff2;base64,${
      fs.readFileSync(path.join(fontDir, `playfair-display-latin-${w}-normal.woff2`)).toString('base64')})}`).join('\n')
  : `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Inter:wght@600;700&display=block');`;
const foto = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(ROOT, 'img', 'vigneto-800.jpg')).toString('base64');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const pagina = (kicker, titolo) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${fontCss}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#FCFAF8;font-family:Inter,system-ui,sans-serif;display:flex;overflow:hidden}
.t{flex:1;padding:70px 40px 60px 80px;display:flex;flex-direction:column;justify-content:space-between;border-left:14px solid #722F37}
.logo{font-family:'Playfair Display',Georgia,serif;font-weight:700;font-size:34px;letter-spacing:6px;color:#722F37}
.k{font-size:20px;font-weight:700;letter-spacing:5px;text-transform:uppercase;color:#C5A059;margin-bottom:18px}
h1{font-family:'Playfair Display',Georgia,serif;font-weight:400;color:#2A2A2A;font-size:${titolo.length > 48 ? 50 : 58}px;line-height:1.15}
.u{font-size:22px;color:#757575;letter-spacing:1px}
.u b{color:#722F37}
.f{width:420px;padding:50px 60px 50px 0;display:flex;align-items:center}
.a{width:360px;height:500px;border-radius:999px 999px 18px 18px;overflow:hidden;outline:2px solid #C5A059;outline-offset:12px;background:#3A0D1B}
.a img{width:100%;height:100%;object-fit:cover;object-position:50% 35%}
</style></head><body>
<div class="t"><div class="logo">FORWINE</div><div><p class="k">${esc(kicker)}</p><h1>${esc(titolo)}</h1></div><p class="u"><b>forwine.app</b> · il sommelier digitale</p></div>
<div class="f"><div class="a"><img src="${foto}"></div></div>
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const [nome, kicker, titolo] of IMMAGINI) {
    await page.setContent(pagina(kicker, titolo), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT, nome + '.jpg'), type: 'jpeg', quality: 85 });
  }
  await browser.close();
  console.log('Fatto: ' + IMMAGINI.length + ' immagini in img/og/');
})();
