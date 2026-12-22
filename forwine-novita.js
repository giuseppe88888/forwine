/* Novità: home più corta, menu allineato, acquisto uguale ovunque, pagina cantine partner,
   riepilogo (solo questo dispositivo), condivisione della cantina, filtro prezzo nei risultati. */
(function () {
  'use strict';
  if (typeof viniDatabase === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var vino = function (n) { return viniDatabase.find(function (x) { return x.nome === n; }); };
  var leggi = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };

  /* ---------- home più corta: il resto si apre con un solo tasto ---------- */
  var sotto = document.querySelector('.fw-below');
  if (sotto) {
    var barra = el('div', 'nv-altro dna-section-wrapper');
    barra.innerHTML = '<button type="button" class="nv-btn nv-vuoto" aria-expanded="false">Domande, strumenti e altro su FORWINE</button>' +
      '<button type="button" class="nv-btn" data-nv="partner">Diventa cantina partner</button>';
    var faq = $('faq'), ultimo = faq && faq.nextElementSibling;
    (ultimo || faq || sotto).after(barra);
    var apre = barra.firstChild;
    window.nvApriTutto = function () { if (!document.documentElement.classList.contains('nv-tutto')) apre.click(); };
    apre.addEventListener('click', function () {
      var si = document.documentElement.classList.toggle('nv-tutto');
      apre.setAttribute('aria-expanded', si);
      apre.textContent = si ? 'Mostra meno' : 'Domande, strumenti e altro su FORWINE';
    });
  }

  /* ---------- pagine a tutto schermo ---------- */
  var aperta = null, prima = null;
  function chiudi() { if (!aperta) return; aperta.remove(); aperta = null; document.documentElement.classList.remove('dm-blocco'); if (prima && prima.focus) prima.focus(); }
  function pagina(titolo, html) {
    chiudi(); prima = document.activeElement;
    var p = el('div', 'nv-pagina');
    p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', titolo);
    p.innerHTML = '<div class="nv-foglio"><button type="button" class="nv-x" aria-label="Chiudi">&times;</button><h2>' + esc(titolo) + '</h2>' + html + '</div>';
    document.body.appendChild(p); document.documentElement.classList.add('dm-blocco'); aperta = p;
    p.querySelector('.nv-x').addEventListener('click', chiudi);
    p.querySelector('.nv-x').focus();
    return p;
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') chiudi(); });

  function diventaPartner() { if (window.fwTrack) window.fwTrack('apri_richiesta_partner');
    var campo = function (id, t, tipo, extra) { return '<label for="nv-' + id + '">' + t + '<input id="nv-' + id + '" name="' + id + '" type="' + tipo + '"' + (extra || '') + '></label>'; };
    var p = pagina('Diventa cantina partner',
      '<p>Le tue etichette compaiono tra i consigli di FORWINE, con una pagina della cantina e la scheda di ogni vino. La collaborazione è sempre dichiarata come tale.</p>' +
      '<form class="nv-form">' + campo('cantina', 'Nome della cantina', 'text', ' required') + campo('referente', 'Il tuo nome', 'text', ' required') +
      campo('email', 'Email', 'email', ' required') + campo('telefono', 'Telefono (facoltativo)', 'tel') +
      '<label for="nv-note">Parlaci dei tuoi vini<textarea id="nv-note" name="note" rows="4"></textarea></label>' +
      '<button type="submit" class="nv-btn">Prepara l’email</button><p class="nv-nota" role="status"></p></form>' +
      '<p><button type="button" class="nv-link" data-nv="riepilogo">Guarda il riepilogo che riceve una cantina</button></p>');
    p.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, riga = function (t, n) { return f.elements[n].value.trim() ? t + ': ' + f.elements[n].value.trim() : ''; };
      var corpo = [riga('Cantina', 'cantina'), riga('Referente', 'referente'), riga('Email', 'email'), riga('Telefono', 'telefono'), '', f.elements.note.value.trim()].filter(function (x, i) { return x || i === 4; }).join('\n');
      location.href = 'mailto:forwine.app@gmail.com?subject=' + encodeURIComponent('Cantina partner: ' + f.elements.cantina.value.trim()) + '&body=' + encodeURIComponent(corpo);
      p.querySelector('.nv-nota').textContent = 'Si apre il tuo programma di posta: controlla il testo e invia. Se non si apre, scrivi a forwine.app@gmail.com.';
    });
  }

  /* ---------- riepilogo: conta solo ciò che succede su questo dispositivo ---------- */
  function conta(nome, cosa) {
    var v = vino(nome); if (!v || !v.partner) return;
    var d = leggi('fw_riepilogo', {}); var r = d[nome] || (d[nome] = { c: v.partner, schede: 0, acquisti: 0 });
    r[cosa]++; try { localStorage.setItem('fw_riepilogo', JSON.stringify(d)); } catch (e) {}
  }
  function riepilogo() {
    var d = leggi('fw_riepilogo', {});
    var tabella = function (id, nome) {
      var righe = Object.keys(d).filter(function (k) { return d[k].c === id; }).map(function (k) { return '<tr><th scope="row">' + esc(k) + '</th><td>' + (d[k].schede | 0) + '</td><td>' + (d[k].acquisti | 0) + '</td></tr>'; }).join('');
      return '<h3>' + nome + '</h3>' + (righe ? '<table><thead><tr><th scope="col">Etichetta</th><th scope="col">Schede aperte</th><th scope="col">Clic su acquista</th></tr></thead><tbody>' + righe + '</tbody></table>'
        : '<p class="nv-nota">Ancora niente: apri una scheda tecnica o tocca «Acquista» su un vino di questa cantina.</p>');
    };
    pagina('Riepilogo per le cantine', '<p class="nv-avviso">Questo riepilogo conta solo i tocchi fatti su questo dispositivo, non quelli di tutti i visitatori.</p>' +
      tabella('poggio-al-pino', 'Poggio al Pino') + tabella('sesi', 'Cantina SeSì') + tabella('ca-matta', 'Cantina Cà Matta'));
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    var n = t.closest('[data-nv]');
    if (n) { if (n.dataset.nv === 'partner') diventaPartner(); else if (n.dataset.nv === 'riepilogo') riepilogo(); else if (n.dataset.nv === 'condividi') condividi(n); return; }
    var coll = t.closest('.fw-cantine a[href^="mailto:?subject=Proposta"], a.fwf-collab');
    var voce = t.closest('.mobile-nav-overlay a');
    if (!coll && voce && voce.textContent.indexOf('Sei una cantina') > -1) { coll = voce; var m = $('mobile-nav'); if (m) m.classList.remove('active'); }
    if (coll) { e.preventDefault(); e.stopPropagation(); diventaPartner(); return; }
    var s = t.closest('.dm-scheda-btn');
    if (s) { conta(s.dataset.vino, 'schede'); return; }
    var a = t.closest('.pap-buy, .fw-buy, .dm-sk-compra');
    if (a) {
      var card = a.closest('.pap-card, .fw-res, .dm-sk'), h = card && card.querySelector('h2, h3');
      if (h) conta(h.textContent.trim(), 'acquisti');
    }
  }, true);

  /* ---------- acquisto: stesse parole e stesso aspetto ovunque ---------- */
  function etichette() {
    [].forEach.call(document.querySelectorAll('a.ses-cta, .dm-sk-compra, a.fw-buy'), function (a) {
      var u = a.getAttribute('href') || '', nuovo = '';
      if (a.matches('a.ses-cta') || (a.matches('a.dm-sk-compra') && u.indexOf('amazon.') < 0)) {
        var vende = window.FORWINE_LINK && window.FORWINE_LINK.vendeOnline('sesi');
        nuovo = (vende ? 'Acquista' : 'Scopri') + ' sul sito della cantina';
        if (a.closest('#ses-head-cta')) return;
      } else if (u.indexOf('amazon.') > -1) nuovo = 'Acquista su Amazon';
      if (nuovo && a.textContent.trim() !== nuovo) {
        var i = a.querySelector('i'); a.textContent = nuovo; if (i) a.insertBefore(i, a.firstChild);
      }
    });
  }

  /* ---------- la mia cantina da condividere ---------- */
  function condividi(tasto) {
    var nomi = leggi('forwine_preferiti', []).filter(vino);
    if (!nomi.length) { tasto.textContent = 'Salva prima un vino col cuore'; return; }
    var link = location.href.split('#')[0] + '#cantina=' + encodeURIComponent(JSON.stringify(nomi.slice(0, 40)));
    var fatto = function () { tasto.textContent = 'Link copiato'; };
    if (navigator.share) navigator.share({ title: 'La mia cantina su FORWINE', url: link }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(link).then(fatto, function () { prompt('Copia il link', link); });
    else prompt('Copia il link', link);
  }
  function tastoCondividi() {
    var s = $('dm-armadio');
    if (!s || document.querySelector('[data-nv="condividi"]') || !leggi('forwine_preferiti', []).length) return;
    var b = el('button', 'nv-btn nv-vuoto nv-condividi', 'Condividi la mia cantina'); b.type = 'button'; b.dataset.nv = 'condividi'; b.addEventListener('click', function () { if (window.fwTrack) window.fwTrack('condividi_cantina'); });
    s.before(b);
  }
  function arrivata() {
    var m = location.hash.match(/^#cantina=(.+)$/); if (!m) return;
    var nomi; try { nomi = JSON.parse(decodeURIComponent(m[1])); } catch (e) { return; }
    if (!Array.isArray(nomi)) return;
    var righe = nomi.slice(0, 40).map(function (n) { return vino(String(n)); }).filter(Boolean).map(function (v) {
      return '<li><b>' + esc(v.nome) + '</b><span>' + (typeof v.prezzo === 'number' ? fwCirca(v) + esc(v.prezzo) + ' €' : '') + '</span>' +
        '<button type="button" class="dm-scheda-btn nv-link" data-vino="' + esc(v.nome) + '">Scheda tecnica</button></li>';
    }).join('');
    if (righe) pagina('Una cantina condivisa con te', '<ul class="nv-lista">' + righe + '</ul>');
    var sk = document.querySelector('.nv-pagina');
    if (sk) sk.addEventListener('click', function (e) { var b = e.target.closest('.dm-scheda-btn'); if (b && window.dmScheda) { chiudi(); window.dmScheda(b.dataset.vino); } });
  }

  /* ---------- filtro prezzo sui risultati ---------- */
  var FASCE = [['Tutti', 0, 1e9], ['Fino a 10 €', 0, 10], ['10-20 €', 10.01, 20], ['20-50 €', 20.01, 50], ['Oltre 50 €', 50.01, 1e9]];
  var fascia = 0, ultima = null, mio = false, genera = window.generaCards;
  if (typeof genera === 'function' && $('lista-vini')) {
    var filtri = el('li', 'nv-prezzi'); filtri.setAttribute('role', 'group'); filtri.setAttribute('aria-label', 'Filtra per prezzo');
    filtri.innerHTML = FASCE.map(function (f, i) { return '<button type="button" aria-pressed="' + !i + '">' + f[0] + '</button>'; }).join('');
    var vuoto = el('p', 'nv-nota nv-vuota', 'Nessun vino in questa fascia: prova un’altra fascia di prezzo.'); vuoto.hidden = true;
    var metti = function () {
      var lista = $('lista-vini'), barra = lista.querySelector('.fw-sbar');
      if (barra) barra.after(filtri); else lista.prepend(filtri);
      lista.after(vuoto);
    };
    var segna = function () { [].forEach.call(filtri.children, function (b, i) { b.setAttribute('aria-pressed', i === fascia); }); };
    window.generaCards = function (ris) {
      if (!mio) { ultima = [].slice.call(arguments); fascia = 0; segna(); vuoto.hidden = true; document.documentElement.classList.remove('nv-filtrato'); }
      var r = genera.apply(this, arguments); metti(); return r;
    };
    filtri.addEventListener('click', function (e) {
      var i = [].indexOf.call(filtri.children, e.target); if (i < 0 || !ultima) return;
      fascia = i; segna();
      var lista = (ultima[0] || []).filter(function (v) { return !i || (typeof v.prezzo === 'number' && v.prezzo >= FASCE[i][1] && v.prezzo <= FASCE[i][2]); });
      vuoto.hidden = !!lista.length;
      [].forEach.call($('lista-vini').children, function (c) { if (c !== filtri) c.hidden = !lista.length && !c.matches('.fw-sbar'); });
      document.documentElement.classList.toggle('nv-filtrato', !!i);
      if (lista.length) { mio = true; try { window.generaCards.apply(window, [lista].concat(ultima.slice(1))); } finally { mio = false; } }
    });
  }

  var giro = 0;
  new MutationObserver(function () { if (!giro) giro = setTimeout(function () { giro = 0; etichette(); tastoCondividi(); }, 150); })
    .observe(document.body, { childList: true, subtree: true });
  etichette(); arrivata();
})();
/* Separatori: al posto del puntino centrale «·» una virgola, come si scrive in una carta dei vini.
   Solo testo visibile, mai attributi, link o campi; gira quando la pagina è ferma. */
(function () {
  'use strict';
  var SALTA = /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|CODE|PRE|NOSCRIPT)$/;
  var coda = [], attesa = 0;
  var dopo = window.requestIdleCallback || function (f) { return setTimeout(f, 120); };
  function pulisci(radice) {
    if (!radice || radice.nodeType !== 1 || SALTA.test(radice.tagName)) return;
    var w = document.createTreeWalker(radice, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { return n.nodeValue.indexOf('\u00B7') > -1 && !SALTA.test(n.parentNode.tagName) ? 1 : 3; }
    }), n, lista = [];
    while ((n = w.nextNode())) lista.push(n);
    lista.forEach(function (t) {
      var x = t.nodeValue.replace(/\s*\u00B7\s*/g, ', ');
      if (!t.previousSibling) x = x.replace(/^, /, '');   /* dopo un grassetto o un link la virgola serve */
      if (!t.nextSibling) x = x.replace(/, $/, '');
      t.nodeValue = x;
    });
  }
  function svuota() { attesa = 0; var c = coda; coda = []; c.forEach(pulisci); }
  function metti(el) { coda.push(el); if (!attesa) attesa = dopo(svuota); }
  metti(document.body);
  new MutationObserver(function (m) {
    m.forEach(function (r) {
      if (r.type === 'characterData') { if (r.target.parentNode) metti(r.target.parentNode); return; }
      r.addedNodes.forEach(function (x) { metti(x.nodeType === 3 ? x.parentNode : x); });
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
