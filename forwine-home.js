/* FORWINE · nuova home (prova). Lavora solo quando <html> ha la classe fw-v2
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

  /* ---------- Hero: testo più corto, 3 passi, un solo pulsante ---------- */
  var copy = document.querySelector('.fw-hero-copy');
  var lead = copy && copy.querySelector('.fw-lead');
  if (lead) lead.textContent = 'Tre tocchi e hai il vino giusto per stasera. Gratis, senza registrazione.';
  var cta = copy && copy.querySelector('.fw-hero-cta');
  if (cta) {
    cta.removeAttribute('onclick');
    cta.innerHTML = 'Trova il mio vino <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>';
    cta.insertAdjacentHTML('beforebegin',
      '<ol class="fw2-passi" aria-label="Come funziona">' +
      '<li><i class="fa-solid fa-utensils" aria-hidden="true"></i><b>Piatto</b><span>cosa mangi</span></li>' +
      '<li><i class="fa-solid fa-champagne-glasses" aria-hidden="true"></i><b>Occasione</b><span>con chi sei</span></li>' +
      '<li><i class="fa-solid fa-coins" aria-hidden="true"></i><b>Budget</b><span>quanto spendi</span></li></ol>');
    cta.insertAdjacentHTML('afterend', '<p class="fw2-sotto">Ci vogliono 10 secondi.</p>');
    cta.addEventListener('click', function (e) { e.preventDefault(); apriWizard('hero'); });
  }

  /* ---------- Wizard a schermo intero ---------- */
  var wiz = $('wizard-container');
  if (wiz && !wiz.querySelector('.fw2-chiudi')) {
    wiz.insertAdjacentHTML('afterbegin', '<button type="button" class="fw2-chiudi" aria-label="Chiudi">&times;</button>');
    wiz.querySelector('.fw2-chiudi').addEventListener('click', function () { chiudiWizard(); track('wizard_close'); });
  }
  function apriWizard(src) {
    if (!wiz) return;
    body.classList.add('fw2-wiz-open');
    wiz.setAttribute('role', 'dialog'); wiz.setAttribute('aria-modal', 'true'); wiz.setAttribute('aria-label', 'Trova il tuo vino');
    wiz.scrollTop = 0;
    setTimeout(function () { var b = wiz.querySelector('.step-section:not([style*="none"]) .choice-card'); if (b) b.focus({ preventScroll: true }); }, 50);
    track('wizard_open', { src: src || '' });
  }
  function chiudiWizard() {
    body.classList.remove('fw2-wiz-open');
    if (wiz) { wiz.removeAttribute('role'); wiz.removeAttribute('aria-modal'); }
  }
  window.fw2ApriWizard = apriWizard;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && body.classList.contains('fw2-wiz-open')) chiudiWizard(); });

  // Quando parte la ricerca: si chiude il wizard e il vino viene «svelato»
  var avv = window.avviaRicercaSimulata;
  if (typeof avv === 'function') {
    window.avviaRicercaSimulata = function () {
      chiudiWizard();
      var r = $('risultati');
      if (r) { r.classList.remove('fw2-reveal'); void r.offsetWidth; r.classList.add('fw2-reveal'); }
      return avv.apply(this, arguments);
    };
  }
  // «Modifica» una scelta dai risultati: il wizard si riapre a schermo intero
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#risultati [data-fw-passo]');
    if (b) setTimeout(function () { apriWizard('modifica'); }, 0);
  });
  // Tornando alla home il wizard resta chiuso
  ['tornaAllaHome'].forEach(function (n) {
    var f = window[n]; if (typeof f !== 'function') return;
    window[n] = function () { chiudiWizard(); return f.apply(this, arguments); };
  });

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
      '<p class="fw2-ig-k"><i class="fa-brands fa-instagram" aria-hidden="true"></i> Dai reel di @forwine.app</p>' +
      '<h1 class="serif-font">Hai visto il reel?<br><em>Ora prova tu.</em></h1>' +
      '<button type="button" class="fw2-cta" data-fw2-prova>Provalo ora <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>' +
      (v ? '<div class="fw2-esempio"><p class="k">Esempio</p><p class="q">Pizza con gli amici, fino a 30 €</p><p class="a">' + esc(v.nome) + '</p></div>' : '') +
      '</div>');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fw2-prova]'); if (!b) return;
    track('instagram_landing_cta', { cta: 'provalo' });
    apriWizard('instagram');
  });
  landingIg();
  window.addEventListener('popstate', landingIg);
  var ig = window.fwApriInstagram;
  if (typeof ig === 'function') window.fwApriInstagram = function () { var r = ig.apply(this, arguments); landingIg(); return r; };
  var th = window.tornaAllaHome;
  if (typeof th === 'function') window.tornaAllaHome = function () { var r = th.apply(this, arguments); body.classList.remove('fw2-ig'); return r; };
})();
