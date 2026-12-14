#!/usr/bin/env node
/* ============================================================================
   FORWINE · genera le pagine di collegamento forwine.app/go/<cantina>/<vino>
   ----------------------------------------------------------------------------
   Sono i link da usare FUORI dal sito (bio e storie Instagram, QR code,
   messaggi): contano il click in forma anonima e portano al sito della
   cantina con i parametri UTM. Leggono tutto da partner-link.js, quindi:
   - se cambia l'indirizzo del sito della cantina NON serve rigenerarle;
   - si rigenerano solo quando si aggiunge un vino o una cantina:
       node strumenti/genera-go.js
   Facoltativo: ?da=instagram, ?da=qr … per sapere da dove arriva il click
   (es. forwine.app/go/sesi/castellaro/?da=qr).
   ============================================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RADICE = path.join(__dirname, '..');
const ctx = { window: {}, console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(RADICE, 'partner-link.js'), 'utf8'), ctx);
const LINK = ctx.window.FORWINE_LINK;

const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function pagina(pid, P, chiave) {
  const titolo = chiave ? `${chiave.replace(/-/g, ' ').toUpperCase()} · ${P.nome}` : P.nome;
  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(titolo)} | FORWINE</title>
<link rel="icon" type="image/png" sizes="32x32" href="/img/logo-32.png">
<style>
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#FAF8F5;color:#292526;
       font:16px/1.6 Inter,system-ui,-apple-system,Segoe UI,Arial,sans-serif;text-align:center;padding:24px;box-sizing:border-box}
  .b{max-width:440px}.m{font:700 1.3rem Georgia,'Playfair Display',serif;letter-spacing:.14em;color:#5C162E;margin:0 0 18px}
  h1{font:600 1.35rem Georgia,'Playfair Display',serif;margin:0 0 10px}p{color:#625b5d;margin:0 0 18px}
  a.c{display:inline-block;padding:12px 18px;border-radius:8px;background:#5C162E;color:#fff;text-decoration:none;font-weight:700;
      letter-spacing:.06em;text-transform:uppercase;font-size:.82rem}a.s{color:#5C162E;font-size:.9rem}
</style>
</head>
<body>
<div class="b">
  <p class="m">FORWINE</p>
  <h1 id="t">Ti portiamo sul sito di ${esc(P.nome)}…</h1>
  <p id="d">Se la pagina non si apre da sola, usa il pulsante qui sotto.</p>
  <p><a class="c" id="vai" href="${esc(P.pagina || '/')}">Continua</a></p>
  <p id="alt"><a class="s" href="${esc(P.pagina || '/')}">Oppure guarda le etichette su FORWINE</a></p>
</div>
<script src="/partner-link.js"></script>
<script>
(function () {
  var L = window.FORWINE_LINK, P = ${JSON.stringify(pid)}, V = ${JSON.stringify(chiave)};
  var u = L && L.url(P, V);
  if (!u) {
    document.getElementById('t').textContent = 'Il sito di ${esc(P.nome).replace(/'/g, "\\'")} sarà collegato a breve';
    document.getElementById('d').textContent = 'Nel frattempo trovi tutte le etichette su FORWINE.';
    document.getElementById('vai').textContent = 'Vedi le etichette';
    document.getElementById('alt').style.display = 'none';
    return;
  }
  var da = '';
  try { da = (new URLSearchParams(location.search).get('da') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 20); } catch (e) {}
  document.getElementById('vai').href = u;
  L.registra(P, V, 'link-esterno' + (da ? '-' + da : ''));
  setTimeout(function () { location.replace(u); }, 120);
})();
</script>
</body>
</html>
`;
}

let n = 0;
for (const [pid, P] of Object.entries(LINK.conf.partner)) {
  const dir = path.join(RADICE, 'go', pid);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), pagina(pid, P, ''));
  n++;
  for (const k of Object.keys(P.vini || {})) {
    fs.mkdirSync(path.join(dir, k), { recursive: true });
    fs.writeFileSync(path.join(dir, k, 'index.html'), pagina(pid, P, k));
    n++;
  }
}
console.log(`Pagine /go generate: ${n}`);
