/* Copertina: amici nel vigneto, uno stappa la bottiglia FORWINE.
   Scorri (o tocca il bottone): l'animazione segue il dito; oltre una soglia prosegue da sola e il sito si apre. */
(function () {
  'use strict';
  if (location.pathname !== '/' && location.pathname !== '/index.html') return;
  var fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  /* computer: scena a parte, una persona che versa il vino (0,8 s). Il telefono usa la copertina qui sotto. */
  if (matchMedia('(min-width:700px) and (min-aspect-ratio:1/1)').matches) return versa();

  function versa() {
    var A = '/img/restyle/copertina-pc-a.webp', B = '/img/restyle/copertina-pc-b.webp';
    var box = document.createElement('div');
    box.className = 'dm-intro';
    box.tabIndex = -1;
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Benvenuto in FORWINE');
    var foto = function (src, extra) { return '<image href="' + src + '" width="1344" height="756"' + (extra || '') + '/>'; };
    box.innerHTML =
      '<svg class="dm-versa" viewBox="0 0 1344 756" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Un uomo in un vigneto versa in un calice il vino di una bottiglia FORWINE">' +
      '<defs><clipPath id="dmFilo"><rect x="874" y="405" width="52" height="0"/></clipPath><clipPath id="dmCalice"><rect x="850" y="600" width="140" height="0"/></clipPath></defs>' +
      foto(A) + foto(B, ' clip-path="url(#dmFilo)"') + foto(B, ' clip-path="url(#dmCalice)"') +
      '<path class="dm-v-giu" d="" fill="none" stroke="#6E0F22" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path class="dm-v-luce" d="M888 420C897 428 901 446 902 462C904 486 908 500 908 522" fill="none" stroke="#FFC9CF" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="7 15" opacity="0"/>' +
      '</svg>' +
      '<div class="dm-in-velo" aria-hidden="true"></div>' +
      '<div class="dm-in-testa"><img class="dm-in-logo" src="/img/restyle/logo-bordeaux.png" alt="FORWINE"><p class="dm-in-motto">Il tuo sommelier digitale</p></div>' +
      '<button type="button" class="dm-in-giu">Scorri per entrare<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>';
    document.body.appendChild(box);
    root.classList.add('dm-blocco');
    var q = function (s) { return box.querySelector(s); };
    var filo = q('#dmFilo rect'), calice = q('#dmCalice rect'), giuFilo = q('.dm-v-giu'), luce = q('.dm-v-luce'),
        testi = [q('.dm-in-velo'), q('.dm-in-testa'), q('.dm-in-giu')];
    var partita = false, chiuso = false, raf = 0;
    function passo(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x; }
    function disegna(p) {
      var scende = passo(.04, .2, p), sale = passo(.2, .92, p);
      sale = 1 - Math.pow(1 - sale, 1.5);
      var livello = 582 - 68 * sale;                 /* superficie del vino nel calice */
      filo.setAttribute('height', (114 * scende * scende).toFixed(1));
      calice.setAttribute('y', livello.toFixed(1));
      calice.setAttribute('height', sale > 0 ? (600 - livello).toFixed(1) : 0);
      /* finche il livello e' basso, il filo di vino continua fino alla superficie */
      giuFilo.setAttribute('d', scende >= 1 && livello > 520 ? 'M908 517L909 ' + (livello + 2).toFixed(1) : '');
      luce.setAttribute('opacity', scende >= 1 ? .55 : 0);
      luce.setAttribute('stroke-dashoffset', (-p * 420).toFixed(0));
      var t = 1 - passo(0, .18, p);
      testi.forEach(function (e) { e.style.opacity = t; });
      q('.dm-in-giu').style.pointerEvents = t < .2 ? 'none' : '';
      box.style.opacity = 1 - passo(.9, 1, p);
    }
    function esci() {
      if (chiuso) return; chiuso = true; cancelAnimationFrame(raf);
      root.classList.remove('dm-blocco'); box.remove();
    }
    function parti() {
      if (partita) return; partita = true;
      if (fermo) return esci();
      var t0 = performance.now();
      (function giro(t) {
        var p = Math.min(1, (t - t0) / 800); disegna(p);
        if (p < 1) raf = requestAnimationFrame(giro); else esci();
      })(t0);
    }
    box.addEventListener('wheel', function (e) { e.preventDefault(); if (e.deltaY > 0) parti(); }, { passive: false });
    var y0 = null;
    box.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    box.addEventListener('touchmove', function (e) { e.preventDefault(); if (y0 !== null && y0 - e.touches[0].clientY > 24) parti(); }, { passive: false });
    q('.dm-in-giu').addEventListener('click', parti);
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') return esci();
      if (['ArrowDown', 'PageDown', ' ', 'Enter'].indexOf(e.key) > -1) { e.preventDefault(); parti(); }
    });
    if (location.hash === '#dbg') window.__dmSet = disegna;
    disegna(0);
    window.scrollTo(0, 0);
    box.focus({ preventScroll: true });
  }

  /* un'unica scena per telefono e computer: coordinate della bocca della bottiglia (in %) e verso dove pende il collo */
  var C = { a: '/img/restyle/copertina-telefono-a.webp', b: '/img/restyle/copertina-telefono-b.webp', mx: 62, my: 46.2, lean: .14 };
  var box = document.createElement('div');
  box.className = 'dm-intro';
  box.tabIndex = -1;
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', 'Benvenuto in FORWINE');

  /* gocce di spumante: grandi e corte (schiuma) e piccole e veloci; ognuna ha la sua velocita */
  var th0 = Math.atan(C.lean), gocce = [], i;
  for (i = 0; i < 90; i++) {
    var grande = i < 6, ang = th0 + (Math.random() - .5) * (grande ? .35 : 1.1), v = grande ? 26 + Math.random() * 26 : 30 + Math.random() * 110;
    gocce.push({ vx: Math.sin(ang) * v, vy: -Math.cos(ang) * v, s: grande ? .9 + Math.random() * .7 : .18 + Math.random() * .42, g: grande });
  }
  var htmlGocce = gocce.map(function () { return '<u></u>'; }).join('');
  box.innerHTML =
    '<div class="dm-in-fondo" aria-hidden="true"><img src="' + C.a + '" alt=""><img class="dm-in-fb" src="' + C.b + '" alt=""></div>' +
    '<div class="dm-in-scena" role="img" aria-label="Un gruppo di amici nel vigneto stappa una bottiglia di spumante FORWINE" style="--mx:' + C.mx + '%;--my:' + C.my + '%">' +
    '<div class="dm-in-cam" style="transform-origin:' + C.mx + '% ' + C.my + '%"><img class="dm-in-a" src="' + C.a + '" alt=""><img class="dm-in-b" src="' + C.b + '" alt=""></div>' +
    '<span class="dm-in-bocca" style="left:' + C.mx + '%;top:' + C.my + '%">' +
    '<i class="dm-in-puff"></i><i class="dm-in-puff"></i>' +
    '<span class="dm-in-schiuma" aria-hidden="true">' + htmlGocce + '</span>' +
    '<svg class="dm-in-tappo" viewBox="0 0 24 32" aria-hidden="true"><path d="M5 2h14l2 6v18l-2 4H5l-2-4V8z" fill="#C79B62"/><path d="M5 2h14l2 6H3z" fill="#E4C48E"/><path d="M8 8v22M12 8v22M16 8v22" stroke="#9A7340" stroke-width="1" opacity=".6"/><path d="M3 26h18" stroke="#D4AF37" stroke-width="2"/></svg>' +
    '</span><span class="dm-in-lampo" aria-hidden="true"></span></div>' +
    '<div class="dm-in-velo" aria-hidden="true"></div>' +
    '<div class="dm-in-testa"><img class="dm-in-logo" src="/img/restyle/logo-bordeaux.png" alt="FORWINE"><p class="dm-in-motto">Il tuo sommelier digitale</p></div>' +
    '<button type="button" class="dm-in-giu">Scorri per entrare<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>';
  document.body.appendChild(box);
  root.classList.add('dm-blocco');

  var $q = function (s) { return box.querySelector(s); };
  var cam = $q('.dm-in-cam'), imgB = $q('.dm-in-b'), fb = $q('.dm-in-fb'), tappo = $q('.dm-in-tappo'), 
      testa = $q('.dm-in-testa'), velo = $q('.dm-in-velo'), giu = $q('.dm-in-giu'), puff = [].slice.call(box.querySelectorAll('.dm-in-puff')),
      gEl = [].slice.call(box.querySelectorAll('.dm-in-schiuma u'));
  var POP = .22, K = 3.2, G = 130, SU = 80;
  var p = 0, chiuso = false, anim = 0;

  function liscia(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function disegna() {
    var q = Math.max(0, (p - POP) / (1 - POP));
    imgB.style.opacity = fb.style.opacity = p >= POP ? 1 : 0;
    /* tappo: parte velocissimo, rallenta, gira e sparisce fuori dall'inquadratura */
    if (q > 0) {
      var s = 1 - Math.pow(1 - q, 2.6), y = -SU * s, x = C.lean * -y + Math.sin(q * 9) * .4, rot = 420 * s, st = 1 + .25 * Math.pow(1 - q, 3);
      tappo.style.opacity = s < .93 ? 1 : 0;
      tappo.style.filter = 'blur(' + (1.2 * Math.pow(1 - q, 3)).toFixed(2) + 'px)';
      tappo.style.transform = 'translate(' + x.toFixed(2) + 'cqw,' + y.toFixed(2) + 'cqw) rotate(' + rot.toFixed(0) + 'deg) scaleY(' + st.toFixed(2) + ')';
    } else tappo.style.opacity = 0;
    /* nebbiolina di gas */
    puff.forEach(function (e, n) {
      var t = Math.max(0, q - n * .03) / .3;
      if (q <= 0 || t >= 1) { e.style.opacity = 0; return; }
      e.style.opacity = (1 - t) * .9;
      e.style.transform = 'translate(' + (C.lean * -(n * 4) * t) + 'cqw,' + (-(2 + n * 4) * t) + 'cqw) scale(' + (.3 + t * 3.2) + ')';
    });
    /* spumante: getto veloce che frena e poi cade per gravita */
    var d = (1 - Math.exp(-K * q)) / K, ex = Math.exp(-K * q);
    gEl.forEach(function (e, n) {
      var g = gocce[n];
      if (q <= 0) { e.style.opacity = 0; return; }
      var x = g.vx * d, y = g.vy * d + .5 * G * q * q, vx = g.vx * ex, vy = g.vy * ex + G * q;
      var vel = Math.sqrt(vx * vx + vy * vy), len = g.s * (1 + Math.min(2.2, vel / 60)), ang = Math.atan2(vy, vx) * 57.296;
      e.style.opacity = g.g ? Math.max(0, 1 - q / .42) : Math.max(0, Math.min(1, (1 - q) / .5)) * .95;
      e.style.width = len.toFixed(2) + 'cqw'; e.style.height = g.s.toFixed(2) + 'cqw';
      e.style.transform = 'translate(' + x.toFixed(2) + 'cqw,' + y.toFixed(2) + 'cqw) rotate(' + ang.toFixed(0) + 'deg) translate(-50%,-50%)';
    });
    var testo = 1 - liscia(0, .26, p);
    velo.style.opacity = testo; testa.style.opacity = testo; giu.style.opacity = testo; giu.style.pointerEvents = testo < .2 ? 'none' : '';
    var fine = liscia(.9, 1, p);
    box.style.opacity = 1 - fine;
    if (p >= 1) esci();
  }
  /* quanto deve salire il tappo per uscire dall'inquadratura (in cqw) */
  function misura() { var r = box.querySelector('.dm-in-scena').getBoundingClientRect(), b = box.querySelector('.dm-in-bocca').getBoundingClientRect(); if (r.width) SU = (Math.max(b.top, 0) / r.width) * 100 + 8; }
  window.addEventListener('resize', misura);
  function esci() {
    if (chiuso) return; chiuso = true; cancelAnimationFrame(anim);
    root.classList.remove('dm-blocco');
    box.remove();
  }
  /* porta l'animazione a un valore; in avanti il tempo scorre in modo uniforme, come nella realta */
  function vaiA(meta, tot) {
    cancelAnimationFrame(anim);
    var da = p, durata = Math.max(250, Math.abs(meta - da) * tot), t0 = performance.now();
    (function passo(t) {
      var k = Math.min(1, (t - t0) / durata), e = meta > da ? k : (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
      p = da + (meta - da) * e; disegna();
      if (k < 1 && !chiuso) anim = requestAnimationFrame(passo); else { p = meta; disegna(); }
    })(t0);
  }
  function parti() { if (fermo) return esci(); vaiA(1, 1000); }
  function rilascia(veloce) { if (p >= .28 || veloce) parti(); else if (p > 0) vaiA(0, 600); }

  /* rotella o trackpad */
  var tw = 0;
  box.addEventListener('wheel', function (e) {
    e.preventDefault(); if (e.deltaY <= 0 && p <= 0) return;
    if (fermo) return esci();
    cancelAnimationFrame(anim); p = Math.max(0, Math.min(1, p + e.deltaY / 900)); disegna();
    clearTimeout(tw); tw = setTimeout(function () { rilascia(false); }, 160);
  }, { passive: false });
  /* dito */
  var t0y = null, t0p = 0, t0t = 0;
  box.addEventListener('touchstart', function (e) { if (e.touches.length !== 1) return; cancelAnimationFrame(anim); t0y = e.touches[0].clientY; t0p = p; t0t = Date.now(); }, { passive: true });
  box.addEventListener('touchmove', function (e) {
    if (t0y === null) return; e.preventDefault();
    p = Math.max(0, Math.min(1, t0p + (t0y - e.touches[0].clientY) / (window.innerHeight * .55))); disegna();
  }, { passive: false });
  function fineDito() {
    if (t0y === null) return; var veloce = (p - t0p) / Math.max(1, Date.now() - t0t) > .0012 && p > .08; t0y = null; rilascia(veloce);
  }
  box.addEventListener('touchend', fineDito); box.addEventListener('touchcancel', fineDito);
  /* bottone e tastiera */
  giu.addEventListener('click', parti);
  box.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') return esci();
    if (['ArrowDown', 'PageDown', ' ', 'Enter'].indexOf(e.key) > -1) { e.preventDefault(); parti(); }
  });
  if (window.DM_DEBUG || location.hash === '#dbg') window.__dmSet = function (v) { cancelAnimationFrame(anim); clearTimeout(tw); p = v; disegna(); };
  misura(); disegna();
  window.scrollTo(0, 0);
  box.focus({ preventScroll: true });
})();
