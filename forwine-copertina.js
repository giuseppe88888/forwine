/* FORWINE · restyling 15/12/2026. Va caricato subito dopo <body>, prima del resto della pagina. */
/* Copertina: un pezzo unico. La bottiglia si stappa; scorri (o premi il bottone) e va via. */
(function () {
  'use strict';
  if (location.pathname !== '/' && location.pathname !== '/index.html') return;
  var fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var box = document.createElement('div');
  box.className = 'dm-intro';
  box.tabIndex = -1;
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', 'Benvenuto in FORWINE');
  var gocce = '';
  [[-90, -70], [-55, -120], [-20, -90], [25, -135], [60, -85], [95, -60]].forEach(function (g) {
    gocce += '<u style="--x:' + g[0] + 'px;--y:' + g[1] + 'px"></u>';
  });
  box.innerHTML =
    '<div class="dm-copertina">' +
    '<div class="dm-testa"><img class="dm-logo" src="/img/restyle/logo-crema.png" alt="FORWINE"><p class="dm-motto">Il tuo sommelier digitale</p></div>' +
    '<div class="dm-bott" role="img" aria-label="Bottiglia di vino rosso FORWINE appena stappata">' +
    '<img class="dm-vetro" src="/img/restyle/bottiglia.webp" alt="">' +
    '<img class="dm-tappo" src="/img/restyle/tappo.webp" alt="">' +
    '<span class="dm-gocce" aria-hidden="true">' + gocce + '</span></div>' +
    '<button type="button" class="dm-giu">Scorri per entrare<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' +
    '</div><div class="dm-vuoto"></div>';
  document.body.appendChild(box);
  root.classList.add('dm-blocco');
  var chiuso = false;
  function esci() {
    if (chiuso) return; chiuso = true;
    root.classList.remove('dm-blocco');
    box.remove();
  }
  box.addEventListener('scroll', function () {
    if (box.scrollTop >= box.clientHeight - 2) esci();
  }, { passive: true });
  box.querySelector('.dm-giu').addEventListener('click', function () {
    if (fermo) return esci();
    box.scrollTo({ top: box.clientHeight, behavior: 'smooth' });
  });
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape') esci(); });
  window.scrollTo(0, 0);
  box.focus({ preventScroll: true });
})();
