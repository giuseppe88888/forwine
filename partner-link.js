/* ============================================================================
   FORWINE · COLLEGAMENTI AI SITI DELLE CANTINE PARTNER E CONTEGGIO DEI CLICK
   ----------------------------------------------------------------------------
   Un solo file da modificare per ogni cantina che riceve visite da FORWINE
   (modello «promozione e traffico», diverso da Poggio al Pino che usa WhatsApp).

   Cosa fa, a ogni click su «Scopri sul sito»:
   1. apre il sito ufficiale della cantina in una nuova scheda, con i parametri
      UTM (utm_source=forwine …) e il nome del vino in utm_content: la cantina
      vede le visite di FORWINE nei suoi strumenti di analisi;
   2. invia un conteggio ANONIMO al foglio Google di FORWINE (se `contatore`
      è compilato): partner, vino, pulsante, pagina, telefono/computer, ora.
      Niente cookie, niente identificativi, niente dati personali: per questo
      vale anche per chi rifiuta i cookie e il conteggio è completo;
   3. se l'utente ha accettato i cookie statistici, registra anche l'evento
      «partner_click» in Google Analytics 4.

   Le pagine forwine.app/go/<cantina>/<vino> usano lo stesso file: sono i link
   da mettere su Instagram, nelle storie o nei QR code. Si rigenerano con
   `node strumenti/genera-go.js` quando si aggiunge un vino o una cantina.
   ============================================================================ */
(function () {
  'use strict';

  var CONF = {

    // Indirizzo dell'app Google Apps Script che scrive nel foglio dei click
    // (istruzioni in strumenti/contatore-click.gs). Vuoto = nessun invio.
    contatore: 'https://script.google.com/macros/s/AKfycbxw2ImW48wa5Ix2vZnCSTW7_m1L2Ii-Mxj1j29dENiwzIibaa4VYy6Qq053_VteXvpmvQ/exec',

    // Evento «partner_click» in Google Analytics 4 (solo con il consenso ai cookie).
    ga: true,

    partner: {
      sesi: {
        nome: 'Cantina SeSì',
        pagina: '/cantina-sesi',              // la sezione di FORWINE dedicata alla cantina

        // DA COMPLETARE: indirizzo del sito ufficiale, es. 'https://www.esempio.it/'.
        // Finché è vuoto i pulsanti non portano fuori da FORWINE e lo dicono.
        sito: 'https://www.cantinasesi.it/',

        // true quando la cantina conferma che sul sito si può acquistare:
        // il pulsante diventa «Scopri e acquista».
        vendeOnline: true,                    // il sito ha lo shop (14/12/2026)

        campagna: 'cantina_sesi',

        // Pagina di ciascun vino sul sito della cantina. Vuoto = sito principale.
        // La chiave è il nome del vino in minuscolo con i trattini (anche in /go/sesi/<chiave>).
        vini: {
          'nec-vi-nec-ventis': 'https://www.cantinasesi.it/prodotto/nec-vi-nec-ventis-bio/',
          'castellaro': 'https://www.cantinasesi.it/prodotto/castellaro-bio/',
          'calanchi': 'https://www.cantinasesi.it/prodotto/calanchi-vino-rosso-piceno-doc-bio/',
          'colle-guardia': 'https://www.cantinasesi.it/prodotto/colle-guardia-vino-bianco-docg-bio/',
          'luigina-maria': 'https://www.cantinasesi.it/prodotto/luigina-maria-vino-bianco-passerina-igt-bio/',
          'gioia': 'https://www.cantinasesi.it/prodotto/gioia-vino-rosato-igp-bio/',
          'luigina-maria-brut': 'https://www.cantinasesi.it/prodotto/luigina-maria-vino-spumante-brut/',
          'lefari': 'https://www.cantinasesi.it/prodotto/lefari/',
          'vino-cotto': 'https://www.cantinasesi.it/prodotto/1959/'
        }
      }
    }
  };

  /* -------------------------------------------------------------------------- */

  function chiaveVino(nome) {
    return String(nome || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function partner(id) { return CONF.partner[id] || null; }

  function haSito(id) {
    var P = partner(id);
    return !!(P && /^https?:\/\/[^\s]+\.[^\s]+/i.test(P.sito || ''));
  }

  // Indirizzo finale, con UTM. vino = chiave o nome del vino ('' = la cantina).
  function url(id, vino) {
    var P = partner(id); if (!P || !haSito(id)) return '';
    var k = vino ? chiaveVino(vino) : '';
    var base = (k && P.vini && P.vini[k]) || P.sito;
    var u;
    try { u = new URL(base); } catch (e) { return ''; }
    u.searchParams.set('utm_source', 'forwine');
    u.searchParams.set('utm_medium', 'referral');
    u.searchParams.set('utm_campaign', P.campagna || ('cantina_' + id));
    u.searchParams.set('utm_content', k || 'cantina');
    return u.toString();
  }

  function dispositivo() {
    try { return window.matchMedia('(max-width: 820px)').matches ? 'telefono' : 'computer'; } catch (e) { return ''; }
  }

  // Un doppio click accidentale sullo stesso pulsante conta una volta sola
  // (memoria della sola pagina aperta: nulla viene salvato sul dispositivo).
  var ultimi = {};

  function registra(id, vino, posizione) {
    var k = vino ? chiaveVino(vino) : 'cantina';
    var firma = id + '|' + k + '|' + posizione, ora = Date.now();
    if (ultimi[firma] && ora - ultimi[firma] < 5000) return false;
    ultimi[firma] = ora;

    var dati = {
      partner: id,
      vino: k,
      posizione: posizione || '',
      pagina: (function () { try { return location.pathname; } catch (e) { return ''; } })(),
      dispositivo: dispositivo(),
      ora: new Date().toISOString()
    };

    // 1 · conteggio anonimo nel foglio Google
    if (CONF.contatore) {
      try {
        var corpo = JSON.stringify(dati);
        if (navigator.sendBeacon) navigator.sendBeacon(CONF.contatore, new Blob([corpo], { type: 'text/plain;charset=UTF-8' }));
        else fetch(CONF.contatore, { method: 'POST', body: corpo, mode: 'no-cors', keepalive: true });
      } catch (e) {}
    }

    // 2 · Google Analytics 4, solo se l'utente ha dato il consenso (gtag esiste solo allora)
    if (CONF.ga) {
      try {
        if (typeof window.gtag === 'function') window.gtag('event', 'partner_click', {
          partner: id, vino: k, posizione: dati.posizione, transport_type: 'beacon'
        });
      } catch (e) {}
    }

    // 3 · prova dalla console: FORWINE_LINK.prova = true
    if (window.FORWINE_LINK && window.FORWINE_LINK.prova) {
      try { console.info('[FORWINE click]', dati); } catch (e) {}
    }
    return true;
  }

  window.FORWINE_LINK = {
    conf: CONF,
    chiave: chiaveVino,
    partner: partner,
    haSito: haSito,
    url: url,
    registra: registra,
    vendeOnline: function (id) { var P = partner(id); return !!(P && P.vendeOnline); },
    prova: false
  };
})();
