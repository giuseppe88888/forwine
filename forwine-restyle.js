/*
  FORWINE · restyling «bordeaux e crema» (15 dicembre 2026), dalla demo privata di Lorenzo.
  Copertina con la bottiglia che si stappa: vedi forwine-copertina.js (caricato subito dopo <body>).
  Qui: palette, home riordinata, carosello dei vini, foto nelle domande, schermata Cerca,
  Tavola a passi, Confronta, home con partner e banner, piccolo movimento al tocco.
  Stile in forwine-restyle.css, immagini in img/restyle/.
*/
/* Palette bordeaux e crema: ritocca i colori dei fogli di stile dell'app. Il menu a tendina resta com'è. */

/* Palette bordeaux e crema: ritocca i colori dei fogli di stile dell'app. Il menu a tendina resta com'è. */
(function () {
  'use strict';
  var SALTA = /fwadv|mobile-nav|fw2m|klaro|\.dm-|#dm|mnav|footer/;
  function mappa(valore, tipo) {
    return valore.replace(/rgba?\(([^)]+)\)/g, function (tutto, dentro) {
      var n = dentro.split(/[\s,\/]+/).map(parseFloat), r = n[0], g = n[1], b = n[2], a = n.length > 3 ? n[3] : 1;
      var luce = (r * .299 + g * .587 + b * .114) / 255;
      var vino = r > 45 && r > g * 1.6 && r > b * 1.1 && luce < .45;
      var oro = r > 130 && g > 100 && r > b * 1.35 && g > b * 1.15 && r >= g && luce < .8;
      var rgba = function (c) { return 'rgba(' + c + ',' + a + ')'; };
      if (vino) return rgba(tipo === 'bordo' ? '106,41,49' : '83,27,36');
      if (oro) return rgba(tipo === 'bordo' ? '198,183,162' : '106,41,49');
      if (tipo === 'testo') return tutto;
      if (a < .15) return tutto;
      if (tipo === 'fondo') {
        if (luce > .975) return rgba('251,247,240');
        if (luce > .85) return rgba('243,236,226');
        return tutto;
      }
      if (luce > .7) return rgba('215,200,180');
      return tutto;
    });
  }
  function regole(lista) {
    Array.prototype.forEach.call(lista, function (r) {
      if (r.cssRules && !r.selectorText) return regole(r.cssRules);
      if (!r.style || (r.selectorText && SALTA.test(r.selectorText))) return;
      [['color', 'testo'], ['background-color', 'fondo'], ['background-image', 'fondo'],
       ['border-top-color', 'bordo'], ['border-right-color', 'bordo'], ['border-bottom-color', 'bordo'], ['border-left-color', 'bordo']].forEach(function (p) {
        var v = r.style.getPropertyValue(p[0]);
        if (!v || v.indexOf('rgb') < 0) return;
        var nuovo = mappa(v, p[1]);
        if (nuovo !== v) r.style.setProperty(p[0], nuovo, r.style.getPropertyPriority(p[0]));
      });
    });
  }
  Array.prototype.forEach.call(document.styleSheets, function (f) {
    if (f.ownerNode && f.ownerNode.id === 'dm-stile') return;
    if (f.href && /forwine-restyle\.css/.test(f.href)) return;
    try { regole(f.cssRules); } catch (e) {} /* fogli esterni: non leggibili, restano così */
  });
  var VARIABILI = {
    '--white': '#FBF7F0', '--text-dark': '#2E1216', '--text-muted': '#6E5A52', '--border-color': '#D7C8B4', '--bg-color': '#F3ECE2',
    '--bordeaux': '#531B24', '--bordeaux-dark': '#3D1219', '--gold': '#6A2931', '--fw-wine': '#531B24', '--fw-gold': '#6A2931',
    '--fw-ink': '#2E1216', '--fw-ivory': '#F3ECE2', '--fw-line': '#D7C8B4',
    '--fwd-vino': '#531B24', '--fwd-oro': '#6A2931', '--fwd-ink': '#2E1216', '--fwd-muto': '#6E5A52', '--fwd-linea': '#D7C8B4', '--fwd-carta': '#FBF7F0', '--fwd-bg': '#F3ECE2',
    '--pap-wine': '#531B24', '--pap-gold': '#6A2931', '--pap-cream': '#F3ECE2', '--pap-line': '#D7C8B4'
  };
  Array.prototype.forEach.call(document.body.children, function (el) {
    if (el.id === 'mobile-nav' || el.id === 'footer-forwine' || /^(SCRIPT|STYLE)$/.test(el.tagName)) return;
    for (var k in VARIABILI) el.style.setProperty(k, VARIABILI[k]);
  });
})();

/* Home riordinata e scheda vino a carosello. Le funzioni dell'app (salva, acquista, condividi) restano le sue. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; };

  /* ---------- Home: testo a sinistra, scelta del vino a destra, poi gli usi principali ---------- */
  var hero = $('hero-trust');
  if (hero) {
    var cima = el('div', 'dm-top'), pannello = el('div', 'dm-pannello');
    var testa = hero.querySelector('.fw-hero-top');
    hero.insertBefore(cima, testa);
    cima.appendChild(testa);
    cima.appendChild(pannello);
    ['#wizard-container', '.fw-or', '.search-bar-container', '#fw-search-msg', '.search-tags-wrapper'].forEach(function (s) {
      var n = hero.querySelector(s); if (n) pannello.appendChild(n);
    });
  }

  /* ---------- Risultati: un vino alla volta, si scorre di lato ---------- */
  var lista = $('lista-vini');
  if (!lista || typeof viniDatabase === 'undefined') return;
  var SCENE = { rosso: '#531B24', bianco: '#8A7650', rosato: '#9B5560', bollicine: '#6F6250', dolce: '#7A4A2C', fortificato: '#3A161A', orange: '#8F5230' };
  var PIATTI = { carne_rossa: 'carne rossa', carne_bianca: 'carne bianca', pesce: 'pesce', pesce_grasso: 'pesce grasso', primi: 'primi', pizza: 'pizza', formaggi: 'formaggi', etnico: 'cucina etnica', vegan: 'piatti vegani', veg: 'piatti vegetariani', dolce: 'dolci', dessert: 'dolci', aperitivo: 'aperitivo', grigliata: 'grigliate', salumi: 'salumi' };

  var TIPI = { rosso: 'Rosso', bianco: 'Bianco', rosato: 'Rosato', bollicine: 'Bollicine', dolce: 'Dolce', fortificato: 'Fortificato', orange: 'Orange' };
  function prepara(card) {
    var h = card.querySelector('h3'); if (!h) return;
    var nome = h.textContent.trim();
    var v = viniDatabase.find(function (x) { return x.nome === nome; });
    var pap = !!(window.PAP && v && window.PAP.is(v)), parte = pap || !!(window.CMT && v && window.CMT.is(v));
    card.dataset.scena = SCENE[v && v.tipo] || SCENE.rosso;
    card.dataset.partner = parte ? '1' : '';
    card.style.setProperty('--dm-tinta', card.dataset.scena);
    var prezzo = card.querySelector('.fw-price');
    if (prezzo) prezzo.dataset.pill = ((v && TIPI[v.tipo]) ? TIPI[v.tipo] + (pap ? ' · 750 ml' : '') : (pap ? '750 ml' : ''));
    var buy = card.querySelector('.fw-buy[href*="amazon."]');
    if (buy) buy.textContent = 'Acquista su Amazon';
    var pap = card.querySelector('.pap-buy:not(.ses-cta):not(.ses-cta-off)');
    if (pap && pap.lastChild) pap.lastChild.textContent = 'Acquista su WhatsApp';
    var acts = card.querySelector('.fw-acts');
    if (acts && !acts.querySelector('.dm-scheda-btn')) {
      var b = el('button', 'dm-scheda-btn');
      b.type = 'button'; b.setAttribute('data-dm', 'scheda'); b.dataset.vino = nome;
      b.innerHTML = '<i class="fa-solid fa-' + (parte ? 'cube' : 'clipboard-list') + '" aria-hidden="true"></i> Scheda tecnica' + (parte ? ' <span class="dm-3d">3D</span>' : '');
      acts.insertBefore(b, acts.firstChild);
    }
  }

  var fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* scorrimento morbido (ease in-out) che sostituisce lo scroll del browser: niente scatti tra una bottiglia e l'altra */
  function scorri(bin, x, ms) {
    if (bin._anim) cancelAnimationFrame(bin._anim);
    if (fermo) { bin.scrollLeft = x; return; }
    var x0 = bin.scrollLeft, dx = x - x0, t0 = performance.now();
    if (Math.abs(dx) < 2) return;
    bin.classList.add('dm-vola');
    (function passo(t) {
      var k = Math.min(1, (t - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      bin.scrollLeft = x0 + dx * e;
      if (k < 1) bin._anim = requestAnimationFrame(passo); else { bin._anim = 0; bin.classList.remove('dm-vola'); }
    })(t0);
  }

  function monta() {
    var sciolte = Array.from(lista.children).filter(function (n) { return n.classList.contains('fw-res'); });
    if (!sciolte.length) { lista.querySelectorAll('.dm-binario>.fw-res:not([data-dm])').forEach(function (c) { c.dataset.dm = 1; prepara(c); }); return; }
    var gia = lista.querySelector('.dm-giostra-li');
    if (gia) { /* nuovi vini nello stesso carosello */
      var binario = gia.querySelector('.dm-binario');
      sciolte.forEach(function (c) { c.dataset.dm = 1; binario.appendChild(c); prepara(c); });
      gia.ricalcola();
      return;
    }
    var li = el('li', 'dm-giostra-li'), box = el('div', 'dm-giostra'), bin = el('ul', 'dm-binario'), com = el('div', 'dm-comandi');
    bin.tabIndex = 0; bin.setAttribute('aria-label', 'Vini consigliati, scorri di lato');
    com.innerHTML = '<span class="dm-cnt" aria-live="polite"></span><div class="dm-traccia" role="presentation"><i></i></div>';
    /* computer: frecce ai lati della scheda (sul telefono si scorre col dito) */
    var freccia = function (cls, nome, d) {
      var b = el('button', 'dm-fr ' + cls); b.type = 'button'; b.setAttribute('aria-label', nome);
      b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
      return b;
    };
    var prec = freccia('dm-fr-prec', 'Vino precedente', 'M15 5l-7 7 7 7'), succ = freccia('dm-fr-succ', 'Vino successivo', 'M9 5l7 7-7 7');
    lista.insertBefore(li, sciolte[0]);
    sciolte.forEach(function (c) { c.dataset.dm = 1; bin.appendChild(c); prepara(c); });
    box.appendChild(bin); li.append(box, prec, succ, com);
    var carte = Array.from(bin.children), ora = -1, meta = 0, attesa = false;
    var conta = com.querySelector('.dm-cnt'), traccia = com.querySelector('.dm-traccia'), barra = traccia.firstChild;
    function segna() {
      attesa = false;
      var max = bin.scrollWidth - bin.clientWidth;
      barra.style.width = (100 / carte.length) + '%';
      barra.style.transform = 'translateX(' + ((max > 0 ? bin.scrollLeft / max : 0) * (carte.length - 1) * 100) + '%)';
      var centro = bin.getBoundingClientRect().left + bin.clientWidth / 2, best = 0, dist = Infinity;
      carte.forEach(function (c, i) {
        var r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - centro);
        if (d < dist) { dist = d; best = i; }
      });
      if (best === ora) return;
      ora = best;
      if (!bin._anim) meta = best;
      prec.disabled = best === 0; succ.disabled = best === carte.length - 1;
      carte.forEach(function (c, i) { c.classList.toggle('dm-attiva', i === best); });
      box.style.setProperty('--dm-scena', carte[best].dataset.scena);
      conta.textContent = (best + 1) + ' di ' + carte.length;
    }
    function vai(i, ms) {
      meta = Math.max(0, Math.min(carte.length - 1, i));
      var c = carte[meta];
      scorri(bin, c.offsetLeft - (bin.clientWidth - c.offsetWidth) / 2, ms || 720);
    }
    bin.addEventListener('scroll', function () { if (!attesa) { attesa = true; requestAnimationFrame(segna); } }, { passive: true });
    /* si parte sempre dal vino verso cui si sta già andando: più clic veloci = più vini avanti, senza saltarne */
    function passo(n) { vai((bin._anim ? meta : ora) + n, 480); }
    prec.addEventListener('click', function () { passo(-1); });
    succ.addEventListener('click', function () { passo(1); });
    /* frecce della tastiera: valgono appena il carosello è sullo schermo, senza doverci cliccare sopra */
    document.addEventListener('keydown', function tasti(e) {
      if (!li.isConnected) { document.removeEventListener('keydown', tasti); return; }
      if ((e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      if (!visibile || document.documentElement.classList.contains('dm-blocco')) return;
      if (e.target.closest && e.target.closest('input,textarea,select,[role="dialog"],[role="tab"],[contenteditable]')) return;
      e.preventDefault(); ultimo = Date.now(); passo(e.key === 'ArrowRight' ? 1 : -1);
    });
    /* rotella di lato, Maiusc + rotella o due dita sul touchpad: un gesto = un vino. In verticale scorre la pagina. */
    var somma = 0, ultimaRotella = 0, ultimoScatto = 0, forza = 0, scattato = false;
    bin.addEventListener('wheel', function (e) {
      var dx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
      if (e.ctrlKey || Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return;
      e.preventDefault();
      if (e.deltaMode === 1) dx *= 30;
      var t = Date.now(), m = Math.abs(dx);
      if (t - ultimaRotella > 160 || (scattato && t - ultimoScatto > 420 && m >= forza)) { somma = 0; scattato = false; }
      ultimaRotella = t; forza = m;
      if (scattato) return; /* è l'inerzia del touchpad: il vino è già cambiato */
      somma += dx;
      if (Math.abs(somma) >= 30) { scattato = true; ultimoScatto = t; passo(somma > 0 ? 1 : -1); }
    }, { passive: false });
    /* barra: si clicca in un punto oppure si trascina il cursore */
    var suBarra = false;
    function daBarra(x) {
      var r = traccia.getBoundingClientRect(), w = r.width / carte.length;
      return Math.max(0, Math.min(1, (x - r.left - w / 2) / Math.max(1, r.width - w)));
    }
    function fermaCorsa() { if (bin._anim) { cancelAnimationFrame(bin._anim); bin._anim = 0; bin.classList.remove('dm-vola'); } }
    traccia.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      e.preventDefault(); fermaCorsa();
      suBarra = { x: e.clientX, mosso: false };
      try { traccia.setPointerCapture(e.pointerId); } catch (x) {}
    });
    traccia.addEventListener('pointermove', function (e) {
      if (!suBarra) return;
      if (!suBarra.mosso && Math.abs(e.clientX - suBarra.x) < 4) return;
      suBarra.mosso = true; bin.classList.add('dm-trascina');
      bin.scrollLeft = daBarra(e.clientX) * (bin.scrollWidth - bin.clientWidth);
    });
    function lasciaBarra(e) {
      if (!suBarra) return;
      suBarra = false; bin.classList.remove('dm-trascina');
      if (e.type === 'pointercancel') return vai(ora, 300);
      vai(Math.round(daBarra(e.clientX) * (carte.length - 1)), 420);
    }
    traccia.addEventListener('pointerup', lasciaBarra);
    traccia.addEventListener('pointercancel', lasciaBarra);
    /* mouse: si trascina come col dito; basta un gesto corto (60 px), si va sempre al vino accanto */
    var giu = null;
    bin.addEventListener('dragstart', function (e) { e.preventDefault(); }); /* niente «fantasma» della foto */
    bin.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button,a')) return;
      fermaCorsa();
      giu = { x: e.clientX, s: bin.scrollLeft, da: ora, d: 0, mosso: false };
    });
    function muovi(e) {
      if (!li.isConnected) { window.removeEventListener('pointermove', muovi); window.removeEventListener('pointerup', lascia); window.removeEventListener('pointercancel', lascia); return; }
      if (!giu) return;
      giu.d = e.clientX - giu.x;
      if (!giu.mosso && Math.abs(giu.d) > 6) { giu.mosso = true; bin.classList.add('dm-trascina'); }
      if (giu.mosso) bin.scrollLeft = giu.s - giu.d;
    }
    function lascia() {
      if (!giu) return;
      var g = giu; giu = null; bin.classList.remove('dm-trascina');
      if (!g.mosso) { if (bin.scrollLeft % bin.clientWidth) vai(ora, 300); return; }
      bin._appenaTrascinato = true; setTimeout(function () { bin._appenaTrascinato = false; }, 60);
      vai(Math.abs(g.d) > 60 ? g.da + (g.d < 0 ? 1 : -1) : g.da, 420);
    }
    window.addEventListener('pointermove', muovi);
    window.addEventListener('pointerup', lascia);
    window.addEventListener('pointercancel', lascia);
    bin.addEventListener('click', function (e) { if (bin._appenaTrascinato) { e.preventDefault(); e.stopPropagation(); } }, true);
    /* scorrimento automatico, solo sul telefono: parte dopo 15 secondi che nessuno tocca nulla, poi un vino ogni 6 secondi.
       Al computer no: cambiava vino mentre lo si stava leggendo. */
    var ultimo = Date.now(), visibile = false, colMouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
    ['pointerdown', 'touchstart', 'wheel', 'keydown', 'pointermove'].forEach(function (n) {
      li.addEventListener(n, function () { ultimo = Date.now(); }, { passive: true });
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (v) { visibile = v[0].isIntersecting; }, { threshold: .15 }).observe(box);
    else visibile = true;
    var ritmo = setInterval(function () {
      if (!li.isConnected) { clearInterval(ritmo); return; }
      if (fermo || colMouse || document.hidden || !visibile || document.documentElement.classList.contains('dm-blocco')) return;
      var fermi = Date.now() - ultimo;
      if (fermi < 15000 || carte.length < 2) return;
      vai(ora >= carte.length - 1 ? 0 : ora + 1, ora >= carte.length - 1 ? 1100 : 900);
      ultimo = Date.now() - 9000; /* i successivi dopo 6 s */
    }, 1000);
    li.ricalcola = function () { carte = Array.from(bin.children); ora = -1; segna(); };
    requestAnimationFrame(function () { bin.scrollLeft = 0; segna(); });
  }

  /* i vini consigliati subito tutti (fino a 12, i più adatti): il tasto «Mostra altre opzioni» si preme da solo */
  function apriTutti() {
    var n = 0, b;
    while (n++ < 6 && lista.querySelectorAll('.fw-res').length < 12 && (b = lista.querySelector('.fw-more'))) b.click();
  }
  var occhio = new MutationObserver(function () {
    occhio.disconnect();
    monta();
    apriTutti();
    monta();
    occhio.observe(lista, { childList: true, subtree: true });
  });
  occhio.observe(lista, { childList: true, subtree: true });
  monta();
})();

/* Foto nelle prime due domande e onda di vino tra un passaggio e l'altro. La logica resta quella dell'app. */
(function () {
  'use strict';
  var FOTO = {
    carne_rossa: '/img/restyle/piatto-carne-rossa.webp', carne_bianca: '/img/restyle/piatto-carne-bianca.webp', pesce: '/img/restyle/piatto-pesce.webp',
    pesce_grasso: '/img/restyle/piatto-pesce-grasso.webp', primi_pizza: '/img/restyle/piatto-primi-pizza.webp', etnico_veg: '/img/restyle/piatto-etnico-veg.webp',
    dolci: '/img/restyle/piatto-dolci.webp', formaggi: '/img/restyle/piatto-formaggi.webp',
    appuntamento: '/img/restyle/occasione-appuntamento.webp', amici_festa: '/img/restyle/occasione-amici.webp', famiglia_grigliata: '/img/restyle/occasione-famiglia.webp',
    relax: '/img/restyle/occasione-relax.webp', aperitivo: '/img/restyle/occasione-aperitivo.webp', regalo: '/img/restyle/occasione-regalo.webp'
  };
  var fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wiz = document.getElementById('wizard-container');
  if (!wiz) return;
  var ONDA = '<svg viewBox="0 0 100 130" preserveAspectRatio="none"><path d="M0 8C17 0 33 0 50 7S83 14 100 6V122C83 130 67 130 50 123S17 116 0 124Z"/></svg>';
  function onda() {
    if (fermo || wiz.querySelector('.dm-onda')) return;
    var o = document.createElement('div');
    o.className = 'dm-onda';
    o.setAttribute('aria-hidden', 'true');
    o.innerHTML = ONDA + ONDA;
    wiz.appendChild(o);
    setTimeout(function () { o.remove(); }, 1150);
  }
  wiz.querySelectorAll('#fase-1 .choice-card, #fase-2 .choice-card').forEach(function (b) {
    var m = /'(?:piatto|occasione)',\s*'(\w+)'/.exec(b.getAttribute('onclick') || '');
    if (m && FOTO[m[1]]) {
      var img = document.createElement('img');
      img.src = FOTO[m[1]]; img.alt = ''; img.decoding = 'async';
      b.insertBefore(img, b.firstChild);
      b.classList.add('dm-foto');
    }
    b.addEventListener('click', onda);
  });
})();

/* Riconosce il piatto scritto a parole e sceglie i vini dal database. Usato da «Cerca» e da «Tavola». */
(function () {
  'use strict';
  if (typeof viniDatabase === 'undefined') return;
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  /* [parole, categoria, tipi di vino in ordine di preferenza, perché]. L'ordine conta: vince la prima riga che combacia. */
  var REGOLE = [
    ['tiramisu|cioccolat|crostata|cannol|panettone|pandoro|cantucci|biscott|gelato|sorbetto|panna cotta|cheesecake|pasticcin|torta(?! salata| rustica)|dolce(?!\\w)|dessert|frutti di bosco|budino|semifreddo|millefoglie', 'dolce', ['dolce', 'fortificato'], 'Con il dolce serve un vino dolce: uno secco sembrerebbe amaro.'],
    ['vitello tonnato', 'carne_bianca', ['bianco', 'rosato'], 'La salsa cremosa chiede freschezza.'],
    ['torta salata|torta rustica|quiche|frittata', 'formaggi', ['bianco', 'bollicine'], 'Un vino fresco alleggerisce uova e pasta.'],
    ['salmone|tonno|sgombro|sarde|sardine|acciugh|alici|anguilla|baccala|stoccafisso', 'pesce_grasso', ['bianco', 'rosato', 'bollicine'], 'Pesce saporito: serve un bianco o un rosato con carattere.'],
    ['vongol|cozze|gamber|scamp|frutti di mare|pesce|branzino|orata|spigola|polpo|seppi|calamar|ostrich|crudi|sushi|astice|aragosta|granchio|capesant|sogliola|merluzzo|rombo|fritto misto|frittura', 'pesce', ['bianco', 'bollicine', 'rosato'], 'Il mare vuole un vino fresco e sapido.'],
    ['fiorentina|bistecca|tagliata|brasato|agnello|cinghiale|manzo|vitellone|selvaggina|cervo|lepre|ossobuco|stracotto|spezzatino|tartare|carne rossa|costolett|abbacchio|hamburger|ragu|bolognese|grigliata', 'carne_rossa', ['rosso'], 'Carne saporita: un rosso con tannini pulisce la bocca.'],
    ['pollo|tacchino|coniglio|maiale|porchetta|lonza|arista|vitello|scaloppin|cotolett|salsicc|faraona|anatra|quaglia|carne bianca', 'carne_bianca', ['bianco', 'rosso', 'rosato'], 'Carne delicata: un bianco strutturato o un rosso leggero.'],
    ['salum|prosciutt|salame|bresaola|mortadella|coppa|speck|formagg|parmigiano|pecorino|gorgonzola|tagliere|burrata|mozzarella|caprese', 'formaggi', ['rosso', 'bollicine', 'bianco'], 'Con salumi e formaggi funziona un vino fresco che sgrassa.'],
    ['curry|kebab|cinese|indian|messican|thai|piccant|speziat|couscous|cous cous|falafel|hummus|vegan|tofu', 'etnico_veg', ['bianco', 'rosato', 'orange'], 'Spezie: meglio un vino profumato e poco tannico.'],
    ['pizza|focaccia', 'primi_pizza', ['rosso', 'bollicine', 'rosato'], 'Con la pizza serve un vino semplice e vivace.'],
    ['pesto|verdur|zucchin|asparag|insalata|carciof|minestr|vellutat|zuppa', 'etnico_veg', ['bianco', 'bollicine'], 'Le verdure stanno bene con un bianco profumato.'],
    ['carbonara|amatriciana|gricia|cacio e pepe|lasagn|tagliatelle|pappardelle|fettuccine|spaghetti|rigatoni|penne|paccheri|tortell|raviol|agnolotti|gnocchi|risotto|pasta|cannelloni|parmigiana|melanzan|polenta|fungh|tartufo', 'primi_pizza', ['rosso', 'bianco'], 'Il primo chiede un vino di media struttura, che non copra il condimento.'],
    ['bruschett|crostin|antipast|aperitivo|stuzzichin|oliv', 'aperitivo', ['bollicine', 'bianco', 'rosato'], 'Per cominciare: bollicine o un bianco leggero.'],
    ['carne', 'carne_rossa', ['rosso'], 'Con la carne si va su un rosso.']
  ];
  var TAG = { aperitivo: ['aperitivo'], pesce: ['pesce'], pesce_grasso: ['pesce_grasso'], formaggi: ['formaggi'], primi_pizza: ['primi', 'pizza'], etnico_veg: ['etnico', 'vegan'], carne_rossa: ['carne_rossa'], carne_bianca: ['carne_bianca'], dolce: ['dolce', 'dessert'] };
  var OCC = { appuntamento: ['appuntamento'], amici_festa: ['cena_amici', 'festa'], famiglia_grigliata: ['pranzo_domenica', 'grigliata'], relax: ['divano'], aperitivo: ['aperitivo'], regalo: ['regalo'] };
  var CATEGORIE = [['carne_rossa', 'Carne rossa'], ['carne_bianca', 'Carne bianca'], ['pesce', 'Pesce'], ['primi_pizza', 'Pasta o pizza'], ['formaggi', 'Salumi e formaggi'], ['etnico_veg', 'Verdure o spezie'], ['dolce', 'Dolce']];

  function riconosci(testo) {
    var n = norm(testo);
    for (var i = 0; i < REGOLE.length; i++) {
      if (new RegExp('\\b(' + REGOLE[i][0] + ')').test(n)) return { cat: REGOLE[i][1], tipi: REGOLE[i][2], perche: REGOLE[i][3] };
    }
    return null;
  }
  function categoria(cat) {
    for (var i = 0; i < REGOLE.length; i++) if (REGOLE[i][1] === cat) return { cat: cat, tipi: REGOLE[i][2], perche: REGOLE[i][3] };
    return { cat: cat, tipi: ['rosso', 'bianco'], perche: '' };
  }
  /* voto di un vino per un piatto: abbinamento, tipo giusto, occasione, valutazione. Negativo = non adatto */
  function voto(v, p, occasione) {
    var ok = TAG[p.cat] || [p.cat];
    var abbinato = v.piatti && v.piatti.some(function (x) { return ok.indexOf(x) > -1; });
    var t = p.tipi.indexOf(v.tipo);
    if (p.cat === 'dolce') { if (v.tipo !== 'dolce' && v.tipo !== 'fortificato') return -1; }
    else if (!abbinato) return -1;
    var occ = OCC[occasione] || [];
    return (parseFloat(v.valutazione) || 0) + (t === 0 ? 2 : t > 0 ? 1 : 0) + (v.occasioni && v.occasioni.some(function (x) { return occ.indexOf(x) > -1; }) ? .6 : 0);
  }
  function scegli(p, occasione, tetto) {
    var tutti = viniDatabase.map(function (v) { return { v: v, s: voto(v, p, occasione) }; }).filter(function (x) { return x.s >= 0; });
    var dentro = tutti.filter(function (x) { return !tetto || x.v.prezzo <= tetto; });
    var lista = dentro.length ? dentro.sort(function (a, b) { return b.s - a.s || a.v.prezzo - b.v.prezzo; }) : tutti.sort(function (a, b) { return a.v.prezzo - b.v.prezzo; });
    return lista.slice(0, 12).map(function (x) { return x.v; });
  }
  window.fwPiatti = { riconosci: riconosci, categoria: categoria, scegli: scegli, voto: voto, CATEGORIE: CATEGORIE, norm: norm };
})();

/* Schermata «Cerca un vino»: barra al centro, suggerimenti mentre scrivi, banner partner sotto. La ricerca è quella dell'app. */
(function () {
  'use strict';
  if (typeof viniDatabase === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* vocabolario: nomi dei vini, regioni, tipi e profumi presenti nel database */
  var voci = [], visti = {};
  function aggiungi(testo, genere, cerca) {
    var k = norm(testo); if (!testo || visti[k]) return; visti[k] = 1;
    voci.push({ t: testo, k: k, g: genere, c: cerca || testo });
  }
  ['rosso', 'bianco', 'rosato', 'bollicine', 'dolce', 'orange'].forEach(function (t) { aggiungi(t.charAt(0).toUpperCase() + t.slice(1), 'Tipo', t); });
  viniDatabase.forEach(function (v) { aggiungi(v.regione, 'Regione'); });
  viniDatabase.forEach(function (v) {
    String(v.aroma || '').split(/[,.;]/).forEach(function (a) {
      a = a.trim(); if (a.length > 2 && a.split(' ').length < 3) aggiungi(a.charAt(0).toUpperCase() + a.slice(1), 'Profumo', a);
    });
  });
  viniDatabase.forEach(function (v) { aggiungi(v.nome.replace(/\s*\([^)]*\)\s*$/, ''), 'Vino'); });

  function distanza(a, b) {
    var r = [], i, j;
    for (j = 0; j <= b.length; j++) r[j] = j;
    for (i = 1; i <= a.length; i++) {
      var prec = r[0]; r[0] = i;
      for (j = 1; j <= b.length; j++) {
        var t = r[j]; r[j] = Math.min(r[j] + 1, r[j - 1] + 1, prec + (a[i - 1] === b[j - 1] ? 0 : 1)); prec = t;
      }
    }
    return r[b.length];
  }
  function suggerisci(q) {
    var n = norm(q).trim(), primi = [], altri = [];
    voci.forEach(function (v) {
      var i = v.k.indexOf(n);
      if (i === 0 || (i > 0 && /\W/.test(v.k[i - 1]))) primi.push(v); else if (i > 0) altri.push(v);
    });
    var ok = primi.concat(altri).slice(0, 6);
    if (ok.length) return { ok: ok };
    /* parola scritta male: la più vicina */
    var meglio = null, min = 3;
    voci.forEach(function (v) {
      v.k.split(/[^a-z0-9]+/).forEach(function (p) {
        if (p.length < 3 || Math.abs(p.length - n.length) > 2) return;
        var d = distanza(n, p); if (d < min && d < n.length / 2) { min = d; meglio = p; }
      });
    });
    return { ok: [], forse: meglio };
  }

  var box = null, ritorno = null;
  function chiudi() {
    if (!box) return;
    var b = box; box = null;
    document.documentElement.classList.remove('dm-blocco');
    b.classList.add('dm-via');
    setTimeout(function () { b.remove(); }, 320);
    if (ritorno && ritorno.isConnected) ritorno.focus({ preventScroll: true });
  }
  function cerca(testo) {
    testo = String(testo || '').trim();
    if (!testo) { box.querySelector('input').focus(); return; }
    chiudi();
    var i = $('ricerca-libera'); if (!i) return;
    var w = $('hero-trust');
    if ((location.pathname !== '/' || (w && getComputedStyle(w).display === 'none')) && window.tornaAllaHome) window.tornaAllaHome();
    i.value = testo;
    if (window.nascondiExtra) window.nascondiExtra();
    window.cercaTestoLibero();
    setTimeout(function () { var l = $('risultati'); if (l) l.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); }, 80);
  }
  function apri() {
    if (box) return;
    ritorno = document.activeElement;
    box = document.createElement('div');
    box.className = 'dm-cerca';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Cerca un vino');
    var idee = ['Barolo', 'Chianti', 'Bollicine', 'Toscana', 'Sicilia', 'Agrumi', 'Ciliegia'];
    box.innerHTML =
      '<div class="dm-cerca-in">' +
      '<div class="dm-cerca-alto"><img src="/img/restyle/logo-crema.png" alt="FORWINE"><button type="button" class="dm-chiudi" aria-label="Chiudi la ricerca">&times;</button></div>' +
      '<h2>Cosa vuoi stappare?</h2><div class="dm-modo" role="group" aria-label="Cosa cerchi"><button type="button" data-modo="vino" aria-pressed="true">Cerca un vino</button><button type="button" data-modo="piatto" aria-pressed="false">Cerca per piatto</button></div><p class="dm-guida">Scrivi un nome, una regione o un profumo.</p>' +
      '<form class="dm-barra" role="search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>' +
      '<input type="text" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-label="Cerca un vino" placeholder="Es. Barolo, Toscana, agrumi">' +
      '<button type="submit" aria-label="Avvia ricerca"><i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button></form>' +
      '<div class="dm-aiuti" aria-live="polite"></div>' +
      '<div class="dm-idee">' + idee.map(function (x) { return '<button type="button" data-q="' + x + '">' + x + '</button>'; }).join('') + '</div>' +
      '<div class="dm-risposta" aria-live="polite"></div>' +
      '<a class="dm-adv" href="https://www.sommelierwinebox.com/pages/selezione-stagionale" target="_blank" rel="sponsored noopener">' +
      '<span class="dm-adv-foto" aria-hidden="true"></span>' +
      '<span class="dm-adv-testo"><em>ADV · Partner FORWINE</em><b>Sommelier Wine Box</b><span>2 vini a 9 € <s>39 €</s></span></span>' +
      '<span class="dm-adv-vai">Scopri</span></a>' +
      '<small class="dm-adv-nota">Prima box di prova, spedizione esclusa; può seguire un club trimestrale, leggi le condizioni sul sito del partner. FORWINE può ricevere una commissione. Vietato ai minori di 18 anni.</small>' +
      '</div>';
    document.body.appendChild(box);
    document.documentElement.classList.add('dm-blocco');
    var input = box.querySelector('input'), aiuti = box.querySelector('.dm-aiuti'), qui = box;
    var modo = 'vino', risposta = box.querySelector('.dm-risposta'), pillole = box.querySelector('.dm-idee');
    var bottoni = function (l) { return l.map(function (x) { return '<button type="button" data-q="' + x + '">' + x + '</button>'; }).join(''); };
    var PIATTI = ['Carbonara', 'Orata al forno', 'Bistecca', 'Pizza', 'Sushi', 'Risotto ai funghi', 'Tiramisù'];
    function cambia(m) {
      modo = m;
      box.querySelectorAll('[data-modo]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.modo === m); });
      box.querySelector('.dm-guida').textContent = m === 'piatto' ? 'Scrivi cosa mangi: ti dico il vino più giusto.' : 'Scrivi un nome, una regione o un profumo.';
      input.placeholder = m === 'piatto' ? 'Es. spaghetti alle vongole' : 'Es. Barolo, Toscana, agrumi';
      pillole.innerHTML = bottoni(m === 'piatto' ? PIATTI : idee);
      input.value = ''; aiuti.innerHTML = ''; risposta.innerHTML = ''; qui.classList.remove('dm-scrivi');
    }
    function consiglia(testo, cat) {
      testo = String(testo || '').trim(); if (!testo) { input.focus(); return; }
      var P = window.fwPiatti, p = cat ? P.categoria(cat) : P.riconosci(testo);
      input.value = testo; aiuti.innerHTML = ''; qui.classList.add('dm-scrivi'); input.blur();
      if (!p) {
        risposta.innerHTML = '<p>Non conosco «' + esc(testo) + '». Di che tipo è?</p><div class="dm-famiglie">' + P.CATEGORIE.map(function (c) { return '<button type="button" data-fam="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
        return;
      }
      risposta.innerHTML = '<p>' + p.perche + '</p>' + P.scegli(p, '', 30).slice(0, 3).map(function (v, i) {
        return '<article class="fw-cf-col' + (i ? '' : ' dm-primo') + '"><p class="fw-role">' + (i ? 'In alternativa' : 'Il più giusto per ' + esc(testo.toLowerCase())) + '</p><h3>' + esc(v.nome) + '</h3><p class="dm-prezzo"><b>' + v.prezzo + '€</b> indicativi</p><p class="fw-cf-note">' + esc(v.motivo || '') + '</p>' +
          '<a class="fw-cf-link" href="https://www.amazon.it/s?k=' + encodeURIComponent(v.nome + ' vino') + '&tag=forwine-21" target="_blank" rel="sponsored noopener noreferrer">Vedi su Amazon (link affiliato)</a></article>';
      }).join('');
    }
    function aggiorna() {
      var q = input.value.trim();
      risposta.innerHTML = '';
      if (modo === 'piatto') { aiuti.innerHTML = ''; qui.classList.toggle('dm-scrivi', !!q); return; }
      if (q.length < 2) { aiuti.innerHTML = ''; qui.classList.remove('dm-scrivi'); return; }
      qui.classList.add('dm-scrivi');
      var s = suggerisci(q);
      var comePiatto = window.fwPiatti && window.fwPiatti.riconosci(q) ? '<button type="button" data-piatto="' + esc(q) + '"><span>Vino per <mark>' + esc(q) + '</mark></span><em>Piatto</em></button>' : '';
      if (comePiatto && !s.ok.length) { aiuti.innerHTML = comePiatto; return; }
      if (s.ok.length) {
        aiuti.innerHTML = s.ok.map(function (v) {
          var i = v.k.indexOf(norm(q));
          return '<button type="button" data-q="' + esc(v.c) + '"><span>' + esc(v.t.slice(0, i)) + '<mark>' + esc(v.t.slice(i, i + q.length)) + '</mark>' + esc(v.t.slice(i + q.length)) + '</span><em>' + v.g + '</em></button>';
        }).join('') + comePiatto;
      } else if (s.forse) {
        aiuti.innerHTML = '<button type="button" data-q="' + esc(s.forse) + '"><span>Forse cercavi <mark>' + esc(s.forse) + '</mark>?</span><em>Correzione</em></button>';
      } else {
        aiuti.innerHTML = '<p>Nessun suggerimento: prova con meno lettere.</p>';
      }
    }
    input.addEventListener('input', aggiorna);
    box.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); if (modo === 'piatto') consiglia(input.value); else cerca(input.value); });
    box.addEventListener('click', function (e) {
      if (e.target.closest('.dm-chiudi')) return chiudi();
      var t = e.target.closest('[data-modo],[data-fam],[data-piatto],[data-q]'); if (!t) return;
      if (t.dataset.modo) { cambia(t.dataset.modo); input.focus(); }
      else if (t.dataset.fam) consiglia(input.value, t.dataset.fam);
      else if (t.dataset.piatto) { var x = t.dataset.piatto; cambia('piatto'); consiglia(x); }
      else if (modo === 'piatto') consiglia(t.dataset.q);
      else cerca(t.dataset.q);
    });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') chiudi(); });
    input.focus({ preventScroll: true });
  }
  var prima = window.fwApriRicerca;
  window.fwApriRicerca = function (q) {
    /* senza argomenti si arriva da un indirizzo: /ricerca?q=barolo deve mostrare i risultati */
    if (typeof q !== 'string') { try { q = new URLSearchParams(location.search).get('q') || ''; } catch (e) { q = ''; } }
    if (q && prima) return prima.call(this, q);
    apri();
  };

  /* la lente nella barra della home apre la stessa schermata */
  var lente = document.querySelector('.search-bar-container .search-icon');
  if (lente) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'dm-lente'; b.setAttribute('aria-label', 'Apri la ricerca con i suggerimenti');
    b.innerHTML = '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>';
    lente.replaceWith(b);
    if ($('ricerca-libera')) $('ricerca-libera').placeholder = 'Cerca un vino…';
    b.addEventListener('click', apri);
  }
})();

/* La Tavola come percorso: persone, occasione, portate, tipo di consiglio, cosa cucini, risultato. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var sez = $('sezione-tavola'), P = window.fwPiatti;
  if (!sez || !P) return;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var OCCASIONI = [
    ['appuntamento', 'Appuntamento', '/img/restyle/occasione-appuntamento.webp'], ['amici_festa', 'Amici / Festa', '/img/restyle/occasione-amici.webp'],
    ['famiglia_grigliata', 'Famiglia', '/img/restyle/occasione-famiglia.webp'], ['relax', 'Cena tranquilla', '/img/restyle/occasione-relax.webp'],
    ['aperitivo', 'Aperitivo', '/img/restyle/occasione-aperitivo.webp'], ['regalo', 'Ospiti importanti', '/img/restyle/occasione-regalo.webp']
  ];
  var PORTATE = [['antipasto', 'Antipasto', 'l’antipasto', ['Bruschette', 'Salumi e formaggi', 'Crudi di pesce']],
    ['primo', 'Primo', 'il primo', ['Carbonara', 'Spaghetti alle vongole', 'Risotto ai funghi']],
    ['secondo', 'Secondo', 'il secondo', ['Bistecca', 'Orata al forno', 'Pollo arrosto']],
    ['dolce', 'Dolce', 'il dolce', ['Tiramisù', 'Crostata', 'Torta al cioccolato']]];
  var TETTI = [[15, 'fino a 15€'], [30, 'fino a 30€'], [60, 'fino a 60€'], [0, 'senza limite']];
  var S;
  function nuovo() { S = { passo: 'persone', n: 4, tetto: 30, occ: '', portate: [], modo: '', i: 0, piatti: {}, idx: {}, testo: '' }; }
  var box = document.createElement('div');
  box.className = 'dm-tv';
  sez.classList.add('dm-tavola');
  sez.appendChild(box);
  var scelte = function () { return PORTATE.filter(function (p) { return S.portate.indexOf(p[0]) > -1; }); };

  function testata(passo, titolo, sotto) {
    return '<div class="dm-tv-barra" role="img" aria-label="Passo ' + passo + ' di 5">' + [1, 2, 3, 4, 5].map(function (n) { return '<i' + (n <= passo ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
      (S.passo !== 'persone' ? '<button type="button" class="dm-tv-indietro" data-a="indietro">← Indietro</button>' : '') +
      '<h2>' + titolo + '</h2>' + (sotto ? '<p class="dm-tv-sotto">' + sotto + '</p>' : '');
  }
  /* posti attorno al tavolo rotondo: uno per persona (fino a 16 disegnati) */
  function posti() {
    var n = Math.min(S.n, 16), h = '';
    for (var i = 0; i < n; i++) {
      var ang = (i / n) * 2 * Math.PI - Math.PI / 2;
      h += '<i style="left:' + (50 + 46 * Math.cos(ang)).toFixed(2) + '%;top:' + (50 + 46 * Math.sin(ang)).toFixed(2) + '%"></i>';
    }
    return h;
  }
  function aggiornaOspiti() {
    var o = box.querySelector('.dm-tondo output');
    o.firstChild.textContent = S.n; o.lastChild.textContent = S.n === 1 ? 'persona' : 'persone';
    box.querySelector('.dm-posti').innerHTML = posti();
    box.querySelectorAll('.dm-chip-n button').forEach(function (c) {
      var on = +c.getAttribute('data-v') === S.n; c.setAttribute('aria-pressed', on);
      if (on) { var r = c.parentNode; r.scrollTo({ left: c.offsetLeft - (r.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' }); }
    });
    o.classList.remove('dm-pop'); void o.offsetWidth; o.classList.add('dm-pop');
  }
  var VISTE = {
    persone: function () {
      var chip = '';
      for (var k = 1; k <= 30; k++) chip += '<button type="button" data-a="n" data-v="' + k + '" aria-pressed="' + (S.n === k) + '">' + k + '</button>';
      var TT = [[15, '15', 'fino a'], [30, '30', 'fino a'], [60, '60', 'fino a'], [0, '∞', 'senza limite']];
      return testata(1, 'Quanti siete a cena?') +
        '<div class="dm-ospiti"><div class="dm-tondo"><div class="dm-posti" aria-hidden="true">' + posti() + '</div>' +
        '<button type="button" class="dm-pm" data-a="meno" aria-label="Una persona in meno">−</button>' +
        '<output aria-live="polite"><b>' + S.n + '</b><span>' + (S.n === 1 ? 'persona' : 'persone') + '</span></output>' +
        '<button type="button" class="dm-pm" data-a="piu" aria-label="Una persona in più">+</button></div>' +
        '<div class="dm-chip-n" role="group" aria-label="Numero di persone">' + chip + '</div></div>' +
        '<h3 class="dm-spesa-t"><i class="fa-solid fa-wine-bottle" aria-hidden="true"></i> Quanto vuoi spendere per una bottiglia?</h3>' +
        '<div class="dm-spesa" role="group" aria-label="Spesa per bottiglia">' + TT.map(function (t) { return '<button type="button" data-a="tetto" data-v="' + t[0] + '" aria-pressed="' + (S.tetto === t[0]) + '"><small>' + t[2] + '</small><b>' + t[1] + (t[0] ? '<em>€</em>' : '') + '</b></button>'; }).join('') + '</div>' +
        '<button type="button" class="dm-avanti" data-a="vai" data-v="occasione">Avanti</button>';
    },
    occasione: function () {
      return testata(2, 'Che occasione è?') + '<div class="dm-griglia">' + OCCASIONI.map(function (o) {
        return '<button type="button" class="dm-scheda" data-a="occ" data-v="' + o[0] + '"><img src="' + o[2] + '" alt=""><b>' + o[1] + '</b></button>';
      }).join('') + '</div>';
    },
    portate: function () {
      return testata(3, 'Com’è composta la cena?', 'Tocca tutte le portate che servi.') + '<div class="dm-portate">' + PORTATE.map(function (p) {
        return '<button type="button" data-a="portata" data-v="' + p[0] + '" aria-pressed="' + (S.portate.indexOf(p[0]) > -1) + '"><b>' + p[1] + '</b><i aria-hidden="true"></i></button>';
      }).join('') + '</div><button type="button" class="dm-avanti" data-a="vai" data-v="modo"' + (S.portate.length ? '' : ' disabled') + '>Avanti</button>';
    },
    modo: function () {
      var bott = '<i class="fa-solid fa-wine-bottle" aria-hidden="true"></i>';
      return testata(4, 'Come vuoi i consigli?') +
        '<div class="dm-modi"><button type="button" data-a="modo" data-v="tante">' + bott + bott + bott + '<b>Un vino per ogni portata</b><span>Antipasto, primo, secondo, dolce: ognuno il suo.</span></button>' +
        '<button type="button" data-a="modo" data-v="uno">' + bott + '<b>Un solo vino</b><span>Una scelta che accompagna tutta la cena.</span></button></div>';
    },
    cucina: function () {
      var lista = scelte(), p = lista[S.i];
      var fatti = lista.slice(0, S.i).map(function (x) { return '<li><em>' + x[1] + '</em>' + esc(S.piatti[x[0]].testo) + '</li>'; }).join('');
      return testata(5, 'Cosa cucini per ' + p[2] + '?', 'Portata ' + (S.i + 1) + ' di ' + lista.length + '. Scrivilo come lo diresti.') +
        (fatti ? '<ul class="dm-fatti">' + fatti + '</ul>' : '') +
        '<form class="dm-chat"><input type="text" id="dm-piatto" autocomplete="off" aria-label="Cosa cucini per ' + p[2] + '" placeholder="Es. ' + p[3][0].toLowerCase() + '" enterkeyhint="send"><button type="submit">Invia</button></form>' +
        '<div class="dm-tv-errore" role="status"></div>' +
        '<div class="dm-pillole">' + p[3].map(function (e) { return '<button type="button" data-a="esempio" data-v="' + e + '">' + e + '</button>'; }).join('') + '</div>';
    },
    risultato: function () { return risultato(); }
  };

  function scheda(v, chiave, ruolo, piatto, perche, bott, altre) {
    var fav = []; try { fav = JSON.parse(localStorage.getItem('forwine_preferiti') || '[]'); } catch (e) {}
    var f = fav.indexOf(v.nome) > -1;
    return '<article class="fw-cf-col"><button type="button" class="fw-heart" data-nome="' + esc(v.nome) + '" aria-label="Salva in cantina" style="color:' + (f ? '#8E2436' : '#B5A58F') + '"><i class="' + (f ? 'fa-solid' : 'fa-regular') + ' fa-heart"></i></button>' +
      '<p class="fw-role">' + esc(ruolo) + (piatto ? ' · ' + esc(piatto) : '') + '</p><h3>' + esc(v.nome) + '</h3>' +
      '<p class="dm-prezzo"><b>' + v.prezzo + '€</b> × ' + bott + (bott === 1 ? ' bottiglia' : ' bottiglie') + '</p>' +
      '<p class="fw-cf-note">' + esc(perche) + ' ' + esc(v.motivo || '') + (S.tetto && v.prezzo > S.tetto ? ' <strong>Costa più di quanto avevi indicato.</strong>' : '') + '</p>' +
      '<a class="fw-cf-link" href="https://www.amazon.it/s?k=' + encodeURIComponent(v.nome + ' vino') + '&tag=forwine-21" target="_blank" rel="sponsored noopener noreferrer">Vedi su Amazon (link affiliato)</a>' +
      (altre ? '<button type="button" class="dm-cambia" data-a="cambia" data-v="' + chiave + '">Cambia vino</button>' : '') + '</article>';
  }
  function risultato() {
    var lista = scelte(), usati = {}, carte = '', voci = [], tot = 0;
    if (S.modo === 'uno') {
      var punti = viniDatabase.map(function (v) {
        var s = 0, ok = 0;
        lista.forEach(function (p) { var x = P.voto(v, S.piatti[p[0]].piatto, S.occ); if (x >= 0) { s += x; ok++; } });
        return { v: v, s: s, ok: ok };
      }).filter(function (x) { return x.ok && (!S.tetto || x.v.prezzo <= S.tetto); }).sort(function (a, b) { return b.ok - a.ok || b.s - a.s; });
      if (punti.length) {
        punti = punti.filter(function (x) { return x.ok === punti[0].ok; }).slice(0, 8);
        var w = punti[(S.idx.tutta || 0) % punti.length].v;
        var coperte = lista.filter(function (p) { return P.voto(w, S.piatti[p[0]].piatto, S.occ) >= 0; });
        var fuori = lista.filter(function (p) { return coperte.indexOf(p) < 0; }).map(function (p) { return p[1].toLowerCase(); });
        var bott = Math.ceil(S.n * Math.min(lista.length, 3) / 6);
        carte = scheda(w, 'tutta', 'Per tutta la cena', '', 'Si abbina a: ' + coperte.map(function (p) { return S.piatti[p[0]].testo.toLowerCase(); }).join(', ') + '.' + (fuori.length ? ' Meno adatto a: ' + fuori.join(', ') + '.' : ''), bott, punti.length > 1);
        voci.push(w.nome + ' × ' + bott); tot = w.prezzo * bott;
      }
    } else {
      var bt = Math.ceil(S.n / 6);
      lista.forEach(function (p) {
        var d = S.piatti[p[0]], c = P.scegli(d.piatto, S.occ, S.tetto).filter(function (v) { return !usati[v.nome]; });
        if (!c.length) return;
        var w = c[(S.idx[p[0]] || 0) % c.length]; usati[w.nome] = 1;
        carte += scheda(w, p[0], p[1], d.testo, d.piatto.perche, bt, c.length > 1);
        voci.push(p[1] + ' (' + d.testo + '): ' + w.nome + ' × ' + bt); tot += w.prezzo * bt;
      });
    }
    S.testo = 'La mia tavola con FORWINE (' + S.n + ' persone)\n' + voci.join('\n') + '\nTotale indicativo: ' + tot + '€';
    return '<button type="button" class="dm-tv-indietro" data-a="ricomincia">← Nuova cena</button><h2>La tua tavola è pronta</h2>' +
      '<p class="dm-tv-sotto">' + S.n + ' persone · totale indicativo ' + tot + '€</p>' +
      (carte ? '<div class="dm-vini">' + carte + '</div>' : '<p class="dm-tv-sotto">Non ho trovato un vino con questi limiti: alza la spesa a bottiglia.</p>') +
      '<div class="dm-pillole"><button type="button" data-a="copia">Copia la lista</button><button type="button" data-a="whatsapp">Invia su WhatsApp</button></div>' +
      '<p class="dm-tv-nota">Calcolo: un calice da 125 ml a persona per portata, sei calici a bottiglia. Prezzi indicativi.</p>';
  }

  function mostra(scorri) {
    box.innerHTML = VISTE[S.passo]();
    sez.classList.toggle('dm-apparecchiata', S.passo === 'risultato');
    if (scorri !== false) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function vai(p) { S.passo = p; mostra(); }
  function invia(testo, cat) {
    var p = scelte()[S.i], errore = box.querySelector('.dm-tv-errore');
    testo = String(testo || '').trim();
    if (!testo) { errore.textContent = 'Scrivi cosa prepari, poi premi Invia.'; return; }
    var piatto = cat ? P.categoria(cat) : P.riconosci(testo);
    if (!piatto) {
      /* parola sconosciuta: lo dico e chiedo la famiglia del piatto */
      errore.innerHTML = 'Non conosco «' + esc(testo) + '». Di che tipo è?<div class="dm-pillole">' + P.CATEGORIE.map(function (c) { return '<button type="button" data-a="famiglia" data-v="' + c[0] + '" data-t="' + esc(testo) + '">' + c[1] + '</button>'; }).join('') + '</div>';
      return;
    }
    S.piatti[p[0]] = { testo: testo, piatto: piatto };
    if (S.i + 1 < scelte().length) { S.i++; mostra(); } else vai('risultato');
  }

  box.addEventListener('submit', function (e) { e.preventDefault(); invia($('dm-piatto').value); });
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    var a = b.getAttribute('data-a'), v = b.getAttribute('data-v');
    if (a === 'meno' || a === 'piu') { S.n = Math.min(30, Math.max(1, S.n + (a === 'piu' ? 1 : -1))); aggiornaOspiti(); return; }
    if (a === 'n') { S.n = +v; aggiornaOspiti(); return; }
    if (a === 'tetto') { S.tetto = +v; b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); return; }
    if (a === 'vai') return vai(v);
    if (a === 'occ') { S.occ = v; return vai('portate'); }
    if (a === 'portata') {
      var i = S.portate.indexOf(v); if (i > -1) S.portate.splice(i, 1); else S.portate.push(v);
      b.setAttribute('aria-pressed', i < 0); box.querySelector('.dm-avanti').disabled = !S.portate.length; return;
    }
    if (a === 'modo') { S.modo = v; S.i = 0; S.idx = {}; return vai('cucina'); }
    if (a === 'esempio') return invia(v);
    if (a === 'famiglia') return invia(b.getAttribute('data-t'), v);
    if (a === 'cambia') { S.idx[v] = (S.idx[v] || 0) + 1; return mostra(false); }
    if (a === 'ricomincia') { nuovo(); return mostra(); }
    if (a === 'whatsapp') { window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(S.testo), '_blank', 'noopener'); return; }
    if (a === 'copia') {
      if (navigator.clipboard) navigator.clipboard.writeText(S.testo).then(function () { if (window.fwToast) window.fwToast('Lista copiata.'); }, function () {});
      return;
    }
    if (a === 'indietro') {
      if (S.passo === 'cucina' && S.i > 0) { S.i--; return mostra(); }
      return vai({ occasione: 'persone', portate: 'occasione', modo: 'portate', cucina: 'modo' }[S.passo]);
    }
  });
  nuovo(); mostra(false);
})();

/* Pagina «Scheda tecnica»: bottiglia in 3D per le cantine partner (dalla loro foto vera), foto per le altre, poi tutta la scheda. */
(function () {
  'use strict';
  if (typeof viniDatabase === 'undefined') return;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var SCENE = { rosso: '#531B24', bianco: '#8A7650', rosato: '#9B5560', bollicine: '#6F6250', dolce: '#7A4A2C', fortificato: '#3A161A', orange: '#8F5230' };
  var TIPI = { rosso: 'Rosso', bianco: 'Bianco', rosato: 'Rosato', bollicine: 'Bollicine', dolce: 'Dolce', fortificato: 'Fortificato', orange: 'Orange' };
  var PIATTI = { carne_rossa: 'carne rossa', carne_bianca: 'carne bianca', pesce: 'pesce magro e frutti di mare', pesce_grasso: 'pesce grasso', primi: 'primi piatti', pizza: 'pizza', formaggi: 'formaggi', etnico: 'cucina etnica', vegan: 'piatti vegetariani', veg: 'piatti vegetariani', dolce: 'dolci', dessert: 'dolci', aperitivo: 'aperitivo', grigliata: 'grigliate', salumi: 'salumi' };
  var OCC = { appuntamento: 'appuntamento', cena_amici: 'cena tra amici', festa: 'festa', divano: 'serata sul divano', pranzo_domenica: 'pranzo della domenica', grigliata: 'grigliata', aperitivo: 'aperitivo', regalo: 'regalo' };
  var THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  var fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var aperta = null;

  function eur(n) { return (Math.round(n * 100) / 100).toFixed(2).replace('.', ',') + ' €'; }
  function unici(l) { return (l || []).filter(function (x, i, a) { return a.indexOf(x) === i; }); }

  /* ---------- three.js solo quando serve ---------- */
  var promessa = null;
  function caricaThree() {
    if (window.THREE) return Promise.resolve();
    if (!promessa) promessa = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = THREE_URL; s.onload = ok; s.onerror = function () { promessa = null; no(new Error('three')); };
      document.head.appendChild(s);
    });
    return promessa;
  }

  /* ---------- la bottiglia: forma presa dal contorno della foto, foto proiettata sul davanti ---------- */
  function bottiglia3D(host, src, onPronta) {
    var T = window.THREE, img = new Image(), vivo = true, raf = 0, ro, renderer;
    img.onload = function () { try { costruisci(); } catch (err) { if (renderer) { try { renderer.dispose(); } catch (x) {} } onPronta(false); } };
    function costruisci() {
      if (!vivo) return;
      var w = img.naturalWidth, h = img.naturalHeight;
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      var cx = cv.getContext('2d', { willReadFrequently: true });
      cx.drawImage(img, 0, 0);
      var d = cx.getImageData(0, 0, w, h).data, L = [], R = [], y0 = -1, y1 = -1, y, x;
      for (y = 0; y < h; y++) {
        var a = -1, b = -1;
        for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 200) { if (a < 0) a = x; b = x + 1; }
        L.push(a); R.push(b);
        if (a >= 0) { if (y0 < 0) y0 = y; y1 = y; }
      }
      if (y0 < 0) throw new Error('vuota');
      for (y = 0; y < h; y++) if (L[y] < 0) { L[y] = y < y0 ? L[y0] : L[y1]; R[y] = y < y0 ? R[y0] : R[y1]; }
      var passo = 3, pts = [], H = 3, s = H / (y1 - y0), rows = [];
      for (y = y0; y <= y1; y += passo) rows.push(y);
      if (rows[rows.length - 1] !== y1) rows.push(y1);
      var rr = rows.map(function (r) { return Math.max(1, (R[r] - L[r]) / 2 - 1.2); });
      var lisci = rr.map(function (v, i) { var a = rr[Math.max(0, i - 1)], c = rr[Math.min(rr.length - 1, i + 1)]; return (a + v * 2 + c) / 4; });
      pts.push(new T.Vector2(0, -H / 2));
      for (var i = rows.length - 1; i >= 0; i--) pts.push(new T.Vector2(lisci[i] * s, (y1 - rows[i]) * s - H / 2));
      pts.push(new T.Vector2(0, H / 2));
      /* texture nitida e texture sfocata (il retro: l'etichetta posteriore non c'è, quindi resta una macchia crema) */
      var fondo = cx.getImageData(Math.round(w / 2), Math.round(y0 + (y1 - y0) * 0.35), 1, 1).data;
      var nitida = document.createElement('canvas'); nitida.width = w; nitida.height = h;
      var nx = nitida.getContext('2d'); nx.fillStyle = 'rgb(' + fondo[0] + ',' + fondo[1] + ',' + fondo[2] + ')'; nx.fillRect(0, 0, w, h); nx.drawImage(img, 0, 0);
      var piccola = document.createElement('canvas'); piccola.width = Math.max(4, w >> 4); piccola.height = Math.max(8, h >> 4);
      var px = piccola.getContext('2d'); px.imageSmoothingQuality = 'high'; px.drawImage(nitida, 0, 0, piccola.width, piccola.height);
      var sfocata = document.createElement('canvas'); sfocata.width = w; sfocata.height = h;
      var sx = sfocata.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(piccola, 0, 0, w, h);

      /* retro: etichetta posteriore neutra (tinta unita, righe di testo e codice a barre) al posto della macchia sfocata */
      (function () {
        var cxm = Math.round(w / 2), run = null, cur = null, lum = function (xx, yy) { var i = (yy * w + xx) * 4; return d[i + 3] > 200 ? d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11 : 0; };
        for (var yy = y0; yy <= y1; yy++) {
          var rad = (R[yy] - L[yy]) / 2 - 7, a1 = lum(Math.round(cxm - rad), yy), a2 = lum(Math.round(cxm + rad), yy), ok = rad > 6 && a1 > 165 && a2 > 165;
          if (ok) { if (!cur) cur = [yy, yy]; else cur[1] = yy; } else if (cur) { if (!run || cur[1] - cur[0] > run[1] - run[0]) run = cur; cur = null; }
        }
        if (cur && (!run || cur[1] - cur[0] > run[1] - run[0])) run = cur;
        if (!run || run[1] - run[0] < 40) return;
        var la = run[0], lb = run[1], hh = lb - la, rg = 0, gg = 0, bb = 0, n = 0;
        for (yy = la; yy <= lb; yy += 3) { var i2 = (yy * w + Math.round(L[yy] + 8)) * 4; rg += d[i2]; gg += d[i2 + 1]; bb += d[i2 + 2]; n++; }
        sx.fillStyle = 'rgb(' + Math.round(rg / n) + ',' + Math.round(gg / n) + ',' + Math.round(bb / n) + ')'; sx.fillRect(0, la, w, hh + 1);
        sx.fillStyle = 'rgba(70,52,52,.5)';
        [[0.16, 0.5], [0.24, 0.62], [0.32, 0.44], [0.4, 0.56], [0.48, 0.38]].forEach(function (l) { var ww = w * 0.3 * l[1] * 1.6; sx.fillRect(cxm - ww / 2, la + hh * l[0], ww, 2); });
        sx.fillStyle = 'rgba(40,30,30,.8)';
        for (var bx = 0; bx < 34; bx++) if ((bx * 7 + 3) % 5 < 3) sx.fillRect(cxm - 17 + bx, la + hh * 0.72, 1 + (bx % 3 === 0 ? 1 : 0), hh * 0.18);
      })();

      var scena = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.1, 50);
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setClearColor(0x000000, 0);
      renderer.outputEncoding = T.sRGBEncoding;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      host.appendChild(renderer.domElement);

      /* riflessi: un piccolo studio fotografico con due softbox, usato solo per il vetro */
      var studio = new T.Scene(); studio.background = new T.Color(0.06, 0.05, 0.05);
      [[-6, 3, 4, 5, 8, 5], [6, 2, -3, 3, 7, 3], [0, 7, 0, 8, 3, 2.5]].forEach(function (p) {
        var m = new T.Mesh(new T.PlaneGeometry(p[3], p[4]), new T.MeshBasicMaterial({ color: new T.Color(p[5], p[5], p[5]), side: T.DoubleSide }));
        m.position.set(p[0], p[1], p[2]); m.lookAt(0, 0, 0); studio.add(m);
      });
      var pm = new T.PMREMGenerator(renderer), env = pm.fromScene(studio, 0.03); scena.environment = env.texture; pm.dispose();

      function tex(c) { var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; }
      var t1 = tex(nitida), t2 = tex(sfocata);
      function materiale(t) { return new T.MeshPhysicalMaterial({ map: t, roughness: 0.34, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.12, envMapIntensity: 0.55 }); }
      function geo(inizio) {
        var g = new T.LatheGeometry(pts, 72, inizio, Math.PI), pos = g.attributes.position, uv = g.attributes.uv;
        for (var k = 0; k < pos.count; k++) {
          var yy = pos.getY(k), row = y1 - (yy + H / 2) / s, rr0 = Math.max(0, Math.min(h - 1, Math.round(row)));
          var cc = (L[rr0] + R[rr0]) / 2;
          uv.setXY(k, (cc + pos.getX(k) / s) / w, 1 - row / h);
        }
        return g;
      }
      var gruppo = new T.Group(), davanti = new T.Mesh(geo(-Math.PI / 2), materiale(t1)), dietro = new T.Mesh(geo(Math.PI / 2), materiale(t2));
      gruppo.add(davanti, dietro); scena.add(gruppo);
      /* ombra a terra */
      var oc = document.createElement('canvas'); oc.width = oc.height = 128;
      var ox = oc.getContext('2d'), gr = ox.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ox.fillStyle = gr; ox.fillRect(0, 0, 128, 128);
      var ombra = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(oc), transparent: true, depthWrite: false }));
      ombra.rotation.x = -Math.PI / 2; ombra.position.y = -H / 2 - 0.01; scena.add(ombra);
      scena.add(new T.AmbientLight(0xffffff, 0.8));
      var luce = new T.DirectionalLight(0xffffff, 0.55); luce.position.set(-3, 4, 5); scena.add(luce);
      var contro = new T.DirectionalLight(0xffe9d6, 0.4); contro.position.set(4, 2, -4); scena.add(contro);

      function misura() {
        var bw = host.clientWidth || 300, bh = host.clientHeight || 400;
        renderer.setSize(bw, bh, false); cam.aspect = bw / bh;
        var dist = (H * 0.62) / Math.tan(cam.fov * Math.PI / 360);
        dist = Math.max(dist, (0.9 / cam.aspect) / Math.tan(cam.fov * Math.PI / 360));
        cam.position.set(0, 0.9, dist); cam.lookAt(0, -0.05, 0); cam.updateProjectionMatrix();
        disegna();
      }
      function disegna() { renderer.render(scena, cam); }

      /* trascinare per girare; da fermo gira piano da sola */
      var rot = -0.5, vel = 0, giu = false, ultimoX = 0, ultimaMossa = 0, ultimo = performance.now();
      gruppo.rotation.y = rot;
      var el = renderer.domElement;
      el.style.touchAction = 'pan-y';
      el.addEventListener('pointerdown', function (e) { giu = true; ultimoX = e.clientX; vel = 0; try { el.setPointerCapture(e.pointerId); } catch (x) {} el.style.cursor = 'grabbing'; });
      el.addEventListener('pointermove', function (e) {
        if (!giu) return;
        var dx = e.clientX - ultimoX; ultimoX = e.clientX; rot += dx * 0.012; vel = dx * 0.012 * 60; ultimaMossa = performance.now();
      });
      function su() { giu = false; el.style.cursor = 'grab'; ultimaMossa = performance.now(); }
      el.addEventListener('pointerup', su); el.addEventListener('pointercancel', su);
      function ciclo(t) {
        raf = requestAnimationFrame(ciclo);
        var dt = Math.min(0.05, (t - ultimo) / 1000); ultimo = t;
        if (document.hidden) return;
        if (!giu) {
          rot += vel * dt; vel *= Math.pow(0.04, dt);
          if (!fermo && t - ultimaMossa > 1800) rot += 0.45 * dt;
        }
        gruppo.rotation.y = rot; disegna();
      }
      ro = new ResizeObserver(misura); ro.observe(host);
      misura(); raf = requestAnimationFrame(ciclo);
      onPronta(true);
    }
    img.onerror = function () { onPronta(false); };
    img.src = src;
    return {
      distruggi: function () {
        vivo = false; cancelAnimationFrame(raf); if (ro) ro.disconnect();
        if (renderer) { renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement); }
      }
    };
  }

  /* ---------- contenuto della scheda ---------- */
  function riga(t, v) {
    if (!v || (Array.isArray(v) && !v.length)) return '';
    var corpo = Array.isArray(v) ? v.map(esc).join('<br>') : esc(v);
    return '<div><dt>' + esc(t) + '</dt><dd>' + corpo + '</dd></div>';
  }
  function datiVino(v, parte, C) {
    var abb = unici((v.piatti || []).map(function (p) { return PIATTI[p] || p.replace(/_/g, ' '); })).join(', ');
    var occ = unici((v.occasioni || []).map(function (o) { return OCC[o] || o.replace(/_/g, ' '); })).join(', ');
    var prov = [v.regione, v.paese].filter(Boolean).join(', ');
    var righe = '';
    if (parte) {
      righe = riga('Denominazione', v.denominazione) + riga('Vitigni', v.vitigno) + riga('Tipologia', TIPI[v.tipo]) + riga('Provenienza', prov) +
        riga('Cantina', C.ragioneSociale + ', ' + C.sede) + riga('Annata a listino', v.annataListino) + riga('Viticoltura', v.viticoltura) +
        riga('Vinificazione', v.vinificazione) + riga('Gradazione', v.gradazione) + riga('Temperatura di servizio', v.servizio) + riga('Abbinamenti della cantina', v.abbinamentoCantina) + riga('Profilo organolettico', v.descrizione) + riga('Profumi e note', v.aroma) +
        riga('Periodo di godibilità', v.godibilita) + riga('Storico annate', v.annate) + riga('Formati e prezzi', v.formati) +
        riga('Premi', v.premi) + riga('Abbinamenti FORWINE', abb) + riga('Occasioni', occ) + riga('Perché lo consigliamo', v.motivo) + riga('Disponibilità', v.stato);
    } else {
      righe = riga('Tipologia', TIPI[v.tipo]) + riga('Provenienza', prov) + riga('Valutazione', v.valutazione && (v.valutazione + ' su 5')) +
        riga('Profumi e note', v.aroma) + riga('Servire a', v.temperatura) + riga('Abbinamenti', abb) + riga('Occasioni', occ) + riga('Perché lo consigliamo', v.motivo);
    }
    return righe;
  }
  function prezzoBlocco(v, parte) {
    if (window.SES && window.SES.is(v)) {
      var l = v.varianti && v.varianti.length ? v.varianti : null;
      return '<div class="dm-sk-prezzo"><span class="dm-sk-p">' + (typeof v.prezzo === 'number' ? (l && l.length > 1 ? 'da ' + eur(Math.min.apply(null, l.map(function (x) { return x.prezzo; }))) : eur(v.prezzo)) : 'Su richiesta') + '</span>' +
        (l ? l.map(function (x) { return '<span class="dm-sk-n">' + esc(x.etichetta) + ': ' + eur(x.prezzo) + (x.nota ? ' (' + esc(x.nota) + ')' : '') + '</span>'; }).join('') : '') +
        '<span class="dm-sk-n">Prezzo indicativo dal listino della cantina.</span></div>';
    }
    if (!parte) return '<div class="dm-sk-prezzo"><span class="dm-sk-p">circa ' + esc(v.prezzo) + ' €</span><span class="dm-sk-n">Prezzo indicativo: verifica sul negozio.</span></div>';
    if (v.prezzoSuRichiesta || typeof v.prezzo !== 'number') return '<div class="dm-sk-prezzo"><span class="dm-sk-p">Su richiesta</span><span class="dm-sk-n">Etichetta senza prezzo comunicato dalla cantina.</span></div>';
    var unico = window.CMT && window.CMT.is(v) ? window.CMT.cantina.notaListino : '';
    if (unico) return '<div class="dm-sk-prezzo"><span class="dm-sk-p">' + eur(v.prezzo) + '</span><span class="dm-sk-n">' + esc(v.formato + ', ' + unico) + '.</span>' +
      (v.formati ? '<span class="dm-sk-n">Altri formati: ' + esc(v.formati.slice(1).join(', ')) + '.</span>' : '') + '</div>';
    return '<div class="dm-sk-prezzo"><span class="dm-sk-p">' + eur(v.prezzo) + '</span><span class="dm-sk-n">750 mL, ' + esc(window.PAP.cantina.notaListino) + '.</span></div>';
  }

  function apri(nome, daCard) {
    if (aperta) return;
    var v = viniDatabase.find(function (x) { return x.nome === nome; }); if (!v) return;
    var PAP = window.PAP, SES = window.SES, ses = !!(SES && SES.is(v)), cmt = !!(window.CMT && window.CMT.is(v)), parte = ses || cmt || !!(PAP && PAP.is(v)), C = parte ? (ses ? SES : cmt ? window.CMT : PAP).cantina : null;
    var tinta = SCENE[v.tipo] || SCENE.rosso;
    var fav = []; try { fav = JSON.parse(localStorage.getItem('forwine_preferiti') || '[]'); } catch (e) {}
    var f = fav.indexOf(v.nome) > -1;
    var wa = 'https://api.whatsapp.com/send?text=' + encodeURIComponent('🍷 ' + v.nome + ' (' + fwCirca(v) + v.prezzo + '€), trovato con FORWINE: ' + location.href.split('#')[0]);
    var amazon = 'https://www.amazon.it/s?k=' + encodeURIComponent(v.nome + ' vino') + '&tag=forwine-21';
    var svg = '';
    if (!(parte && v.foto)) { var s0 = daCard && daCard.querySelector('.fw-bottle .fw-bottle-svg'); svg = s0 ? s0.outerHTML : ''; }
    var chips = (parte ? '<span class="dm-sk-chip dm-sk-oro"><i class="fa-solid fa-award" aria-hidden="true"></i> ' + esc(C.nomeBreve) + ' · Cantina partner</span>' : '') +
      (TIPI[v.tipo] ? '<span class="dm-sk-chip">' + esc(TIPI[v.tipo]) + '</span>' : '');
    var sito = ses && window.FORWINE_LINK ? window.FORWINE_LINK.url('sesi', v.nome) : '';
    var acquisto = ses
      ? (sito ? '<a class="dm-sk-compra" href="' + esc(sito) + '" target="_blank" rel="noopener">Scopri sul sito della cantina</a>' : '')
      : parte
      ? '<button type="button" class="dm-sk-compra" data-pap-add="' + esc(v.nome) + '" data-pap-label="' + (/in produzione/i.test(v.stato || '') ? 'Chiedi disponibilità' : 'Acquista su WhatsApp') + '"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i>' + (/in produzione/i.test(v.stato || '') ? 'Chiedi disponibilità' : 'Acquista su WhatsApp') + '</button>'
      : '<a class="dm-sk-compra" href="' + amazon + '" target="_blank" rel="sponsored noopener noreferrer">Acquista su Amazon</a>';
    var fonte = parte
      ? '<p class="dm-sk-fonte">Fonte: schede tecniche e ' + esc(C.listino) + ' di ' + esc(C.ragioneSociale) + ', ' + esc(C.sede) + '. Gli abbinamenti sono la classificazione editoriale di FORWINE.</p>'
      : '<p class="dm-sk-fonte">Dati dal database FORWINE. Il pulsante Amazon è un link affiliato: in qualità di Affiliato Amazon ricevo un guadagno dagli acquisti idonei.</p>';

    var box = document.createElement('div');
    box.className = 'dm-sk'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Scheda tecnica di ' + v.nome);
    box.style.setProperty('--dm-tinta', tinta);
    box.innerHTML = '<div class="dm-sk-in"><div class="dm-sk-palco"><div class="dm-sk-alto"><span class="dm-sk-titolo">Scheda tecnica</span><button type="button" class="dm-sk-x" aria-label="Chiudi la scheda">&times;</button></div>' +
      '<div class="dm-sk-3d"></div>' +
      ((parte && v.foto) ? '<p class="dm-sk-hint">Trascina per ruotare la bottiglia</p>' : '') + '</div>' +
      '<div class="dm-sk-foglio"><div class="dm-sk-chips">' + chips + '</div><h2>' + esc(v.nome) + '</h2>' +
      (v.denominazione ? '<p class="dm-sk-sotto">' + esc(v.denominazione) + '</p>' : '') + prezzoBlocco(v, parte) +
      '<div class="dm-sk-azioni">' + acquisto + '<a class="dm-sk-cond" href="' + wa + '" target="_blank" rel="noopener noreferrer">Condividi</a></div>' +
      '<h3>Scheda tecnica</h3><dl class="dm-sk-dl">' + datiVino(v, parte, C) + '</dl>' + fonte + '</div></div>';
    var stage = box.querySelector('.dm-sk-3d'), palco = box.querySelector('.dm-sk-palco');
    var cuore = document.createElement('button');
    cuore.type = 'button'; cuore.className = 'fw-heart dm-sk-cuore'; cuore.setAttribute('data-nome', v.nome); cuore.setAttribute('aria-label', 'Salva in cantina');
    cuore.style.color = f ? '#8E2436' : '#B5A58F'; cuore.innerHTML = '<i class="' + (f ? 'fa-solid' : 'fa-regular') + ' fa-heart"></i>';
    palco.appendChild(cuore);

    var fotoSrc = v.foto || '', viewer = null;
    if (parte && fotoSrc) {
      stage.innerHTML = '<img class="dm-sk-foto" src="' + esc(fotoSrc) + '" alt="Bottiglia di ' + esc(v.nome) + '">';
      caricaThree().then(function () {
        if (!aperta || aperta.box !== box) return;
        var ok = false;
        try {
          viewer = bottiglia3D(stage, fotoSrc, function (riuscita) {
            if (riuscita) { stage.classList.add('dm-sk-pronto'); var im = stage.querySelector('.dm-sk-foto'); if (im) im.remove(); }
          });
        } catch (e) { ok = false; }
        if (aperta && aperta.box === box) aperta.viewer = viewer;
      }).catch(function () { /* senza rete o senza 3D resta la foto */ });
    } else {
      stage.innerHTML = svg ? '<div class="dm-sk-svg">' + svg + '</div>' : '';
    }

    document.body.appendChild(box);
    document.documentElement.classList.add('dm-blocco');
    aperta = { box: box, viewer: viewer };
    box.querySelector('.dm-sk-x').focus({ preventScroll: true });
    box.querySelector('.dm-sk-x').addEventListener('click', chiudi);
  }
  function chiudi() {
    if (!aperta) return;
    var a = aperta; aperta = null;
    if (a.viewer) a.viewer.distruggi();
    a.box.classList.add('dm-via');
    document.documentElement.classList.remove('dm-blocco');
    setTimeout(function () { a.box.remove(); }, 300);
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && aperta) chiudi(); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.dm-scheda-btn'); if (!b) return;
    e.preventDefault(); apri(b.dataset.vino, b.closest('.fw-res, .pap-card'));
  });
  window.dmScheda = apri;

  /* tasto «Scheda tecnica» sulle schede delle pagine cantina, al posto del riquadro a tendina */
  function tasti(sez) {
    [].forEach.call(sez.querySelectorAll('.pap-card'), function (card) {
      if (card.querySelector('.dm-scheda-btn')) return;
      var h = card.querySelector('h3'), nome = h && h.textContent.trim();
      var v = nome && viniDatabase.find(function (x) { return x.nome === nome; }); if (!v) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'dm-scheda-btn dm-scheda-card'; b.dataset.vino = nome;
      b.innerHTML = '<i class="fa-solid fa-' + (v.foto ? 'cube' : 'clipboard-list') + '" aria-hidden="true"></i> Scheda tecnica' + (v.foto ? ' <span class="dm-3d">3D</span>' : '');
      var vecchia = card.querySelector('details.pap-scheda');
      if (vecchia) vecchia.style.display = 'none';
      var piede = card.querySelector('.pap-foot');
      if (piede) piede.insertBefore(b, piede.firstChild); else card.appendChild(b);
    });
  }
  ['sezione-sesi', 'sezione-poggio', 'sezione-camatta'].forEach(function (id) {
    var sez = document.getElementById(id); if (!sez) return;
    new MutationObserver(function () { tasti(sez); }).observe(sez, { childList: true, subtree: true });
    tasti(sez);
  });
})();

/* Confronta: due calici a confronto e i campi in due schede. I campi e il calcolo sono quelli dell'app. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var s = $('sezione-confronta'); if (!s || !$('cf-0')) return;
  var form = s.querySelector('.fw-cf-form');
  s.classList.add('dm-cf');
  var titolo = $('cf-title'); if (titolo) titolo.textContent = 'Quale apri stasera?';
  var guida = s.querySelector('.fw-lead'); if (guida) guida.textContent = 'Metti i vini uno contro l’altro: scrivi i nomi e, se vuoi, scegli il piatto.';
  var scena = document.createElement('div');
  scena.className = 'dm-sfida';
  scena.innerHTML = '<img src="/img/restyle/confronta.webp" alt="Un calice di rosso e uno di bianco"><span aria-hidden="true">VS</span>';
  s.insertBefore(scena, form);
  [['cf-0', 'Primo vino', 'Es. Barolo'], ['cf-1', 'Secondo vino', 'Es. Chianti'], ['cf-2', 'Terzo, se vuoi', 'Facoltativo'], ['cf-piatto', 'Con quale piatto?', '']].forEach(function (c) {
    var campo = $(c[0]), l = document.createElement('label');
    l.className = 'dm-campo dm-' + c[0];
    l.innerHTML = '<b>' + c[1] + '</b>';
    campo.parentNode.insertBefore(l, campo);
    l.appendChild(campo);
    if (c[2]) campo.placeholder = c[2];
  });
})();

/* Home in ordine: titolo, ricerca, domanda del piatto, cantine partner che scorrono e banner fisso in basso. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var hero = $('hero-trust'), cima = document.querySelector('.dm-top'), testa = cima && cima.querySelector('.fw-hero-top');
  if (!hero || !testa) return;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- la ricerca: un solo grande pulsante, apre la schermata con i suggerimenti ---------- */
  var cerca = document.createElement('button');
  cerca.type = 'button';
  cerca.className = 'dm-trova';
  cerca.innerHTML = '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><span><b>Cerca vino o piatto</b><small>Barolo, carbonara, agrumi…</small></span><i class="fa-solid fa-arrow-right" aria-hidden="true"></i>';
  testa.appendChild(cerca);
  cerca.addEventListener('click', function () { window.fwApriRicerca(''); });

  /* ---------- cantine partner che scorrono: le bottiglie di tutte le cantine partner ----------
     Se in pagina c'è il riquadro con i loghi (#cp-home), il nastro va lì sotto i loghi,
     così «Cantine partner» compare una volta sola. */
  var CANTINE = [
    { dati: window.PAP, nome: 'Poggio al Pino', apri: 'apriPoggioAlPino' },
    { dati: window.SES, nome: 'Cantina SeSì', apri: 'apriCantinaSesi' },
    { dati: window.CMT, nome: 'Cà Matta', apri: 'apriCantinaCamatta' }
  ];
  var liste = CANTINE.map(function (c, i) {
    return c.dati && c.dati.vini ? c.dati.vini.filter(function (v) { return v.foto; }).map(function (v) { return { v: v, i: i }; }) : [];
  });
  var vini = [];
  for (var k = 0; liste.some(function (l) { return k < l.length; }); k++) liste.forEach(function (l) { if (l[k]) vini.push(l[k]); });
  if (vini.length) {
    var pezzi = vini.map(function (x) {
      return '<button type="button" class="dm-cantina" data-dm-cantina="' + x.i + '"><img src="' + x.v.foto + '" alt="" loading="lazy"><span><b>' + esc(x.v.nome) + '</b><small>' + esc(CANTINE[x.i].nome) + '</small></span></button>';
    }).join('') + '<button type="button" class="dm-cantina dm-entra-anche"><span><b>Sei una cantina?</b><small>Entra tra i partner</small></span></button>';
    var loghi = $('cp-home');
    var nastro = document.createElement(loghi ? 'div' : 'section');
    nastro.className = 'dm-partner' + (loghi ? ' dm-partner-loghi' : '');
    nastro.setAttribute('aria-label', 'Le etichette delle cantine partner');
    nastro.innerHTML = (loghi ? '' : '<h2>Cantine partner</h2>') + '<div class="dm-nastro"><div class="dm-giro"><div>' + pezzi + '</div><div aria-hidden="true">' + pezzi.replace(/<button /g, '<button tabindex="-1" ') + '</div></div></div>';
    var nota = loghi && loghi.querySelector('.cp-home-note');
    if (nota) nota.before(nastro); else if (loghi) loghi.appendChild(nastro); else cima.after(nastro);
    nastro.addEventListener('click', function (e) {
      var b = e.target.closest('.dm-cantina'); if (!b) return;
      if (b.classList.contains('dm-entra-anche')) { window.forwineApriEmailCollaborazione(e); return; }
      var f = window[CANTINE[+b.getAttribute('data-dm-cantina')].apri];
      if (typeof f === 'function') f();
    });
  }

  /* ---------- banner partner: solo in questa pagina, sempre visibile, sparisce sulle informazioni in fondo ---------- */
  var ad = document.createElement('div');
  ad.className = 'dm-adv dm-fisso';
  ad.setAttribute('role', 'region');
  ad.setAttribute('aria-label', 'Partner e Instagram');
  var SLIDE_ADV = '<a class="dm-bn-slide" href="https://www.sommelierwinebox.com/pages/selezione-stagionale" target="_blank" rel="sponsored noopener">' +
    '<span class="dm-adv-foto" aria-hidden="true"></span>' +
    '<span class="dm-adv-testo"><em>ADV · Partner FORWINE · 18+</em><b>Sommelier Wine Box</b><span>2 vini a 9 € <s>39 €</s> <small>+ spedizione</small></span></span>' +
    '<span class="dm-adv-vai">Scopri</span></a>';
  var SLIDE_IG = '<a class="dm-bn-slide dm-bn-igs" data-fw-ig href="https://www.instagram.com/forwine.app/" target="_blank" rel="noopener">' +
    '<span class="dm-bn-ig" aria-hidden="true"></span>' +
    '<span class="dm-adv-testo"><em>Seguici su Instagram</em><b>@forwine.app</b><span>Un abbinamento a settimana</span></span>' +
    '<span class="dm-adv-vai dm-vai-ig">Segui</span></a>';
  /* telefono: per prima la scheda Instagram; computer: per prima Sommelier Wine Box */
  var telefono = matchMedia('(pointer: coarse)').matches || window.innerWidth < 700;
  ad.innerHTML = '<div class="dm-bn-vista">' + (telefono ? SLIDE_IG + SLIDE_ADV : SLIDE_ADV + SLIDE_IG) + '</div>' +
    '<div class="dm-bn-punti"><button type="button" class="on" aria-label="Prima scheda"></button><button type="button" aria-label="Seconda scheda"></button></div>' +
    '<button type="button" class="dm-bn-x" aria-label="Chiudi il banner">&times;</button>';
  document.body.appendChild(ad);
  var chiuso = false;

  /* le due schede si alternano sempre, ogni 5 secondi; si possono anche spostare a mano */
  var slide = ad.querySelectorAll('.dm-bn-slide'), punti = ad.querySelectorAll('.dm-bn-punti button'), cur = 0, trascinando = false, ultimaMossa = 0;
  slide[0].classList.add('on'); slide[1].tabIndex = -1;
  ad.classList.toggle('dm-su-ig', slide[0].classList.contains('dm-bn-igs'));
  function mostraSlide(n) {
    n = (n + slide.length) % slide.length;
    if (n === cur) return;
    var vecchia = slide[cur], nuova = slide[n], avanti = true;
    vecchia.classList.remove('on'); vecchia.classList.add('out'); vecchia.tabIndex = -1;
    nuova.classList.remove('out'); nuova.classList.add('on'); nuova.tabIndex = 0;
    punti.forEach(function (p, i) { p.classList.toggle('on', i === n); });
    setTimeout(function () { vecchia.classList.remove('out'); }, 700);
    cur = n; ultimaMossa = Date.now();
    ad.classList.toggle('dm-su-ig', nuova.classList.contains('dm-bn-igs'));
  }
  setInterval(function () {
    if (trascinando || chiuso || ad.classList.contains('dm-nascosto') || document.hidden) return;
    if (Date.now() - ultimaMossa < 5000) return;
    mostraSlide(cur + 1);
  }, 500);
  punti.forEach(function (p, i) { p.addEventListener('click', function (e) { e.stopPropagation(); mostraSlide(i); }); });

  /* gesto laterale col dito (telefono): la prima volta apre Instagram, le volte dopo il banner si toglie.
     Con il mouse (computer): trascinando a destra o a sinistra cambi scheda. */
  var igGiaAperto = false, drag = null;
  function togli(dir) {
    chiuso = true;
    ad.style.translate = dir === 'giu' ? '0 140%' : (dir > 0 ? 130 : -130) + '% 0'; ad.style.opacity = '0';
    ad.inert = true; aggiorna();
  }
  var xb = ad.querySelector('.dm-bn-x');
  xb.addEventListener('click', function (e) { e.stopPropagation(); togli('giu'); });
  xb.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  /* mouse (computer): si trascina a destra o a sinistra per cambiare scheda */
  ad.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if (e.target.closest('.dm-bn-punti, .dm-bn-x')) return;
    drag = { x: e.clientX, y: e.clientY, dx: 0, mosso: false, t: Date.now() };
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.mosso && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { drag.mosso = true; trascinando = true; ad.classList.add('dm-trascina'); try { ad.setPointerCapture(e.pointerId); } catch (x) {} }
    if (drag.mosso) drag.dx = dx;
  });
  function fineMouse() {
    if (!drag) return;
    var d = drag; drag = null; trascinando = false; ad.classList.remove('dm-trascina');
    if (d.mosso) { ad._appena = true; setTimeout(function () { ad._appena = false; }, 80); if (Math.abs(d.dx) > 40) mostraSlide(cur + (d.dx < 0 ? 1 : -1)); }
  }
  window.addEventListener('pointerup', fineMouse); window.addEventListener('pointercancel', fineMouse);

  /* dito (telefono): scorrendo da sinistra a destra o da destra a sinistra, sul banner o poco sopra e sotto.
     La prima volta si apre Instagram; dopo il ritorno dal sito il banner si toglie. */
  var tc = null, MARGINE = 44;
  function nellaZona(y) {
    if (chiuso || ad.classList.contains('dm-nascosto')) return false;
    var r = ad.getBoundingClientRect();
    return y >= r.top - MARGINE && y <= r.bottom + MARGINE;
  }
  window.addEventListener('touchstart', function (e) {
    tc = null;
    if (e.touches.length !== 1) return;
    var t = e.touches[0];
    if (!nellaZona(t.clientY)) return;
    tc = { x: t.clientX, y: t.clientY, dx: 0, mosso: false, t: Date.now(), annullato: false };
  }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (!tc || tc.annullato) return;
    var t = e.touches[0], dx = t.clientX - tc.x, dy = t.clientY - tc.y;
    if (!tc.mosso) {
      if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { tc.annullato = true; return; } /* scorrimento verticale della pagina */
      if (Math.abs(dx) > 10 && Math.abs(dx) >= Math.abs(dy)) { tc.mosso = true; trascinando = true; ad.classList.add('dm-trascina'); }
    }
    if (tc.mosso) { tc.dx = dx; ad.style.translate = dx + 'px 0'; ad.style.opacity = String(Math.max(.3, 1 - Math.abs(dx) / 260)); }
  }, { passive: true });
  function fineTocco() {
    if (!tc) return;
    var d = tc; tc = null; trascinando = false; ad.classList.remove('dm-trascina');
    ad.style.translate = ''; ad.style.opacity = '';
    if (!d.mosso) return;
    ad._appena = true; setTimeout(function () { ad._appena = false; }, 120);
    var veloce = Math.abs(d.dx) / Math.max(1, Date.now() - d.t) > .4;
    if (!(Math.abs(d.dx) > 45 || (veloce && Math.abs(d.dx) > 24))) return;
    if (!igGiaAperto) { /* prima volta: si apre la pagina Instagram */
      igGiaAperto = true;
      ad._appena = false; var l = ad.querySelector('.dm-bn-igs'); if (l) l.click();
      return;
    }
    togli(d.dx > 0 ? 1 : -1); /* dopo il ritorno dal sito: il banner si toglie */
  }
  window.addEventListener('touchend', fineTocco); window.addEventListener('touchcancel', fineTocco);
  ad.addEventListener('click', function (e) { if (ad._appena) { e.preventDefault(); e.stopPropagation(); } }, true);
  var inFondo = new Set();
  function aggiorna() {
    var ris = $('risultati');
    var sullaHome = getComputedStyle(hero).display !== 'none' && !(ris && ris.style.display === 'block');
    var si = sullaHome && !inFondo.size && !chiuso;
    ad.classList.toggle('dm-nascosto', !si);
    if (!chiuso) ad.inert = !si;
    document.body.classList.toggle('dm-con-banner', si);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) inFondo.add(e.target); else inFondo.delete(e.target); });
      aggiorna();
    });
    ['faq', 'footer-forwine'].forEach(function (id) { if ($(id)) io.observe($(id)); });
  }
  var mo = new MutationObserver(aggiorna);
  [hero, $('risultati')].forEach(function (n) { if (n) mo.observe(n, { attributes: true, attributeFilter: ['style'] }); });
  aggiorna();

  /* ---------- banner Instagram: profilo, tre anteprime, pulsante ---------- */
  var faq = $('faq');
  if (faq && !document.querySelector('.dm-ig')) {
    var ig = document.createElement('section');
    ig.className = 'dm-ig';
    ig.setAttribute('aria-label', 'FORWINE su Instagram');
    ig.innerHTML = '<div class="dm-ig-testa"><span class="dm-ig-foto" aria-hidden="true"><span style="background-image:url(/img/restyle/instagram-logo.webp)"></span></span><span class="dm-ig-nome"><b>@forwine.app</b><small>Instagram · abbinamenti e vino</small></span></div>' +
      '<h2>Un abbinamento nuovo ogni settimana</h2>' +
      '<p>Reel brevi con il vino giusto per il piatto del momento. Li guardi su Instagram, li ritrovi qui in tre tocchi.</p>' +
      '<div class="dm-ig-rig" aria-hidden="true"><span style="background-image:url(/img/restyle/reel-1.webp)"></span><span style="background-image:url(/img/restyle/reel-2.webp)"></span><span style="background-image:url(/img/restyle/reel-3.webp)"></span></div>' +
      '<a class="dm-ig-btn" data-fw-ig href="https://www.instagram.com/forwine.app/" target="_blank" rel="noopener"><i class="fa-brands fa-instagram" aria-hidden="true"></i> Segui su Instagram</a>';
    faq.parentNode.insertBefore(ig, faq);
  }

  /* ---------- menu telefono «Guide agli abbinamenti»: porta alla home, dove scegli cosa mangi ---------- */
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('[data-fw2m="guide"]'); if (!g) return;
    e.preventDefault(); e.stopPropagation();
    var nav = document.querySelector('.mobile-nav, .fw2m-nav');
    if (nav) nav.classList.remove('active');
    document.body.classList.remove('fw2m-open');
    if (typeof window.tornaAllaHome === 'function' && getComputedStyle(hero).display === 'none') window.tornaAllaHome();
    setTimeout(function () {
      var w = $('wizard-container'); if (!w) return;
      var y = w.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }, 120);
  }, true);
})();

/* La mia cantina: i vini salvati col cuore, in uno scaffale. Tocchi una bottiglia e si apre il pannello. Stessi dati e stesso cuore dell'app. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var base = window.apriMieiVini;
  if (typeof base !== 'function' || typeof viniDatabase === 'undefined') return;
  var TIPI = { rosso: 'Rosso', bianco: 'Bianco', rosato: 'Rosato', bollicine: 'Bollicine', dolce: 'Dolce', fortificato: 'Fortificato', orange: 'Orange' };
  var COL = { rosso: '#7A1F2E', bianco: '#D4BC6E', rosato: '#D98B96', bollicine: '#B9A06A', dolce: '#B8793F', fortificato: '#4B2A2E', orange: '#C9803E' };
  var stato = { tipo: '', ordine: 'recenti', testo: '' };
  var svgDi = {}, perRiga = 3, pannello = null;

  function salvati() { try { var a = JSON.parse(localStorage.getItem('forwine_preferiti') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function vino(n) { return viniDatabase.find(function (x) { return x.nome === n; }); }
  function parte(v) { return !!(v && ((window.PAP && window.PAP.is(v)) || (window.CMT && window.CMT.is(v)))); }
  function righe() { return innerWidth >= 820 ? 5 : 3; }

  /* bottiglia da mostrare: foto vera per i vini partner, altrimenti il disegno dell'app */
  function bott(v) {
    if (parte(v) && v.foto) return '<img src="' + esc(v.foto) + '" alt="" loading="lazy">';
    return svgDi[v.nome] || '';
  }

  function raccogliSvg(lista) {
    svgDi = {};
    lista.querySelectorAll('.fw-res').forEach(function (li) {
      var h = li.querySelector('.fw-heart'), s = li.querySelector('.fw-bottle .fw-bottle-svg');
      if (h && s) svgDi[h.getAttribute('data-nome')] = s.outerHTML;
    });
  }

  function elenco() {
    var nomi = salvati(), q = stato.testo.trim().toLowerCase();
    var v = nomi.map(function (n, i) { var x = vino(n); return x ? { v: x, i: i } : null; }).filter(Boolean);
    if (stato.tipo) v = v.filter(function (x) { return x.v.tipo === stato.tipo; });
    if (q) v = v.filter(function (x) { return (x.v.nome + ' ' + (x.v.regione || '') + ' ' + (x.v.aroma || '')).toLowerCase().indexOf(q) > -1; });
    var o = stato.ordine;
    v.sort(function (a, b) {
      if (o === 'nome') return a.v.nome.localeCompare(b.v.nome, 'it');
      if (o === 'prezzo-su') return a.v.prezzo - b.v.prezzo;
      if (o === 'prezzo-giu') return b.v.prezzo - a.v.prezzo;
      return b.i - a.i; /* recenti: l'ultimo salvato per primo */
    });
    return v.map(function (x) { return x.v; });
  }

  function riepilogo(tutti) {
    var c = {}; tutti.forEach(function (v) { c[v.tipo] = (c[v.tipo] || 0) + 1; });
    var tot = tutti.length;
    var barra = Object.keys(c).map(function (t) { return '<i style="flex:' + c[t] + ';background:' + (COL[t] || '#7A1F2E') + '" title="' + esc(TIPI[t] || t) + ': ' + c[t] + '"></i>'; }).join('');
    var chip = '<button type="button" class="dm-cf' + (stato.tipo ? '' : ' on') + '" data-t="">Tutti <b>' + tot + '</b></button>' +
      Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).map(function (t) {
        return '<button type="button" class="dm-cf' + (stato.tipo === t ? ' on' : '') + '" data-t="' + t + '"><u style="background:' + (COL[t] || '#7A1F2E') + '"></u>' + esc(TIPI[t] || t) + ' <b>' + c[t] + '</b></button>';
      }).join('');
    var spesa = tutti.reduce(function (s, v) { return s + (parseFloat(v.prezzo) || 0); }, 0);
    return { barra: barra, chip: chip, spesa: Math.round(spesa) };
  }

  function scaffale(vini) {
    if (!vini.length) return '<p class="dm-c-nulla">Nessun vino corrisponde. Prova a togliere il filtro.</p>';
    var h = '', k = perRiga;
    for (var i = 0; i < vini.length; i += k) {
      h += '<div class="dm-ripiano">' + vini.slice(i, i + k).map(function (v, j) {
        var n = esc(v.nome);
        return '<div class="dm-cw" style="--dm-r:' + ((i + j) % 5) + '"><button type="button" class="dm-cb" data-nome="' + n + '" aria-label="Apri ' + n + '"><span class="dm-cb-v' + (parte(v) && v.foto ? ' dm-cb-foto' : '') + '">' + bott(v) + '</span>' +
          '<span class="dm-cart"><span class="dm-cart-n">' + n + '</span><span class="dm-cart-p"><u style="background:' + (COL[v.tipo] || '#7A1F2E') + '"></u>' + esc(TIPI[v.tipo] || '') + '<b>' + String(v.prezzo).replace('.', ',') + '&nbsp;€</b></span></span></button>' +
          '<button type="button" class="dm-cb-x" data-c="rimuovi" data-nome="' + n + '" aria-label="Togli ' + n + ' dai preferiti">&times;</button></div>';
      }).join('') + '</div>';
    }
    return h;
  }

  function disegna(lista) {
    var tutti = salvati().map(vino).filter(Boolean);
    if (!tutti.length) {
      lista.innerHTML = '<li class="dm-cant dm-cant-vuota"><div class="dm-c-ico"><i class="fa-solid fa-wine-bottle" aria-hidden="true"></i></div><h2>La tua cantina è vuota</h2>' +
        '<p>Tocca il cuore su un vino che ti piace e lo ritrovi qui, in ordine sullo scaffale.</p>' +
        '<button type="button" class="dm-c-cta" data-c="trova">Trova il tuo primo vino</button></li>';
      return;
    }
    var r = riepilogo(tutti), vini = elenco();
    lista.innerHTML = '<li class="dm-cant">' +
      '<header class="dm-c-testa"><div><h2>Il tuo scaffale</h2><p><b>' + tutti.length + '</b> ' + (tutti.length === 1 ? 'vino salvato' : 'vini salvati') + ' · circa <b>' + r.spesa + '€</b> in tutto</p></div>' +
      '<button type="button" class="dm-c-cond" data-c="cond"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Condividi</button></header>' +
      '<div class="dm-c-barra" aria-hidden="true">' + r.barra + '</div>' +
      '<div class="dm-c-filtri" role="group" aria-label="Filtra per tipo">' + r.chip + '</div>' +
      '<div class="dm-c-strumenti"><label class="dm-c-cerca"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input type="search" id="dm-c-q" placeholder="Cerca nella tua cantina" value="' + esc(stato.testo) + '" autocomplete="off"></label>' +
      '<div class="dm-c-ord" role="group" aria-label="Ordina">' + [['recenti', 'Recenti'], ['nome', 'Nome'], ['prezzo-su', 'Prezzo ↑'], ['prezzo-giu', 'Prezzo ↓']].map(function (o) {
        return '<button type="button" class="' + (stato.ordine === o[0] ? 'on' : '') + '" data-o="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="dm-armadio" id="dm-armadio">' + scaffale(vini) + '</div></li>';
  }

  function ridisegnaScaffale(lista) { var a = $('dm-armadio'); if (a) a.innerHTML = scaffale(elenco()); }

  /* pannello della bottiglia toccata */
  function chiudiPannello() {
    if (!pannello) return;
    var p = pannello; pannello = null; p.classList.add('dm-via');
    setTimeout(function () { p.remove(); }, 260);
  }
  function apriPannello(nome) {
    var v = vino(nome); if (!v) return;
    chiudiPannello();
    var p = parte(v), amazon = 'https://www.amazon.it/s?k=' + encodeURIComponent(v.nome + ' vino') + '&tag=forwine-21';
    var wa = 'https://api.whatsapp.com/send?text=' + encodeURIComponent('🍷 ' + v.nome + ' (' + fwCirca(v) + v.prezzo + '€), trovato con FORWINE: ' + location.href.split('#')[0]);
    var acq = p ? '<button type="button" class="dm-cp-compra" data-pap-add="' + esc(v.nome) + '" data-pap-label="Acquista su WhatsApp"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Acquista su WhatsApp</button>'
      : '<a class="dm-cp-compra" href="' + amazon + '" target="_blank" rel="sponsored noopener noreferrer">Acquista su Amazon</a>';
    var d = document.createElement('div');
    d.className = 'dm-cp'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', v.nome);
    d.style.setProperty('--dm-tinta', COL[v.tipo] || '#7A1F2E');
    d.innerHTML = '<div class="dm-cp-fondo" data-c="chiudi"></div><div class="dm-cp-foglio">' +
      '<button type="button" class="dm-cp-x" data-c="chiudi" aria-label="Chiudi">&times;</button>' +
      '<div class="dm-cp-bott' + (p && v.foto ? ' dm-cb-foto' : '') + '">' + bott(v) + '</div>' +
      '<div class="dm-cp-testo"><p class="dm-cp-tipo">' + esc(TIPI[v.tipo] || '') + (v.regione ? ' · ' + esc(v.regione) : '') + (p ? ' · Cantina partner' : '') + '</p>' +
      '<h3>' + esc(v.nome) + '</h3><p class="dm-cp-prezzo">circa <b>' + v.prezzo + '€</b></p>' +
      (v.motivo ? '<p class="dm-cp-motivo">' + esc(v.motivo) + '</p>' : '') +
      '<div class="dm-cp-azioni"><button type="button" class="dm-cp-sk" data-c="scheda" data-nome="' + esc(v.nome) + '"><i class="fa-solid fa-' + (p ? 'cube' : 'clipboard-list') + '" aria-hidden="true"></i> Scheda tecnica</button>' + acq +
      '<a class="dm-cp-cond" href="' + wa + '" target="_blank" rel="noopener noreferrer">Condividi</a>' +
      '<button type="button" class="fw-heart dm-cp-togli" data-nome="' + esc(v.nome) + '" data-c="togli"><i class="fa-solid fa-heart" aria-hidden="true"></i> Togli dalla cantina</button></div></div></div>';
    document.body.appendChild(d); pannello = d;
    d.querySelector('.dm-cp-x').focus({ preventScroll: true });
  }

  var ultimo = null, tt = 0;
  function conta() {
    var c = $('fw-hub-count'); if (!c) return; var n = salvati().length;
    c.textContent = n ? String(n) : ''; c.hidden = !n;
  }
  function scrivi(a) { try { localStorage.setItem('forwine_preferiti', JSON.stringify(a)); } catch (e) {} conta(); }
  function avviso(t) {
    var a = document.querySelector('.dm-avviso'); if (a) a.remove();
    var d = document.createElement('div'); d.className = 'dm-avviso'; d.setAttribute('role', 'status');
    d.innerHTML = '<span>' + t + '</span><button type="button" class="dm-annulla">Annulla</button>';
    document.body.appendChild(d); clearTimeout(tt);
    tt = setTimeout(function () { d.classList.add('dm-via'); setTimeout(function () { d.remove(); }, 300); ultimo = null; }, 5000);
  }
  function rimuovi(nome, cella) {
    var a = salvati(), i = a.indexOf(nome); if (i < 0) return;
    ultimo = { nome: nome, i: i }; a.splice(i, 1); scrivi(a);
    if (cella) cella.classList.add('dm-esce');
    setTimeout(function () { var l = $('lista-vini'); if (l && l.querySelector('.dm-cant')) disegna(l); }, 280);
    avviso('Tolto dai preferiti');
  }
  function annulla() {
    if (!ultimo) return; var a = salvati(); a.splice(Math.min(ultimo.i, a.length), 0, ultimo.nome); ultimo = null; scrivi(a);
    var d = document.querySelector('.dm-avviso'); if (d) d.remove();
    var l = $('lista-vini'); if (l && l.querySelector('.dm-cant')) disegna(l);
  }

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pannello) chiudiPannello(); });

  document.addEventListener('click', function (e) {
    var lista = $('lista-vini');
    var rx = e.target.closest && e.target.closest('.dm-cb-x');
    if (rx) { rimuovi(rx.getAttribute('data-nome'), rx.closest('.dm-cw')); return; }
    if (e.target.closest && e.target.closest('.dm-annulla')) { annulla(); return; }
    var cb = e.target.closest && e.target.closest('.dm-cb');
    if (cb) { apriPannello(cb.getAttribute('data-nome')); return; }
    var ft = e.target.closest && e.target.closest('.dm-cf');
    if (ft) { stato.tipo = ft.getAttribute('data-t'); disegna(lista); return; }
    var od = e.target.closest && e.target.closest('.dm-c-ord button');
    if (od) { stato.ordine = od.getAttribute('data-o'); disegna(lista); return; }
    var c = e.target.closest && e.target.closest('[data-c]'); if (!c) return;
    var a = c.getAttribute('data-c');
    if (a === 'chiudi') { chiudiPannello(); return; }
    if (a === 'scheda') { var n = c.getAttribute('data-nome'); chiudiPannello(); if (window.dmScheda) window.dmScheda(n); return; }
    if (a === 'togli') { /* il cuore dell'app toglie il vino; poi ridisegno lo scaffale */
      setTimeout(function () { chiudiPannello(); stato.tipo = ''; if (lista && lista.querySelector('.dm-cant')) disegna(lista); }, 260); return;
    }
    if (a === 'cond') {
      var t = '🍷 La mia cantina su FORWINE\n' + salvati().map(function (n) { var x = vino(n); return x ? '• ' + x.nome + ' (' + fwCirca(x) + x.prezzo + '€)' : ''; }).filter(Boolean).join('\n') + '\n' + location.href.split('#')[0];
      window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(t), '_blank', 'noopener'); return;
    }
    if (a === 'trova') { if (typeof window.tornaAllaHome === 'function') window.tornaAllaHome(); setTimeout(function () { var w = $('wizard-container'); if (w) window.scrollTo({ top: w.getBoundingClientRect().top + scrollY - 90, behavior: 'smooth' }); }, 150); }
  });
  document.addEventListener('input', function (e) {
    if (e.target.id !== 'dm-c-q') return;
    stato.testo = e.target.value; ridisegnaScaffale($('lista-vini'));
  });
  window.addEventListener('resize', function () {
    var r = righe(); if (r === perRiga) return; perRiga = r;
    if ($('dm-armadio')) ridisegnaScaffale($('lista-vini'));
  });

  /* l'app apre la cantina: prima lascia fare a lei (elenco delle schede), poi lo trasformo in scaffale */
  window.apriMieiVini = function (tab) {
    var r = base.apply(this, arguments);
    var lista = $('lista-vini');
    var attiva = $('fw-gusto') && $('fw-gusto').classList.contains('is-cantina');
    if (lista && attiva) {
      perRiga = righe(); stato.tipo = ''; stato.testo = '';
      lista.classList.add('dm-c-attesa');
      var prove = 0;
      (function aspetta() { /* le bottiglie disegnate dall'app arrivano un attimo dopo le schede */
        raccogliSvg(lista);
        var attesi = salvati().map(vino).filter(function (v) { return v && !(parte(v) && v.foto); }).length;
        if (Object.keys(svgDi).length < attesi && ++prove < 12) return setTimeout(aspetta, 40);
        disegna(lista); lista.classList.remove('dm-c-attesa');
        window.scrollTo({ top: 0 });
      })();
    } else chiudiPannello();
    return r;
  };
  window.mostraCantinaPulita = function () { window.apriMieiVini('cantina'); };
})();


/* sfondo della pagina: home con la festa al tramonto, Chi siamo con la terrazza sul vigneto */
(function () {
  'use strict';
  var h = document.documentElement, ultimo = '';
  function visibile(id) { var e = document.getElementById(id); return !!e && getComputedStyle(e).display !== 'none'; }
  function aggiorna() {
    var ris = document.getElementById('risultati');
    var chi = visibile('sezione-chi-sono');
    var home = visibile('hero-trust') && !(ris && ris.style.display === 'block') && !chi;
    var k = chi ? 'chi' : home ? 'home' : '';
    if (k === ultimo) return; ultimo = k;
    h.classList.toggle('dm-sf-chi', k === 'chi'); h.classList.toggle('dm-sf-home', k === 'home');
  }
  setInterval(aggiorna, 300); aggiorna();
})();

/* A ogni tocco un piccolo movimento; per le pagine, un cerchio bordeaux che parte dal dito. */
(function () {
  'use strict';
  var fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('touchstart', function () {}, { passive: true }); /* fa valere :active su iPhone */
  if (fermo) return;
  var PAGINE = /apri(Confronto|Tavola|WineDNA|MieiVini|FForRestaurant|PoggioAlPino|CantinaSesi|CantinaCamatta|CantinePartner|Consigli|ChiSono)|fwApri|tornaAllaHome|mostraCantina/;
  var MENU = /^(trova|settimana|cerca|apri\w+|tornaAllaHome|mostraCantinaPulita|fwApri(?!Instagram)\w+)$/;
  var passa = false, occupato = false;
  function naviga(el) {
    if (el.hasAttribute('data-fw2m')) return MENU.test(el.getAttribute('data-fw2m'));
    return el.hasAttribute('data-dm') || PAGINE.test(el.getAttribute('onclick') || '');
  }
  window.addEventListener('click', function (e) {
    if (passa || e.ctrlKey || e.metaKey || e.button > 0) return;
    if (e.target.closest && e.target.closest('.fw-heart,.dm-cp-togli')) return; /* il cuore non deve far partire il cerchio della pagina */
    var el = e.target.closest && e.target.closest('[data-fw2m],[data-dm],[onclick]');
    if (!el || !naviga(el)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (occupato) return; occupato = true;
    var r = el.getBoundingClientRect();
    var c = document.createElement('div');
    c.className = 'dm-cerchio';
    c.setAttribute('aria-hidden', 'true');
    c.style.setProperty('--x', (e.clientX || r.left + r.width / 2) + 'px');
    c.style.setProperty('--y', (e.clientY || r.top + r.height / 2) + 'px');
    c.innerHTML = '<img src="/img/restyle/logo-crema.png" alt="">';
    document.body.appendChild(c);
    setTimeout(function () {
      passa = true;
      try { el.click(); } finally { passa = false; }
      c.classList.add('dm-via');
      setTimeout(function () { c.remove(); occupato = false; }, 380);
    }, 430);
  }, true);
})();
