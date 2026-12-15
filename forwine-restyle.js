/*
  FORWINE · restyling «bordeaux e crema» (15 dicembre 2026), dalla demo privata di Lorenzo.
  Copertina con la bottiglia che si stappa: vedi forwine-copertina.js (caricato subito dopo <body>).
  Qui: palette, home riordinata, carosello dei vini, foto nelle domande, schermata Cerca,
  Tavola a passi, Confronta, home con partner e banner, piccolo movimento al tocco.
  Stile in forwine-restyle.css, immagini in img/restyle/.
*/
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

  function riga(dl, t, v) {
    if (!v) return;
    var d = el('div'), dt = el('dt'), dd = el('dd');
    dt.textContent = t; dd.textContent = v; d.append(dt, dd); dl.appendChild(d);
  }
  function prepara(card) {
    var h = card.querySelector('h3'); if (!h) return;
    var nome = h.textContent.trim();
    var v = viniDatabase.find(function (x) { return x.nome === nome; });
    card.dataset.scena = SCENE[v && v.tipo] || SCENE.rosso;
    card.style.setProperty('--dm-tinta', card.dataset.scena);
    var scheda = card.querySelector('.pap-scheda');
    if (scheda) scheda.open = true;
    else if (v && !card.querySelector('.dm-dati')) {
      var dati = el('div', 'dm-dati'), t = el('h4'), dl = el('dl');
      t.textContent = 'Scheda tecnica';
      riga(dl, 'Tipologia', v.tipo && v.tipo.charAt(0).toUpperCase() + v.tipo.slice(1));
      riga(dl, 'Provenienza', [v.regione, v.paese].filter(Boolean).join(', '));
      riga(dl, 'Profumi e note', v.aroma);
      riga(dl, 'Servire a', v.temperatura);
      riga(dl, 'Abbinamenti', Array.from(new Set((v.piatti || []).map(function (p) { return PIATTI[p] || p.replace(/_/g, ' '); }))).join(', '));
      dati.append(t, dl); card.appendChild(dati);
    }
    var buy = card.querySelector('.fw-buy[href*="amazon."]');
    if (buy) buy.textContent = 'Acquista su Amazon';
    var pap = card.querySelector('.pap-buy:not(.ses-cta):not(.ses-cta-off)'); /* solo Poggio al Pino: SeSì porta al sito della cantina */
    if (pap && pap.lastChild) pap.lastChild.textContent = 'Acquista su WhatsApp';
  }

  function monta() {
    var sciolte = Array.from(lista.children).filter(function (n) { return n.classList.contains('fw-res'); });
    if (!sciolte.length) { lista.querySelectorAll('.dm-binario>.fw-res:not([data-dm])').forEach(function (c) { c.dataset.dm = 1; prepara(c); }); return; }
    var gia = lista.querySelector('.dm-giostra-li');
    if (gia) { /* «Mostra altre opzioni»: i nuovi vini si aggiungono allo stesso carosello */
      var binario = gia.querySelector('.dm-binario');
      sciolte.forEach(function (c) { c.dataset.dm = 1; binario.appendChild(c); prepara(c); });
      gia.ricalcola();
      return;
    }
    var li = el('li', 'dm-giostra-li'), box = el('div', 'dm-giostra'), bin = el('ul', 'dm-binario'), com = el('div', 'dm-comandi');
    bin.tabIndex = 0; bin.setAttribute('aria-label', 'Vini consigliati, scorri di lato');
    com.innerHTML = '<button type="button" aria-label="Vino precedente">‹</button><span aria-live="polite"></span><button type="button" aria-label="Vino successivo">›</button>';
    lista.insertBefore(li, sciolte[0]);
    sciolte.forEach(function (c) { c.dataset.dm = 1; bin.appendChild(c); prepara(c); });
    box.append(bin, com); li.appendChild(box);
    var carte = Array.from(bin.children), ora = -1, attesa = false;
    var bts = com.querySelectorAll('button'), conta = com.querySelector('span');
    function segna() {
      attesa = false;
      var centro = bin.getBoundingClientRect().left + bin.clientWidth / 2, best = 0, dist = Infinity;
      carte.forEach(function (c, i) {
        var r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - centro);
        if (d < dist) { dist = d; best = i; }
      });
      if (best === ora) return;
      ora = best;
      carte.forEach(function (c, i) { c.classList.toggle('dm-attiva', i === best); });
      box.style.setProperty('--dm-scena', carte[best].dataset.scena);
      conta.textContent = (best + 1) + ' di ' + carte.length;
      bts[0].disabled = best === 0; bts[1].disabled = best === carte.length - 1;
    }
    function vai(i) {
      var c = carte[Math.max(0, Math.min(carte.length - 1, i))];
      var r = c.getBoundingClientRect(), b = bin.getBoundingClientRect();
      bin.scrollBy({ left: r.left + r.width / 2 - (b.left + b.width / 2), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    bin.addEventListener('scroll', function () { if (!attesa) { attesa = true; requestAnimationFrame(segna); } }, { passive: true });
    bts[0].addEventListener('click', function () { vai(ora - 1); });
    bts[1].addEventListener('click', function () { vai(ora + 1); });
    bin.addEventListener('keydown', function (e) {
      if (e.target !== bin) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); vai(ora + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); vai(ora - 1); }
    });
    li.ricalcola = function () { carte = Array.from(bin.children); ora = -1; segna(); };
    requestAnimationFrame(function () { bin.scrollLeft = 0; segna(); });
  }
  var occhio = new MutationObserver(function () {
    occhio.disconnect();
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
  window.fwApriRicerca = function (q) { if (q && prima) return prima.apply(this, arguments); apri(); };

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
  var VISTE = {
    persone: function () {
      return testata(1, 'Quanti siete a cena?') +
        '<div class="dm-conta"><button type="button" data-a="meno" aria-label="Una persona in meno">−</button><output aria-live="polite"><b>' + S.n + '</b><span>persone</span></output><button type="button" data-a="piu" aria-label="Una persona in più">+</button></div>' +
        '<p class="dm-tv-sotto">Quanto vuoi spendere a bottiglia?</p><div class="dm-pillole">' + TETTI.map(function (t) { return '<button type="button" data-a="tetto" data-v="' + t[0] + '" aria-pressed="' + (S.tetto === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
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
    if (a === 'meno' || a === 'piu') { S.n = Math.min(30, Math.max(1, S.n + (a === 'piu' ? 1 : -1))); box.querySelector('.dm-conta b').textContent = S.n; return; }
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
    { dati: window.SES, nome: 'Cantina SeSì', apri: 'apriCantinaSesi' }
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
  var ad = document.createElement('a');
  ad.className = 'dm-adv dm-fisso';
  ad.href = 'https://www.sommelierwinebox.com/pages/selezione-stagionale';
  ad.target = '_blank';
  ad.rel = 'sponsored noopener';
  ad.innerHTML = '<span class="dm-adv-foto" aria-hidden="true"></span>' +
    '<span class="dm-adv-testo"><em>ADV · Partner FORWINE · 18+</em><b>Sommelier Wine Box</b><span>2 vini a 9 € <s>39 €</s> <small>+ spedizione</small></span></span>' +
    '<span class="dm-adv-vai">Scopri</span>';
  document.body.appendChild(ad);
  var inFondo = new Set();
  function aggiorna() {
    var ris = $('risultati');
    var sullaHome = getComputedStyle(hero).display !== 'none' && !(ris && ris.style.display === 'block');
    var si = sullaHome && !inFondo.size;
    ad.classList.toggle('dm-nascosto', !si);
    ad.inert = !si;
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
})();

/* A ogni tocco un piccolo movimento; per le pagine, un cerchio bordeaux che parte dal dito. */
(function () {
  'use strict';
  var fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('touchstart', function () {}, { passive: true }); /* fa valere :active su iPhone */
  if (fermo) return;
  var PAGINE = /apri(Confronto|Tavola|WineDNA|MieiVini|FForRestaurant|PoggioAlPino|CantinaSesi|CantinePartner|Consigli|ChiSono)|fwApri|tornaAllaHome|mostraCantina/;
  var MENU = /^(trova|settimana|cerca|apri\w+|tornaAllaHome|mostraCantinaPulita|fwApri(?!Instagram)\w+)$/;
  var passa = false, occupato = false;
  function naviga(el) {
    if (el.hasAttribute('data-fw2m')) return MENU.test(el.getAttribute('data-fw2m'));
    return el.hasAttribute('data-dm') || PAGINE.test(el.getAttribute('onclick') || '');
  }
  window.addEventListener('click', function (e) {
    if (passa || e.ctrlKey || e.metaKey || e.button > 0) return;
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
