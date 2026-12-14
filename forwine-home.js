/* FORWINE · home più leggera su telefono (prova). Stesso stile di sempre; su PC non cambia nulla. Lavora solo quando <html> ha la classe fw-v2
   (forwine.app/?anteprima=1). Usa le funzioni esistenti: salva, avviaRicercaSimulata,
   apriConfronto, apriWineDNA, apriTavola, apriPoggioAlPino, apriMieiVini, apriFForRestaurant. */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!root.classList.contains('fw-v2')) return;

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var track = function (n, p) { try { if (window.fwTrack) window.fwTrack(n, p || {}); } catch (e) {} };
  var body = document.body;
  track('home_v2_view');

  var copy = document.querySelector('.fw-hero-copy');
  var wiz = $('wizard-container');
  function vaiAlPercorso(src) {
    if (!wiz) return;
    wiz.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    track('wizard_open', { src: src || '' });
  }

  /* ---------- Menu laterale (telefono e tablet): ordinato per gruppi, nello stile FORWINE ---------- */
  var nav = $('mobile-nav');
  var menu = nav && nav.querySelector('.mobile-nav-items');
  if (menu && !menu.querySelector('.fw2m')) {
    var adv = menu.querySelector('.fwadv-mnav');
    // Le voci che hanno una pagina propria sono link veri (<a href>), così Google le trova e le segue;
    // il clic resta gestito qui sotto e apre la sezione senza ricaricare.
    var PERCORSI = { cerca: '/ricerca', apriConfronto: '/confronta', apriTavola: '/tavola', apriWineDNA: '/wine-dna',
      apriPoggioAlPino: '/cantina-poggio-al-pino', apriCantinaSesi: '/cantina-sesi', apriCantinePartner: '/cantine-partner', apriFForRestaurant: '/f-for-restaurant', fwApriChiSono: '/chi-siamo',
      guide: '/guide/', instagram: 'https://www.instagram.com/forwine.app/' };
    var V = function (az, ic, t, d) {
      var dentro = '<i class="' + ic + '" aria-hidden="true"></i>' +
        '<span><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</span>';
      var p = PERCORSI[az];
      return p ? '<a class="fw2m-v" href="' + p + '" data-fw2m="' + az + '">' + dentro + '</a>'
               : '<button type="button" class="fw2m-v" data-fw2m="' + az + '">' + dentro + '</button>';
    };
    var html =
      '<div class="fw2m">' +
      '<button type="button" class="fw2m-cta" data-fw2m="trova">Trova il tuo vino <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>' +
      '<p class="fw2m-h">Scegli il vino</p>' +
      V('cerca', 'fa-solid fa-magnifying-glass', 'Cerca un vino', 'Per nome, piatto o aroma') +
      V('apriConfronto', 'fa-solid fa-scale-balanced', 'Confronta', 'Quale bottiglia aprire tra due o tre') +
      V('apriTavola', 'fa-solid fa-utensils', 'Tavola', 'Un vino per ogni portata') +
      V('apriWineDNA', 'fa-solid fa-dna', 'Wine DNA', 'Il tuo profilo di gusto in 7 domande') +
      V('settimana', 'fa-solid fa-star', 'Il vino della settimana', '') +
      V('guide', 'fa-solid fa-book-open', 'Guide agli abbinamenti', 'Che vino con pizza, sushi, carbonara…') +
      '<p class="fw2m-h">Il tuo spazio</p>' +
      V('gestisciClickProfilo', 'fa-solid fa-user', 'Profilo', 'Accedi o gestisci il tuo account') +
      V('mostraCantinaPulita', 'fa-solid fa-wine-bottle', 'La mia cantina', 'I vini salvati col cuore') +
      V('apriConsigli', 'fa-solid fa-wand-magic-sparkles', 'I tuoi consigli', 'Suggerimenti sui tuoi gusti') +
      '<p class="fw2m-h">FORWINE</p>' +
      V('apriPoggioAlPino', 'fa-solid fa-award', 'Cantina partner', 'Le etichette di Poggio al Pino') +
      V('apriCantinePartner', 'fa-solid fa-award', 'Cantine partner', 'Poggio al Pino e Cantina SeSì') +
      V('apriFForRestaurant', 'fa-solid fa-bell-concierge', 'F for Restaurant', 'Per ristoranti: abbinamenti con un QR') +
      V('fwApriChiSono', 'fa-solid fa-user-group', 'Chi siamo', '') +
      V('instagram', 'fa-brands fa-instagram', 'Instagram', '@forwine.app') +
      '</div>';
    var piede =
      '<div class="fw2m-piede">' +
      '<a href="mailto:forwine.app@gmail.com">Contatti</a>' +
      '<a href="mailto:?subject=Proposta%20di%20collaborazione%20con%20FORWINE" data-fw2m="collabora">Sei una cantina? Collabora</a>' +
      '<a href="./privacy.html">Privacy</a><a href="./cookie.html">Cookie</a>' +
      '</div>';
    menu.querySelectorAll('.mobile-nav-item').forEach(function (el) { el.remove(); });
    menu.insertAdjacentHTML('afterbegin', html);
    if (adv) adv.insertAdjacentHTML('afterend', piede); else menu.insertAdjacentHTML('beforeend', piede);
    nav.classList.add('fw2m-nav');

    var chiudiMenu = function () { nav.classList.remove('active'); body.classList.remove('fw2m-open'); };
    var allaHome = function () {
      if (location.pathname !== '/' && typeof window.tornaAllaHome === 'function') window.tornaAllaHome();
      else if ($('hero-trust') && getComputedStyle($('hero-trust')).display === 'none' && typeof window.tornaAllaHome === 'function') window.tornaAllaHome();
    };
    var scorriA = function (id) { setTimeout(function () { var el = $(id); if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' }); }, 60); };
    menu.addEventListener('click', function (e) {
      var el = e.target.closest && e.target.closest('[data-fw2m]'); if (!el) return;
      var az = el.getAttribute('data-fw2m');
      track('menu_v2', { v: az });
      if (az === 'guide') { chiudiMenu(); return; }
      if (az === 'collabora') { chiudiMenu(); if (window.forwineApriEmailCollaborazione) window.forwineApriEmailCollaborazione(e); return; }
      e.preventDefault(); chiudiMenu();
      if (az === 'trova') { allaHome(); scorriA('wizard-container'); return; }
      if (az === 'settimana') { allaHome(); scorriA('fw-settimana'); return; }
      if (az === 'cerca') { if (window.fwApriRicerca) window.fwApriRicerca(''); else { allaHome(); scorriA('ricerca-libera'); } setTimeout(function () { var i = $('ricerca-libera'); if (i) i.focus(); }, 120); return; }
      if (az === 'instagram') { window.open('https://www.instagram.com/forwine.app/', '_blank', 'noopener'); return; }
      var f = window[az]; if (typeof f === 'function') f();
    });
    // Il menu si apre sopra la pagina: la pagina sotto non scorre, Esc lo chiude
    new MutationObserver(function () { body.classList.toggle('fw2m-open', nav.classList.contains('active')); })
      .observe(nav, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('active')) chiudiMenu(); });
  }

  /* ---------- Esplora: fila scorrevole al posto dei blocchi lunghi ---------- */
  var CARDS = [
    ['fw2-c1', 'fa-scale-balanced', 'Confronta', 'Hai già delle bottiglie? Ti diciamo quale aprire.', 'apriConfronto'],
    ['fw2-c2', 'fa-dna', 'Wine DNA', '7 domande per scoprire il tuo gusto.', 'apriWineDNA'],
    ['fw2-c3', 'fa-utensils', 'Tavola', 'Hai ospiti? Un vino per ogni portata.', 'apriTavola'],
    ['fw2-c4', 'fa-award', 'Cantina partner', 'I vini in terracotta di Poggio al Pino.', 'apriPoggioAlPino'],
    ['fw2-c4 fw2-c4b', 'fa-award', 'Cantine partner', 'Poggio al Pino, Cantina SeSì e i loro vini.', 'apriCantinePartner'],
    ['fw2-c5', 'fa-heart', 'I tuoi vini', 'La tua cantina e i consigli su misura.', 'apriMieiVini'],
    ['fw2-c6', 'fa-bell-concierge', 'F for Restaurant', 'Per ristoranti: abbinamenti con un QR.', 'apriFForRestaurant']
  ];
  // Subito dopo lo strumento (prima della pubblicità), così le altre funzioni sono a portata di pollice
  var dopo = document.querySelector('#hero-trust .fwadv-feed') || document.querySelector('.fw-below');
  if (dopo && !document.querySelector('.fw2-esplora')) {
    dopo.insertAdjacentHTML(dopo.classList.contains('fw-below') ? 'afterbegin' : 'beforebegin',
      '<section class="fw2-esplora" aria-labelledby="fw2-esplora-t"><h2 id="fw2-esplora-t" class="serif-font">Esplora</h2><div class="fw2-fila">' +
      CARDS.map(function (c) {
        return '<button type="button" class="fw2-card ' + c[0] + '" data-fw2-apri="' + c[4] + '"><i class="fa-solid ' + c[1] + '" aria-hidden="true"></i>' +
          '<div><b>' + c[2] + '</b><span>' + c[3] + '</span></div></button>';
      }).join('') + '</div></section>');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fw2-apri]'); if (!b) return;
    var f = window[b.getAttribute('data-fw2-apri')];
    track('home_v2_card', { c: b.getAttribute('data-fw2-apri') });
    if (typeof f === 'function') f();
  });

  /* ---------- /instagram corta: titolo, pulsante, un esempio reale ---------- */
  function esempio() {
    try {
      var r = window.fw5 && window.fw5.calcola('primi_pizza', 'amici_festa', 30);
      var l = r && (r.exact.length ? r.exact : r.perPiatto);
      if (!l || !l.length) return null;
      if (window.fw4 && window.fw4.prepara) l = window.fw4.prepara(l, false);
      return l[0];
    } catch (e) { return null; }
  }
  function landingIg() {
    if (location.pathname !== '/instagram') { body.classList.remove('fw2-ig'); return; }
    body.classList.add('fw2-ig');
    if (!copy || $('fw2-igbox')) return;
    var v = esempio();
    copy.insertAdjacentHTML('beforeend',
      '<div class="fw2-igbox" id="fw2-igbox">' +
      '<p class="fw-eyebrow">Dai reel di @forwine.app</p>' +
      '<p class="fw-h1 serif-font">Hai visto il reel?<br><em>Ora prova tu.</em></p>' +
      (v ? '<div class="fw2-esempio"><p class="k">Esempio</p><p>Pizza con gli amici, fino a 30 €</p><p class="a">' + esc(v.nome) + '</p></div>' : '') +
      '<a class="fw-hero-cta" href="#wizard-container" data-fw2-prova>Provalo ora <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>' +
      '</div>');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fw2-prova]'); if (!b) return;
    e.preventDefault();
    track('instagram_landing_cta', { cta: 'provalo' });
    vaiAlPercorso('instagram');
  });
  landingIg();
  window.addEventListener('popstate', landingIg);
  var ig = window.fwApriInstagram;
  if (typeof ig === 'function') window.fwApriInstagram = function () { var r = ig.apply(this, arguments); landingIg(); return r; };
  var th = window.tornaAllaHome;
  if (typeof th === 'function') window.tornaAllaHome = function () { var r = th.apply(this, arguments); body.classList.remove('fw2-ig'); return r; };
})();
