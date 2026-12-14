/*
  FORWINE · funzioni aggiunte l'8 dicembre 2026 (analisi UX / SEO / conversioni)
  Si carica dopo tutti gli altri script e si appoggia alle funzioni già presenti
  (apriConfronto, apriTavola, salva, generaCards, eseguiConfronto, ...), come fanno
  gli altri blocchi del sito. Nessun dato inventato: usa solo database e schede esistenti.

  1. Pagine con URL propria (forwine.app/confronta, /wine-dna, /tavola, ...) con title,
     description, canonical e Open Graph propri
  2. Landing per chi arriva da Instagram (forwine.app/instagram)
  3. Wizard: riepilogo delle scelte, pulsante «Indietro», modifica di una scelta senza ricominciare
  4. Ricerca: ordinamento e filtro per tipologia
  5. Confronto: verdetto esplicito
  6. Amazon: link alla scheda esatta quando c'è (amazon-link.js), altrimenti «Cerca su Amazon»
  7. Wine DNA: invito a salvare il profilo con la propria email (account gratuito)
  8. Cantina partner: prezzi per privati o per HO.RE.CA.
  9. Pagina «Chi sono» (si apre solo quando è completata)
*/
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var track = function (n, p) { try { if (window.fwTrack) window.fwTrack(n, p || {}); } catch (e) {} };
  var nascondi = function (id) { var e = $(id); if (e) e.style.display = 'none'; };
  var DB = (typeof viniDatabase !== 'undefined') ? viniDatabase : [];
  var BY = {}; DB.forEach(function (v) { BY[v.nome] = v; });
  var eur = function (n) { return (Math.round(n * 100) / 100).toFixed(2).replace('.', ',').replace(',00', '') + ' €'; };
  // Prezzo confrontabile in tutto il sito: i vini della cantina partner hanno un listino IVA esclusa
  var prezzoPubblico = function (v) {
    if (!v || typeof v.prezzo !== 'number') return null;
    if (typeof v.prezzoPubblico === 'number') return v.prezzoPubblico;
    return v.partner ? Math.round(v.prezzo * 122) / 100 : v.prezzo;
  };

  var IG_URL = 'https://www.instagram.com/forwine.app/';
  var ORIGINE = 'https://forwine.app';

  /* =====================================================================
     1. PAGINE CON URL PROPRIA
     ===================================================================== */
  var metaEl = function (sel) { return document.querySelector(sel); };
  var HOME = {
    title: document.title,
    desc: (metaEl('meta[name="description"]') || {}).content || '',
    ogTitle: (metaEl('meta[property="og:title"]') || {}).content || document.title,
    ogDesc: (metaEl('meta[property="og:description"]') || {}).content || ''
  };
  var PAGINE = {
    '/confronta': {
      apri: 'apriConfronto',
      title: 'Confronta due o tre vini: quale scegliere per il tuo piatto | FORWINE',
      desc: 'Affianca due o tre vini e scopri quale scegliere: prezzo, aromi, abbinamenti e un verdetto chiaro su quale bottiglia aprire.'
    },
    '/wine-dna': {
      apri: 'apriWineDNA',
      title: 'Wine DNA: scopri il tuo profilo di gusto in 7 domande | FORWINE',
      desc: 'Rispondi a 7 domande e scopri il tuo profilo enologico: i tratti del tuo gusto e i vini più compatibili con te.'
    },
    '/tavola': {
      apri: 'apriTavola',
      title: 'Pianifica i vini per la tua cena: un vino per ogni portata | FORWINE',
      desc: 'Indica menu, ospiti e budget: FORWINE sceglie un vino per ogni portata, calcola quante bottiglie servono e il costo stimato.'
    },
    '/cantina-poggio-al-pino': {
      apri: 'apriPoggioAlPino',
      title: 'Cantina Poggio al Pino: i vini in terracotta di Cerreto Guidi | FORWINE',
      desc: 'Le etichette di Cantina Poggio al Pino, cantina partner di FORWINE: schede tecniche, prezzi e richiesta diretta alla cantina, anche per una sola bottiglia.'
    },
    '/cantine-partner': {
      apri: 'apriCantinePartner',
      title: 'Cantine partner: Poggio al Pino e Cantina SeSì | FORWINE',
      desc: 'Le cantine partner di FORWINE: Cantina Poggio al Pino (Toscana) e Cantina SeSì (Marche), con le loro etichette, schede tecniche e come acquistarle.'
    },
    '/cantina-sesi': {
      apri: 'apriCantinaSesi',
      title: 'Cantina SeSì: i vini biologici di Appignano del Tronto | FORWINE',
      desc: 'Le etichette di Cantina SeSì, cantina partner di FORWINE: Offida Rosso e Offida Pecorino DOCG, Rosso Piceno, Passerina, schede tecniche, prezzi indicativi e collegamento al sito ufficiale della cantina.'
    },
    '/f-for-restaurant': {
      apri: 'apriFForRestaurant',
      title: 'F for Restaurant: abbinamenti vino al tavolo con un QR code | FORWINE',
      desc: 'F for Restaurant porta al tavolo gli abbinamenti tra i piatti della tua carta e le bevande, con un QR code. Piani, prezzi e domande frequenti.'
    },
    '/ricerca': {
      apri: 'fwApriRicerca',
      canon: '/', // la ricerca mostra la home con il campo di ricerca: per Google la pagina di riferimento è la home
      title: 'Cerca un vino per nome, piatto o aroma | FORWINE',
      desc: 'Cerca tra i vini del database FORWINE per nome, piatto, regione o aroma, e ordina i risultati per prezzo, valutazione o tipologia.'
    },
    '/instagram': {
      apri: 'fwApriInstagram',
      title: 'Arrivi da Instagram? Trova il vino giusto in 3 click | FORWINE',
      desc: 'Lo stesso sommelier dei reel di @forwine.app: dici cosa mangi, l\u2019occasione e il budget e FORWINE ti dice cosa stappare. Gratis, senza registrazione.'
    },
    '/chi-siamo': {
      apri: 'fwApriChiSono',
      title: 'Chi siamo: due studenti e un sommelier tascabile | FORWINE',
      desc: 'Chi c\u2019è dietro FORWINE: due studenti di Economia e di Viticoltura ed Enologia a Piacenza, uno calabrese e uno pugliese.'
    }
  };

  function impostaMeta(path) {
    var p = PAGINE[path];
    var t = p ? p.title : HOME.title, d = p ? p.desc : HOME.desc;
    var url = ORIGINE + (p ? path : '/');
    var canon = ORIGINE + (p ? (p.canon || path) : '/');
    // Immagine di condivisione propria per ogni pagina (file in /img/og/, generati da strumenti/genera-immagini.js)
    var og = ORIGINE + '/img/og/' + (p ? path.slice(1) : 'home') + '.jpg';
    document.title = t;
    var set = function (sel, attr, val) { var e = metaEl(sel); if (e) e.setAttribute(attr, val); };
    set('meta[name="description"]', 'content', d);
    set('link[rel="canonical"]', 'href', canon);
    set('meta[property="og:url"]', 'content', url);
    set('meta[property="og:image"]', 'content', og);
    set('meta[property="og:title"]', 'content', p ? t : HOME.ogTitle);
    set('meta[property="og:description"]', 'content', p ? d : HOME.ogDesc);
  }

  var silenzioso = false; // true mentre si apre una pagina a partire dall'URL (niente nuova voce nella cronologia)
  function vaiA(path, query) {
    if (silenzioso) { impostaMeta(path); return; }
    var dest = path + (query || '');
    try {
      if (location.pathname + location.search !== dest) history.pushState({ fw: path }, '', dest);
    } catch (e) {}
    impostaMeta(path);
  }

  // Pagine che riusano la home: ricerca (con ?q=) e landing Instagram
  var paramQ = function () { try { return new URLSearchParams(location.search).get('q') || ''; } catch (e) { return ''; } };
  var altraSezioneAperta = function () {
    return ['sezione-confronta', 'sezione-tavola', 'sezione-f-restaurant', 'sezione-poggio', 'sezione-sesi', 'sezione-cantine', 'sezione-chi-sono', 'risultati', 'fw-gusto', 'sezione-profilo']
      .some(function (id) { var e = $(id); return e && e.style.display === 'block'; });
  };
  window.fwApriRicerca = function (q) {
    q = typeof q === 'string' ? q : paramQ();
    if (altraSezioneAperta() && typeof window.tornaAllaHome === 'function') window.tornaAllaHome();
    var i = $('ricerca-libera'); if (!i) return;
    if (q) { i.value = q; if (window.nascondiExtra) window.nascondiExtra(); window.cercaTestoLibero(); }
    else { i.scrollIntoView({ block: 'center' }); try { i.focus({ preventScroll: true }); } catch (e) {} }
  };
  window.fwApriInstagram = function () {
    if (altraSezioneAperta() && typeof window.tornaAllaHome === 'function') window.tornaAllaHome();
    if (window.fwBenvenutoIg) window.fwBenvenutoIg();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Ogni pagina aggiorna l'indirizzo quando viene aperta (dal menu, dal footer o da un link)
  var originali = {};
  Object.keys(PAGINE).forEach(function (path) {
    var nome = PAGINE[path].apri;
    var f = window[nome];
    if (typeof f !== 'function' && nome !== 'fwApriChiSono') return;
    originali[path] = f;
    window[nome] = function () {
      var r = (originali[path] || window['_' + nome]).apply(this, arguments);
      if (r === false) return r;
      if (path === '/ricerca') { var q = ($('ricerca-libera') || {}).value || ''; vaiA(path, q ? '?q=' + encodeURIComponent(q.trim()) : ''); }
      else vaiA(path);
      return r;
    };
  });

  // Tornare alla home o aprire viste senza pagina propria riporta l'indirizzo su «/»
  function allaRadice() {
    if (silenzioso) return;
    if (PAGINE[location.pathname] || location.pathname === '/index.html') {
      try { history.pushState({ fw: '/' }, '', '/' + location.search); } catch (e) {}
    }
    impostaMeta('/');
  }
  ['tornaAllaHome', 'apriConsigli', 'apriMieiVini', 'mostraCantinaPulita', 'apriDashboardProfilo', 'chiudiWineDNA'].forEach(function (nome) {
    var f = window[nome];
    if (typeof f !== 'function') return;
    window[nome] = function () {
      var r = f.apply(this, arguments);
      if (nome !== 'chiudiWineDNA' || location.pathname === '/wine-dna') allaRadice();
      return r;
    };
  });

  function apriDaIndirizzo() {
    var path = location.pathname.replace(/\/+$/, '').replace(/\.html$/, '') || '/';
    if (path === '/index') path = '/index.html';
    var p = PAGINE[path];
    silenzioso = true;
    try {
      if (p && typeof window[p.apri] === 'function') {
        if (window[p.apri]() === false) { try { history.replaceState(null, '', '/'); } catch (e) {} impostaMeta('/'); }
      } else if (path === '/' || path === '/index.html') {
        if (path === '/index.html') { try { history.replaceState(null, '', '/' + location.search + location.hash); } catch (e) {} }
        var visibile = ['sezione-confronta', 'sezione-tavola', 'sezione-f-restaurant', 'sezione-poggio', 'sezione-sesi', 'sezione-cantine', 'sezione-chi-sono']
          .some(function (id) { var e = $(id); return e && e.style.display === 'block'; });
        if (visibile && typeof window.tornaAllaHome === 'function') window.tornaAllaHome();
        impostaMeta('/');
      }
    } finally { silenzioso = false; }
  }
  window.addEventListener('popstate', apriDaIndirizzo);
  if (document.readyState === 'complete') setTimeout(apriDaIndirizzo, 0);
  else window.addEventListener('load', function () { setTimeout(apriDaIndirizzo, 0); });

  var ctlOrig = window.cercaTestoLibero;
  if (typeof ctlOrig === 'function') {
    window.cercaTestoLibero = function () {
      var r = ctlOrig.apply(this, arguments);
      var q = (($('ricerca-libera') || {}).value || '').trim();
      if (q) vaiA('/ricerca', '?q=' + encodeURIComponent(q));
      return r;
    };
  }

  /* =====================================================================
     9. CHI SONO (prima della navigazione: serve a /chi-siamo)
     ===================================================================== */
  window._fwApriChiSono = function () {
    var s = $('sezione-chi-sono');
    if (!s || s.getAttribute('data-pronta') !== 'true') return false;
    if (typeof window.nascondiExtra === 'function') window.nascondiExtra();
    ['hero-trust', 'risultati', 'loading-screen', 'sezione-profilo', 'sezione-confronta', 'sezione-tavola', 'fw-gusto', 'sezione-poggio', 'sezione-sesi', 'sezione-cantine', 'sezione-f-restaurant'].forEach(nascondi);
    s.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    track('chi_sono_open');
    return true;
  };
  if (!window.fwApriChiSono) {
    window.fwApriChiSono = function () {
      var r = window._fwApriChiSono();
      if (r !== false) vaiA('/chi-siamo');
      return r;
    };
  }
  ['nascondiExtra', 'tornaAllaHome'].forEach(function (nome) {
    var f = window[nome]; if (typeof f !== 'function') return;
    window[nome] = function () { nascondi('sezione-chi-sono'); return f.apply(this, arguments); };
  });

  /* =====================================================================
     2. INSTAGRAM: link e landing dedicata
     ===================================================================== */
  qa('[data-fw-ig]').forEach(function (a) {
    a.href = IG_URL;
    a.addEventListener('click', function () { track('instagram_click', { src: a.closest('footer') ? 'footer' : 'home' }); });
  });
  function daInstagram() {
    var q = location.search.toLowerCase();
    return location.pathname === '/instagram' || /utm_source=(ig|instagram)/.test(q) || /instagram\.com/i.test(document.referrer || '');
  }
  window.fwBenvenutoIg = function () {
    var hero = $('hero-trust');
    if (hero && !$('fw-ig-benvenuto')) {
      hero.insertAdjacentHTML('afterbegin',
        '<div class="fw-ig-benvenuto" id="fw-ig-benvenuto" role="region" aria-label="Benvenuto da Instagram">' +
        '<p class="fw-ig-k"><i class="fa-brands fa-instagram" aria-hidden="true"></i> Arrivi da Instagram? Inizia da qui</p>' +
        '<p class="fw-ig-l">È lo stesso sommelier dei reel: dici cosa mangi e ti dice cosa stappare. Nessuna registrazione.</p>' +
        '<div class="fw-ig-azioni">' +
        '<a href="#wizard-container" class="fw-ig-a fw-ig-a--main" data-fw-ig-go="wizard">Trova il vino per stasera</a>' +
        '<a href="/wine-dna" class="fw-ig-a" data-fw-ig-go="dna">Scopri il tuo Wine DNA</a>' +
        '<a href="/confronta" class="fw-ig-a" data-fw-ig-go="confronta">Confronta le bottiglie che hai</a>' +
        '</div>' +
        '<ol class="fw-ig-passi"><li><b>Il piatto</b> che hai in tavola</li><li><b>L\u2019occasione</b>: cena a due, amici, relax…</li><li><b>Il budget</b>: e ricevi il vino giusto, più un\u2019alternativa economica e una per alzare il livello</li></ol>' +
        '<p class="fw-ig-l" style="margin:10px 0 0">Gratis e senza registrazione. Nuovi abbinamenti ogni settimana su <a data-fw-ig href="' + IG_URL + '" target="_blank" rel="noopener">@forwine.app</a>.</p>' +
        '</div>');
      track('instagram_landing', { path: location.pathname });
    }
  };
  if (daInstagram()) window.fwBenvenutoIg();
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-fw-ig-go]'); if (!a) return;
    e.preventDefault();
    var k = a.getAttribute('data-fw-ig-go');
    track('instagram_landing_cta', { cta: k });
    if (k === 'dna' && window.apriWineDNA) window.apriWineDNA();
    else if (k === 'confronta' && window.apriConfronto) window.apriConfronto();
    else { var w = $('wizard-container'); if (w) w.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });

  /* =====================================================================
     3. WIZARD: riepilogo, indietro, modifica senza ricominciare
     ===================================================================== */
  var PASSI = [
    { n: 1, tipo: 'piatto', nome: 'Piatto' },
    { n: 2, tipo: 'occasione', nome: 'Occasione' },
    { n: 3, tipo: 'budget', nome: 'Budget' }
  ];
  var scelte = {};      // tipo -> etichetta visibile
  var inModifica = false;

  function etichettaDi(btn) {
    var p = btn && btn.querySelector('p');
    if (!p) return '';
    var t = ''; Array.prototype.forEach.call(p.childNodes, function (n) { if (n.nodeType === 3) t += n.textContent; });
    return t.trim();
  }
  function passoVisibile() {
    for (var i = 1; i <= 3; i++) { var f = $('fase-' + i); if (f && f.style.display !== 'none') return i; }
    return 1;
  }
  function mostraPasso(n) {
    for (var i = 1; i <= 3; i++) { var f = $('fase-' + i); if (f) f.style.display = (i === n ? 'block' : 'none'); }
    if (typeof window.aggiornaProgressBar === 'function') window.aggiornaProgressBar(n);
    else { var b = $('progress-bar'); if (b) b.style.width = [0, 33, 66, 100][n] + '%'; }
    disegnaBarra();
  }
  function chipsHTML(attivo) {
    return PASSI.filter(function (p) { return scelte[p.tipo]; }).map(function (p) {
      return '<button type="button" class="fw-wiz-chip' + (attivo === p.n ? ' is-on' : '') + '" data-fw-passo="' + p.n + '" aria-label="Cambia ' + p.nome.toLowerCase() + ': ' + esc(scelte[p.tipo]) + '">' +
        '<span>' + p.nome + '</span> ' + esc(scelte[p.tipo]) + ' <i class="fa-solid fa-pen" aria-hidden="true"></i></button>';
    }).join('');
  }
  function disegnaBarra() {
    var wiz = $('wizard-container'); if (!wiz) return;
    var bar = $('fw-wiz-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'fw-wiz-bar'; bar.className = 'fw-wiz-bar';
      var prog = $('progress-container');
      if (prog && prog.parentNode === wiz) prog.insertAdjacentElement('afterend', bar); else wiz.insertAdjacentElement('afterbegin', bar);
    }
    var n = passoVisibile();
    bar.innerHTML =
      '<div class="fw-wiz-top">' +
      (n > 1 ? '<button type="button" class="fw-wiz-back" data-fw-passo="' + (n - 1) + '"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Indietro</button>' : '<span></span>') +
      '<span class="fw-wiz-step">Passo ' + n + ' di 3</span></div>' +
      (Object.keys(scelte).length ? '<div class="fw-wiz-chips" aria-label="Le tue scelte">' + chipsHTML(n) + '</div>' : '');
  }

  var salvaOrig = window.salva;
  if (typeof salvaOrig === 'function') {
    window.salva = function (tipo, valore, faseAttuale, faseSuccessiva, btn) {
      scelte[tipo] = etichettaDi(btn) || valore;
      var r = salvaOrig.apply(this, arguments);
      var completo = scelte.piatto && scelte.occasione && scelte.budget;
      if (inModifica && completo && tipo !== 'budget') {
        // Modifica di una sola scelta: si va subito ai risultati con le altre scelte invariate
        setTimeout(function () {
          inModifica = false;
          if (typeof window.avviaRicercaSimulata === 'function') window.avviaRicercaSimulata();
        }, 420);
      } else {
        if (tipo === 'budget') inModifica = false;
        setTimeout(function () {
          // Se il passo successivo ha già una scelta (si è tornati indietro), si salta al primo passo ancora da fare
          if (tipo !== 'budget') {
            var manca = PASSI.filter(function (p) { return !scelte[p.tipo]; })[0];
            if (manca && manca.n > passoVisibile()) { mostraPasso(manca.n); return; }
          }
          disegnaBarra();
        }, 430);
      }
      track('wizard_step', { tipo: tipo });
      return r;
    };
  }
  var ricominciaOrig = window.ricomincia;
  if (typeof ricominciaOrig === 'function') {
    window.ricomincia = function () { scelte = {}; inModifica = false; var r = ricominciaOrig.apply(this, arguments); disegnaBarra(); return r; };
  }

  // Dai risultati: torna al passo scelto mantenendo le altre scelte
  function modificaDa(n) {
    ['risultati', 'loading-screen'].forEach(nascondi);
    ['hero-trust', 'wizard-container', 'progress-container'].forEach(function (id) { var e = $(id); if (e) e.style.display = 'block'; });
    inModifica = true;
    mostraPasso(n);
    var w = $('wizard-container'); if (w) w.scrollIntoView({ behavior: 'smooth', block: 'start' });
    track('wizard_edit', { passo: n });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fw-passo]'); if (!b) return;
    var n = parseInt(b.getAttribute('data-fw-passo'), 10);
    if (b.closest('#risultati')) { modificaDa(n); return; }
    // Nel wizard: «Indietro» o clic su una scelta già fatta
    if (b.classList.contains('fw-wiz-back')) track('wizard_back', { a: n });
    mostraPasso(n);
  });
  disegnaBarra();

  /* =====================================================================
     4. RICERCA: ordinamento e filtro per tipologia
     5. (rendering dei risultati del wizard: riepilogo modificabile)
     ===================================================================== */
  var TIPI = { rosso: 'Rossi', bianco: 'Bianchi', bollicine: 'Bollicine', rosato: 'Rosati', dolce: 'Dolci' };
  var ricerca = { ris: null, ordine: 'pertinenza', tipo: '', interno: false };

  function ordina(lista, ordine) {
    var l = lista.slice();
    if (ordine === 'prezzo_asc') l.sort(function (a, b) { return (prezzoPubblico(a) || 9e9) - (prezzoPubblico(b) || 9e9); });
    if (ordine === 'prezzo_desc') l.sort(function (a, b) { return (prezzoPubblico(b) || 0) - (prezzoPubblico(a) || 0); });
    if (ordine === 'valutazione') l.sort(function (a, b) { return (parseFloat(b.valutazione) || 0) - (parseFloat(a.valutazione) || 0); });
    return l;
  }
  function barraRicercaHTML(ris) {
    var presenti = {}; ris.forEach(function (v) { if (TIPI[v.tipo]) presenti[v.tipo] = (presenti[v.tipo] || 0) + 1; });
    var tipi = Object.keys(TIPI).filter(function (t) { return presenti[t]; });
    var opz = function (v, t) { return '<option value="' + v + '"' + (ricerca.ordine === v ? ' selected' : '') + '>' + t + '</option>'; };
    return '<li class="fw-sbar" role="group" aria-label="Ordina e filtra i risultati">' +
      '<label>Ordina <select data-fw-ordine>' + opz('pertinenza', 'Più adatti') + opz('prezzo_asc', 'Prezzo: dal più basso') + opz('prezzo_desc', 'Prezzo: dal più alto') + opz('valutazione', 'Valutazione') + '</select></label>' +
      (tipi.length > 1 ? '<div class="fw-sbar-tipi">' +
        '<button type="button" data-fw-tipo="" aria-pressed="' + (!ricerca.tipo) + '">Tutti</button>' +
        tipi.map(function (t) { return '<button type="button" data-fw-tipo="' + t + '" aria-pressed="' + (ricerca.tipo === t) + '">' + TIPI[t] + ' (' + presenti[t] + ')</button>'; }).join('') +
        '</div>' : '') +
      '</li>';
  }
  function riordinaDom() {
    var lista = $('lista-vini'); if (!lista) return;
    var more = lista.querySelector('.fw-more');
    if (more && ricerca.ordine !== 'pertinenza') more.click(); // per ordinare servono tutte le schede
    if (ricerca.ordine === 'pertinenza') return;
    var schede = qa('li.fw-res', lista).filter(function (li) { return li.querySelector('.fw-heart'); });
    var vino = function (li) { return BY[li.querySelector('.fw-heart').getAttribute('data-nome')]; };
    var ordinati = ordina(schede.map(vino).filter(Boolean), ricerca.ordine);
    var pos = {}; ordinati.forEach(function (v, i) { pos[v.nome] = i; });
    schede.sort(function (a, b) { return pos[vino(a).nome] - pos[vino(b).nome]; });
    var dopo = lista.querySelector('.fw-sbar') || lista.querySelector('.fw-res-head');
    schede.forEach(function (li) { if (dopo) { dopo.insertAdjacentElement('afterend', li); dopo = li; } else lista.appendChild(li); });
  }

  // Ricerca per nome: prima i vini il cui nome inizia con la parola cercata («Chianti…» prima di «Vin Santo del Chianti»)
  function primaChiIniziaCosi(lista) {
    var inp = $('ricerca-libera'), q = inp ? inp.value : '';
    var n = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); };
    q = n(q); if (!q || ricerca.ordine !== 'pertinenza') return;
    var schede = Array.prototype.slice.call(lista.querySelectorAll('.fw-res')).filter(function (li) { return li.querySelector('.fw-heart'); });
    var inizia = schede.filter(function (li) { return n(li.querySelector('.fw-heart').getAttribute('data-nome')).indexOf(q) === 0; });
    if (!inizia.length || inizia.length === schede.length) return;
    var primo = schede[0];
    inizia.forEach(function (li) { primo.parentNode.insertBefore(li, primo); });
  }

  var gcOrig = window.generaCards;
  if (typeof gcOrig === 'function') {
    window.generaCards = function (ris, wizard, limite) {
      if (!wizard && !ricerca.interno) { ricerca.ris = (ris || []).slice(); ricerca.ordine = 'pertinenza'; ricerca.tipo = ''; }
      var r = gcOrig.apply(this, arguments);
      try {
        var lista = $('lista-vini'), head = lista && lista.querySelector('.fw-res-head');
        if (wizard && head && !head.querySelector('.fw-wiz-chips')) {
          head.insertAdjacentHTML('beforeend', '<div class="fw-wiz-chips fw-wiz-chips--ris" aria-label="Le tue scelte: tocca per cambiarle">' + chipsHTML(0) + '</div>');
        }
        if (!wizard && head && ricerca.ris && ricerca.ris.length > 1) {
          head.insertAdjacentHTML('afterend', barraRicercaHTML(ricerca.ris));
          riordinaDom();
          primaChiIniziaCosi(lista);
        }
      } catch (e) {}
      return r;
    };
  }
  function ridisegnaRicerca() {
    if (!ricerca.ris) return;
    var filtrati = ricerca.tipo ? ricerca.ris.filter(function (v) { return v.tipo === ricerca.tipo; }) : ricerca.ris;
    var tutti = ricerca.ris;
    ricerca.interno = true;
    try { window.generaCards(filtrati, false, 0); } finally { ricerca.interno = false; }
    // la barra mostra sempre i conteggi sull'elenco completo
    var bar = document.querySelector('#lista-vini .fw-sbar');
    if (bar) { var tmp = document.createElement('ul'); tmp.innerHTML = barraRicercaHTML(tutti); bar.replaceWith(tmp.firstChild); }
  }
  document.addEventListener('change', function (e) {
    var s = e.target.closest && e.target.closest('[data-fw-ordine]'); if (!s) return;
    ricerca.ordine = s.value; track('search_sort', { o: s.value });
    ridisegnaRicerca();
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fw-tipo]'); if (!b) return;
    ricerca.tipo = b.getAttribute('data-fw-tipo'); track('search_filter', { tipo: ricerca.tipo || 'tutti' });
    ridisegnaRicerca();
  });

  /* =====================================================================
     5. CONFRONTO: verdetto esplicito
     ===================================================================== */
  var MAPCF = { carne_rossa: ['carne_rossa'], carne_bianca: ['carne_bianca'], pesce: ['pesce'], pesce_grasso: ['pesce_grasso'], primi_pizza: ['primi', 'pizza'], etnico_veg: ['etnico', 'vegan', 'veg'], dessert_formaggi: ['dolce', 'dessert', 'formaggi'] };
  function viniScelti() {
    var out = [];
    [0, 1, 2].forEach(function (i) {
      var el = $('cf-' + i), n = el ? el.value.trim().toLowerCase() : ''; if (!n) return;
      var v = DB.filter(function (x) { return x.nome.toLowerCase() === n; })[0] || DB.filter(function (x) { return x.nome.toLowerCase().indexOf(n) > -1; })[0];
      if (v && out.indexOf(v) < 0) out.push(v);
    });
    return out;
  }
  function aromiBrevi(v) { return (v.aroma || '').replace(/\.$/, '').split(/,\s*/).slice(0, 2).join(' e ').toLowerCase(); }
  function verdettoHTML(vini, chiave) {
    var ok = chiave ? MAPCF[chiave] : null;
    var nomePiatto = chiave ? ((($('cf-piatto') || {}).selectedOptions || [])[0] || {}).textContent : '';
    var info = vini.map(function (v) {
      var fit = !!(ok && v.piatti && v.piatti.some(function (p) { return ok.indexOf(p) > -1; }));
      var val = parseFloat(v.valutazione) || 0, pr = prezzoPubblico(v);
      return { v: v, fit: fit, val: val, pr: pr, punti: (fit ? 2 : 0) + val - (pr ? Math.min(pr, 200) / 400 : 0) };
    });
    var ord = info.slice().sort(function (a, b) { return b.punti - a.punti; });
    var w = ord[0];
    var perche = [];
    if (ok && w.fit) perche.push('è tra gli abbinamenti indicati per ' + esc((nomePiatto || '').toLowerCase()));
    if (w.val && w.val >= Math.max.apply(null, info.map(function (x) { return x.val; }))) perche.push('ha la valutazione più alta del confronto nel database (' + esc(w.v.valutazione) + ')');
    if (w.pr && w.pr <= Math.min.apply(null, info.map(function (x) { return x.pr || 9e9; }))) perche.push('costa meno degli altri (' + eur(w.pr) + ')');
    if (!perche.length) perche.push('offre il miglior equilibrio tra abbinamento, valutazione e prezzo');
    var altri = ord.slice(1).map(function (x) {
      var se;
      if (x.pr && w.pr && x.pr < w.pr) se = 'vuoi spendere meno (' + eur(x.pr) + ' contro ' + eur(w.pr) + ')';
      else if (ok && !x.fit && x.v.piatti && x.v.piatti.length) se = 'cambi piatto: è più indicato per altro';
      else if (x.val > w.val) se = 'cerchi la bottiglia con la valutazione più alta (' + esc(x.v.valutazione) + ')';
      else if (x.pr && w.pr && x.pr > w.pr) se = 'vuoi alzare il livello per un’occasione speciale';
      else se = 'preferisci note di ' + esc(aromiBrevi(x.v) || 'altro tipo');
      return '<li>Scegli <strong>' + esc(x.v.nome) + '</strong> se ' + se + '.</li>';
    }).join('');
    var avviso = (ok && !info.some(function (x) { return x.fit; })) ? '<p class="fw-verdetto-n">Attenzione: nessuno dei vini scelti è tra gli abbinamenti indicati per questo piatto. Prova a cercarne uno adatto dal percorso guidato.</p>' : '';
    return '<div class="fw-verdetto" role="status">' +
      '<p class="fw-verdetto-k">Il verdetto FORWINE</p>' +
      '<p class="fw-verdetto-h">Scegli <strong>' + esc(w.v.nome) + '</strong></p>' +
      '<p>Perché ' + perche.join(', ') + '.</p>' +
      (altri ? '<ul>' + altri + '</ul>' : '') + avviso +
      '<p class="fw-verdetto-n">Verdetto calcolato su abbinamenti indicati, valutazione nel database e prezzo indicativo' + (ok ? '' : '. Scegli un piatto per un verdetto più preciso') + '.</p>' +
      '</div>';
  }
  var ecOrig = window.eseguiConfronto;
  if (typeof ecOrig === 'function') {
    window.eseguiConfronto = function () {
      var r = ecOrig.apply(this, arguments);
      try {
        var out = $('cf-out'), vini = viniScelti();
        if (out && vini.length >= 2 && out.querySelector('.fw-cf-col')) {
          var vecchio = $('fw-verdetto'); if (vecchio) vecchio.remove();
          out.insertAdjacentHTML('beforebegin', '<div id="fw-verdetto">' + verdettoHTML(vini, ($('cf-piatto') || {}).value || '') + '</div>');
          track('compare_verdict', { n: vini.length });
        }
      } catch (e) {}
      return r;
    };
  }

  /* =====================================================================
     6. AMAZON: scheda esatta quando disponibile, altrimenti ricerca dichiarata
     ===================================================================== */
  var AMZ = window.FW_AMAZON || {};
  function linkEsatto(nome) {
    var x = AMZ[nome]; if (!x) return '';
    x = String(x).trim();
    if (/^[A-Z0-9]{10}$/.test(x)) return 'https://www.amazon.it/dp/' + x + '?tag=forwine-21';
    if (/^https:\/\/(www\.)?amazon\.it\//.test(x)) {
      try { var u = new URL(x); u.searchParams.set('tag', 'forwine-21'); return u.toString(); } catch (e) { return ''; }
    }
    return '';
  }
  function sistemaAmazon(root) {
    qa('a[href*="amazon.it/s?k="]', root || document).forEach(function (a) {
      if (a.dataset.fwAmz) return; a.dataset.fwAmz = '1';
      var k = ''; try { k = new URL(a.href).searchParams.get('k') || ''; } catch (e) {}
      var nome = k.replace(/\s+vino$/i, '');
      var esatto = linkEsatto(nome);
      var icona = a.querySelector('i') ? a.querySelector('i').outerHTML + ' ' : '';
      if (esatto) {
        a.href = esatto;
        a.innerHTML = icona + (a.classList.contains('fw-cf-link') ? 'Vedi su Amazon (link affiliato)' : 'Vedi su Amazon');
        a.title = 'Scheda della bottiglia su Amazon. Prezzo e disponibilità aggiornati sul negozio.';
      } else {
        a.innerHTML = icona + (a.classList.contains('fw-cf-link') ? 'Cerca su Amazon (link affiliato)' : 'Cerca su Amazon');
        a.title = 'Apre una ricerca su Amazon: controlla che produttore, annata e formato corrispondano.';
      }
    });
  }
  sistemaAmazon(document);
  if (window.MutationObserver) {
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) sistemaAmazon(n.parentNode || n); }); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* =====================================================================
     7. WINE DNA: salva il profilo con la propria email
     ===================================================================== */
  var LS_DA_SALVARE = 'forwine_dna_da_salvare';
  function leggiDna() { try { return JSON.parse(localStorage.getItem('forwine_dna') || 'null'); } catch (e) { return null; } }
  function boxDna() {
    var res = $('dna-result-container'); if (!res || res.hidden) return;
    var vecchio = $('fw-dna-salva'); if (vecchio) vecchio.remove();
    var azioni = res.querySelector('.fwd-azioni'); if (!azioni) return;
    var html = window.utenteLoggato
      ? '<div class="fw-dna-salva" id="fw-dna-salva"><p class="fw-dna-salva-t"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Il tuo Wine DNA è salvato nel tuo profilo</p>' +
        '<p>Lo ritrovi su ogni dispositivo e «I tuoi consigli» lo usano per ordinare i suggerimenti.</p></div>'
      : '<div class="fw-dna-salva" id="fw-dna-salva">' +
        '<p class="fw-dna-salva-t">Non perdere il tuo Wine DNA</p>' +
        '<ul><li>Il profilo resta salvato e lo ritrovi su telefono e computer</li>' +
        '<li>I consigli di FORWINE si ordinano sui tuoi gusti, non su quelli di tutti</li>' +
        '<li>La tua cantina e i vini che hai valutato restano con te</li></ul>' +
        '<button type="button" class="fwd-btn" data-fw-dna-salva>Salvalo con la tua email</button>' +
        '<p class="fw-dna-salva-n">Account gratuito, bastano email e password. Nessuna newsletter senza il tuo consenso.</p></div>';
    azioni.insertAdjacentHTML('beforebegin', html);
  }
  // Anteprima + email: prima della mail si vedono profilo e tratti; vini, motivazioni e prossimo passo si sbloccano
  // creando l'account gratuito (email e password, il sistema di accesso già presente nel sito).
  var LS_SBLOCCATO = 'forwine_dna_sbloccato';
  var sbloccato = function () { try { return !!window.utenteLoggato || localStorage.getItem(LS_SBLOCCATO) === '1'; } catch (e) { return !!window.utenteLoggato; } };
  function sblocca(motivo) {
    try { localStorage.setItem(LS_SBLOCCATO, '1'); } catch (e) {}
    var r = $('dna-result-container'); if (r) r.classList.remove('fw-dna-lock');
    var g = $('fw-dna-gate'); if (g) g.remove();
    if (motivo) track('dna_unlock', { via: motivo });
    boxDna();
  }
  function gateDna() {
    var res = $('dna-result-container'); if (!res || res.hidden) return;
    if (sbloccato()) { res.classList.remove('fw-dna-lock'); boxDna(); return; }
    var tratti = res.querySelector('.fwd-blocco'); if (!tratti || $('fw-dna-gate')) return;
    res.classList.add('fw-dna-lock');
    var vecchio = $('fw-dna-salva'); if (vecchio) vecchio.remove();
    tratti.insertAdjacentHTML('afterend',
      '<div class="fw-dna-gate" id="fw-dna-gate">' +
      '<p class="fw-dna-salva-t">Il tuo profilo completo è pronto</p>' +
      '<p>Inserisci la tua email per vedere <b>i vini più compatibili con te</b>, perché li abbiamo scelti e il tuo prossimo passo. Il Wine DNA resta salvato nel tuo account gratuito e i consigli si adattano ai tuoi gusti.</p>' +
      '<form data-fw-dna-gate novalidate><label class="fw-sr" for="fw-dna-email">La tua email</label>' +
      '<input type="email" id="fw-dna-email" required autocomplete="email" placeholder="La tua email">' +
      '<button type="submit" class="fwd-btn">Vedi il mio profilo completo</button></form>' +
      '<p class="fw-dna-salva-n">Ti chiediamo solo di scegliere una password. Niente newsletter senza il tuo consenso. <a href="/privacy.html" target="_blank" rel="noopener">Privacy</a></p>' +
      '<button type="button" class="fw-dna-salta" data-fw-dna-salta>Continua senza email</button>' +
      '</div>');
    track('dna_gate_view');
  }
  var dnaRes = $('dna-result-container');
  if (dnaRes && window.MutationObserver) {
    new MutationObserver(function () { if (!dnaRes.hidden) gateDna(); })
      .observe(dnaRes, { attributes: true, attributeFilter: ['hidden'] });
  }
  document.addEventListener('submit', function (e) {
    var f = e.target.closest && e.target.closest('[data-fw-dna-gate]'); if (!f) return;
    e.preventDefault();
    var em = ($('fw-dna-email') || {}).value || '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.trim())) { if (window.fwToast) window.fwToast('Controlla l\u2019indirizzo email.'); return; }
    try { localStorage.setItem(LS_DA_SALVARE, '1'); } catch (x) {}
    var m = $('modal-auth');
    if (m) { m.style.display = 'flex'; m.style.zIndex = '10050'; }
    if (typeof window.toggleAuthForm === 'function') window.toggleAuthForm('registrazione');
    var reg = $('reg-email'); if (reg) reg.value = em.trim();
    var pw = $('reg-password'); if (pw) pw.focus();
    track('dna_gate_email');
    salvaDnaQuandoLoggato();
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fw-dna-salta]'); if (!b) return;
    sblocca('salta');
  });
  var attesa = null;
  function salvaDnaQuandoLoggato() {
    if (attesa) return;
    var giri = 0;
    attesa = setInterval(function () {
      giri++;
      if (window.utenteLoggato && typeof window.fwCloudSave === 'function') {
        clearInterval(attesa); attesa = null;
        var dna = leggiDna();
        if ($('fw-dna-gate')) {
          sblocca('account');
          var m = $('modal-auth'); if (m) { m.style.display = 'none'; m.style.zIndex = ''; }
        }
        if (dna && localStorage.getItem(LS_DA_SALVARE)) {
          window.fwCloudSave({ wineDna: dna });
          try { localStorage.removeItem(LS_DA_SALVARE); } catch (e) {}
          if (window.fwToast) window.fwToast('Wine DNA salvato nel tuo profilo.');
          track('dna_saved_account');
        }
      } else if (giri > 600) { clearInterval(attesa); attesa = null; } // smette dopo 15 minuti
    }, 1500);
  }
  if (localStorage.getItem(LS_DA_SALVARE)) salvaDnaQuandoLoggato();
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fw-dna-salva]'); if (!b) return;
    try { localStorage.setItem(LS_DA_SALVARE, '1'); } catch (x) {}
    track('dna_save_click');
    if (typeof window.chiudiWineDNA === 'function') window.chiudiWineDNA();
    var m = $('modal-auth'); if (m) m.style.display = 'flex';
    if (typeof window.toggleAuthForm === 'function') window.toggleAuthForm('registrazione');
    salvaDnaQuandoLoggato();
  });

  /* =====================================================================
     8. CANTINA PARTNER: prezzi per privati o per HO.RE.CA.
     ===================================================================== */
  function pubblico(k) {
    var s = $('sezione-poggio'); if (!s) return;
    s.classList.toggle('is-horeca', k === 'horeca');
    qa('[data-pap-pubblico]', s).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-pap-pubblico') === k)); });
    try { localStorage.setItem('forwine_pap_pubblico', k); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-pap-pubblico]'); if (!b) return;
    var k = b.getAttribute('data-pap-pubblico'); pubblico(k); track('pap_pubblico', { k: k });
  });
  try { if (localStorage.getItem('forwine_pap_pubblico') === 'horeca') pubblico('horeca'); } catch (e) {}
})();
