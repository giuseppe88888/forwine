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

  /* ---------- Menu laterale: anche Instagram, Chi siamo e Collabora (tolti dalla home su telefono) ---------- */
  var menu = document.querySelector('#mobile-nav .mobile-nav-items');
  if (menu && !menu.querySelector('[data-fw2-menu]')) {
    var adv = menu.querySelector('.fwadv-mnav');
    var voci =
      '<a href="https://www.instagram.com/forwine.app/" target="_blank" rel="noopener" class="mobile-nav-item" data-fw2-menu data-fw-ig><i class="fa-brands fa-instagram"></i> Instagram</a>' +
      '<a href="/chi-siamo" class="mobile-nav-item" data-fw2-menu="fwApriChiSono"><i class="fa-solid fa-user-group"></i> Chi siamo</a>' +
      '<a href="mailto:forwine.app@gmail.com?subject=Proposta%20di%20collaborazione%20con%20FORWINE" class="mobile-nav-item" data-fw2-menu="collabora"><i class="fa-solid fa-handshake"></i> Sei una cantina? Collabora</a>';
    if (adv) adv.insertAdjacentHTML('beforebegin', voci); else menu.insertAdjacentHTML('beforeend', voci);
    menu.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-fw2-menu]'); if (!a) return;
      var f = a.getAttribute('data-fw2-menu');
      if (typeof window.toggleMobileMenu === 'function') window.toggleMobileMenu();
      if (f === 'fwApriChiSono' && typeof window.fwApriChiSono === 'function') { e.preventDefault(); window.fwApriChiSono(); }
      else if (f === 'collabora' && typeof window.forwineApriEmailCollaborazione === 'function') { window.forwineApriEmailCollaborazione(e); }
      track('menu_v2', { v: f || 'instagram' });
    });
  }

  /* ---------- Esplora: fila scorrevole al posto dei blocchi lunghi ---------- */
  var CARDS = [
    ['fw2-c1', 'fa-scale-balanced', 'Confronta', 'Hai già delle bottiglie? Ti diciamo quale aprire.', 'apriConfronto'],
    ['fw2-c2', 'fa-dna', 'Wine DNA', '7 domande per scoprire il tuo gusto.', 'apriWineDNA'],
    ['fw2-c3', 'fa-utensils', 'Tavola', 'Hai ospiti? Un vino per ogni portata.', 'apriTavola'],
    ['fw2-c4', 'fa-award', 'Cantina partner', 'I vini in terracotta di Poggio al Pino.', 'apriPoggioAlPino'],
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
