/* Genera i file per Google di forwine.app:
   - le pagine d'ingresso (confronta.html, tavola.html, ...): testo già scritto nell'HTML,
     poi caricano l'app completa (index.html) come prima;
   - le Guide agli abbinamenti (guide/index.html e guide/<slug>.html);
   - sitemap.xml.
   Uso, dalla cartella del sito:  node strumenti/genera-seo.js
   Non serve rilanciarlo quando cambia index.html; serve quando cambiano i testi qui sotto,
   le guide (strumenti/guide-contenuti.js) o i titoli delle pagine in forwine-plus.js. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const ORIGINE = 'https://forwine.app';
const OGGI = new Date().toISOString().slice(0, 10);
const AGGIORNATE = '2026-12-09'; // data delle guide: aggiornala quando ne cambi i testi

const leggi = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const scrivi = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ld = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';

// Titoli e descrizioni delle pagine: gli stessi che usa l'app (forwine-plus.js), così non si sdoppiano
const plus = leggi('forwine-plus.js');
const PAGINE = vm.runInNewContext('(' + plus.slice(plus.indexOf('var PAGINE = {') + 'var PAGINE = '.length, plus.indexOf('};', plus.indexOf('var PAGINE = {')) + 1) + ')');

// Database dei vini (per le guide)
const ctx = {}; vm.createContext(ctx);
vm.runInContext(leggi('database.js') + ';this.__db = viniDatabase;', ctx);
const DB = ctx.__db;
const GUIDE = require('./guide-contenuti.js');

const PIU_TESTO = {
  '/confronta': {
    h1: 'Due vini, un confronto chiaro',
    p: ['Scrivi il nome di due o tre vini e, se vuoi, scegli il piatto. FORWINE li mette uno accanto all’altro, con prezzo, aromi e abbinamenti, e ti dà un verdetto chiaro su quale bottiglia aprire.',
        'Il confronto usa solo i dati del database FORWINE. È gratuito e non serve registrarsi.']
  },
  '/wine-dna': {
    h1: 'Wine DNA: il tuo profilo di gusto, in sette domande',
    p: ['Rispondi d’istinto a sette domande: non ci sono risposte giuste. Le domande cambiano in base a quello che scegli e alla fine FORWINE confronta il tuo profilo con i vini del catalogo.',
        'In circa un minuto scopri i tratti del tuo gusto e i vini reali più compatibili con te, con il perché di ogni consiglio.']
  },
  '/tavola': {
    h1: 'Un vino per ogni portata, nel tuo budget',
    p: ['Scegli il menu, quanti siete e quanto vuoi spendere: FORWINE propone un vino per ogni portata, ripartisce il budget, calcola le bottiglie e ti prepara la lista della spesa.',
        'Utile per le cene con ospiti, i pranzi della domenica e i menu delle feste.']
  },
  '/cantina-poggio-al-pino': {
    h1: 'Cantina Poggio al Pino',
    p: ['Poggio al Pino 1872 coltiva a Cerreto Guidi, alle porte di Firenze, vecchi vigneti inerbiti con essenze spontanee, allevati ad archetto, capovolto e alberello, secondo i canoni dell’agricoltura biologica e biodinamica. La vinificazione avviene in giare di terracotta dell’Impruneta, senza chiarifica, filtrazione né stabilizzazione.',
        'Su FORWINE trovi le schede delle etichette (LORÌGINE, TEMPLÀRE e MÀYA), i prezzi per i privati e la richiesta diretta alla cantina su WhatsApp, anche per una sola bottiglia. FORWINE ha una collaborazione commerciale con questa cantina.']
  },
  '/cantine-partner': {
    h1: 'Cantine partner',
    p: ['Le cantine con cui FORWINE collabora: Cantina Poggio al Pino, a Cerreto Guidi in Toscana, con tre etichette vinificate in giare di terracotta dell’Impruneta; Cantina SeSì, ad Appignano del Tronto nelle Marche, con nove etichette da vigneti con certificazione biologica; Cantina Cà Matta, a Marano di Valpolicella in Veneto, con sei etichette biologiche della Valpolicella.',
        'I loro vini sono nel database FORWINE come tutti gli altri, con le fotografie delle bottiglie e le schede tecniche fornite dai produttori. Quelli di Poggio al Pino e di Cà Matta si richiedono alla cantina su WhatsApp; quelli di Cantina SeSì si acquistano sul sito ufficiale della cantina. FORWINE ha una collaborazione commerciale con queste cantine.']
  },
  '/cantina-ca-matta': {
    h1: 'Cantina Cà Matta',
    p: ['Cantina Cà Matta nasce a Marano di Valpolicella, in provincia di Verona, dall’azienda agricola creata da nonno Gianni e portata avanti dal nipote Alessandro. Oggi è una piccola azienda vitivinicola biologica a gestione familiare.',
        'Su FORWINE trovi le schede delle sei etichette (LE FRADARE, I MOSTACCI, IL GABAI, ANTRUM, AMARONE RISERVA 2020 e il recioto I MONTI), i prezzi del listino della cantina e la richiesta diretta su WhatsApp. FORWINE ha una collaborazione commerciale con questa cantina.']
  },
  '/cantina-sesi': {
    h1: 'Cantina SeSì',
    p: ['Cantina SeSì coltiva ad Appignano del Tronto, in provincia di Ascoli Piceno, vigneti con certificazione biologica CCPB su terreni di medio impasto tendente argilloso, allevati a Guyot. Dalle sue uve nascono Offida Rosso e Offida Pecorino DOCG, Rosso Piceno e Rosso Piceno Superiore, Passerina e rosato delle Marche, due spumanti e il vino cotto.',
        'Su FORWINE trovi le schede delle etichette (tra cui NEC VI NEC VENTIS, CASTELLARO, COLLE GUARDIA e LUIGINA MARIA), i prezzi indicativi del listino della cantina e il collegamento al suo sito ufficiale. FORWINE ha una collaborazione commerciale con questa cantina.']
  },
  '/f-for-restaurant': {
    h1: 'F for Restaurant: la tua carta delle bevande, consigliata piatto per piatto',
    p: ['Per ristoranti, trattorie, pizzerie, bistrot ed enoteche. Il cliente inquadra il QR code al tavolo, sceglie il piatto e riceve abbinamenti tra le bevande che hai davvero in carta: vino in bottiglia, al calice, birra e analcolici.',
        'Nessuna app da scaricare. Nella pagina trovi come funziona, i piani, i prezzi e le domande frequenti.']
  },
  '/ricerca': {
    h1: 'Cerca un vino per nome, piatto o aroma',
    p: ['Cerca tra i vini del database FORWINE per nome, piatto, regione o aroma, e ordina i risultati per prezzo, valutazione o tipologia.']
  },
  '/instagram': {
    h1: 'Arrivi da Instagram? Inizia da qui',
    p: ['È lo stesso sommelier dei reel di @forwine.app: dici cosa mangi, l’occasione e il budget, e FORWINE ti dice cosa stappare. Gratis, senza registrazione.']
  },
  '/chi-siamo': {
    h1: 'Due studenti del Sud, una domanda: che vino apriamo stasera?',
    p: ['Siamo due ragazzi del Sud: uno viene dalla Calabria, l’altro dalla Puglia. Ci siamo trovati a Piacenza, dove studiamo, uno Economia e l’altro Viticoltura ed Enologia.',
        'Abbiamo messo insieme quello che studiamo: le conoscenze di viticoltura ed enologia per capire i vini e gli abbinamenti, quelle di economia per costruire un servizio semplice, gratuito e che possa crescere. È nato FORWINE: dici cosa mangi, l’occasione e quanto vuoi spendere, e in tre scelte trovi il vino giusto.']
  }
};

// Dati strutturati propri di alcune pagine (la home tiene solo WebApplication e Organization)
const LD_PAGINA = {
  '/f-for-restaurant': {
    '@context': 'https://schema.org', '@type': 'Service', name: 'F for Restaurant',
    serviceType: 'Abbinamento tra piatti e bevande per ristoranti',
    description: 'Servizio digitale per ristoranti, pizzerie, bistrot ed enoteche: tramite QR code il cliente sceglie il piatto e riceve suggerimenti tra vino in bottiglia, vino al calice, birra e bevande analcoliche della carta del locale, senza scaricare un\'app.',
    provider: { '@id': ORIGINE + '/#org' }, url: ORIGINE + '/f-for-restaurant', inLanguage: 'it'
  },
  '/cantina-poggio-al-pino': {
    '@context': 'https://schema.org', '@type': 'Winery', name: 'Cantina Poggio al Pino',
    legalName: 'POGGIO AL PINO 1872 SRLS',
    description: 'Cantina di Cerreto Guidi (Firenze): vecchi vigneti in agricoltura biologica e biodinamica, vinificazione in giare di terracotta dell\'Impruneta.',
    address: { '@type': 'PostalAddress', addressLocality: 'Cerreto Guidi', addressRegion: 'FI', addressCountry: 'IT' },
    telephone: '+39 345 580 4703', email: 'info@poggioalpino.com',
    url: ORIGINE + '/cantina-poggio-al-pino'
  },
  '/cantina-ca-matta': {
    '@context': 'https://schema.org', '@type': 'Winery', name: 'Cantina Cà Matta',
    description: 'Cantina biologica a gestione familiare di Marano di Valpolicella (Verona): Valpolicella Classico, Superiore e Ripasso, Amarone Riserva, Recioto e Rosso Verona.',
    address: { '@type': 'PostalAddress', addressLocality: 'Marano di Valpolicella', addressRegion: 'VR', addressCountry: 'IT' },
    telephone: '+39 349 698 3946', email: 'info@cantinacamatta.it',
    url: ORIGINE + '/cantina-ca-matta'
  },
  '/cantina-sesi': {
    '@context': 'https://schema.org', '@type': 'Winery', name: 'Cantina SeSì',
    description: 'Cantina di Appignano del Tronto (Ascoli Piceno) con certificazione biologica CCPB: Offida Rosso DOCG, Offida Pecorino DOCG, Rosso Piceno, Passerina e rosato delle Marche.',
    address: { '@type': 'PostalAddress', addressLocality: 'Appignano del Tronto', addressRegion: 'AP', addressCountry: 'IT' },
    url: ORIGINE + '/cantina-sesi'
  }
};

const breadcrumb = items => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: ORIGINE + it[1] }))
});

const ICONE = '<link rel="icon" type="image/png" sizes="32x32" href="/img/logo-32.png">\n<link rel="icon" type="image/png" sizes="192x192" href="/img/logo-192.png">\n<link rel="apple-touch-icon" href="/img/logo-180.png">';

function testaComune({ title, desc, canon, url, og, ogAlt, tipo }) {
  return `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canon}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="${tipo || 'website'}">
<meta property="og:site_name" content="FORWINE">
<meta property="og:locale" content="it_IT">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt || title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FCFAF8">
${ICONE}`;
}

const LINK_PRINCIPALI = [
  ['/', 'Trova il tuo vino'], ['/confronta', 'Confronta'], ['/tavola', 'Tavola'], ['/wine-dna', 'Wine DNA'],
  ['/guide/', 'Guide agli abbinamenti'], ['/cantine-partner', 'Cantine partner'],
  ['/f-for-restaurant', 'F for Restaurant'], ['/chi-siamo', 'Chi siamo']
];

/* ---------- 1. Pagine d'ingresso ---------- */
for (const [p, meta] of Object.entries(PAGINE)) {
  const t = PIU_TESTO[p]; if (!t) throw new Error('Manca il testo per ' + p);
  const nome = p.slice(1);
  const canon = ORIGINE + (meta.canon || p);
  const extra = [];
  if (LD_PAGINA[p]) extra.push(ld(LD_PAGINA[p]));
  extra.push(ld(breadcrumb([['FORWINE', '/'], [meta.title.split(/[:|?]/)[0].trim(), p]])));
  const extraJs = JSON.stringify(extra.join('\n')).replace(/</g, '\\u003c');
  const html = `<!DOCTYPE html>
<html lang="it">
<head>
<!-- Pagina d'ingresso di forwine.app${p}: titolo, descrizione e testo propri (letti da Google anche senza JavaScript),
     poi carica l'app completa (index.html), che apre la sezione giusta.
     Generata da strumenti/genera-seo.js: non modificarla a mano. -->
${testaComune({ title: meta.title, desc: meta.desc, canon, url: ORIGINE + p, og: `${ORIGINE}/img/og/${nome}.jpg` })}
${extra.join('\n')}
<style>
body{margin:0;background:#FCFAF8;color:#2A2A2A;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;line-height:1.65}
.c{max-width:720px;margin:0 auto;padding:56px 24px;text-align:center}
.logo{display:inline-block;color:#722F37;letter-spacing:.3em;font-weight:700;text-decoration:none;margin-bottom:28px}
h1{font-family:'Playfair Display',Georgia,serif;font-weight:400;color:#722F37;font-size:clamp(1.7rem,5vw,2.4rem);line-height:1.2;margin:0 0 18px}
p{color:#5A4E50;margin:0 0 12px}
nav{margin-top:28px;font-size:.9rem}
nav a{color:#722F37;margin:0 8px;white-space:nowrap}
</style>
</head>
<body>
<main class="c">
<a class="logo" href="/">FORWINE</a>
<h1>${esc(t.h1)}</h1>
${t.p.map(x => '<p>' + esc(x) + '</p>').join('\n')}
<nav aria-label="Pagine di FORWINE">${LINK_PRINCIPALI.filter(l => l[0] !== p).map(l => `<a href="${l[0]}">${esc(l[1])}</a>`).join(' ')}</nav>
</main>
<script>
// Carica l'app completa al posto di questa pagina, aggiungendo i dati strutturati propri della pagina.
var FW_LD = ${extraJs};
fetch('/index.html', { cache: 'no-cache' })
  .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
  .then(function (h) { h = h.replace('</head>', FW_LD + '\\n</head>'); document.open(); document.write(h); document.close(); })
  .catch(function () { location.replace('/'); });
</script>
</body>
</html>
`;
  scrivi(nome + '.html', html);
}

/* ---------- 2. Guide ---------- */
const perSlug = Object.fromEntries(GUIDE.map(g => [g.slug, g]));
const vino = nome => { const v = DB.find(x => x.nome === nome); if (!v) throw new Error('Vino non trovato in database.js: ' + nome); return v; };
const TIPO = { rosso: 'Rosso', bianco: 'Bianco', rosato: 'Rosato', bollicine: 'Bollicine', dolce: 'Dolce' };
const dataIt = d => new Date(d + 'T12:00:00Z').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });

const testataGuida = `<header class="g-top">
  <a class="g-logo" href="/">FORWINE</a>
  <nav class="g-nav" aria-label="Menu principale">
    <a href="/">Trova il vino</a><a href="/confronta">Confronta</a><a href="/tavola">Tavola</a><a href="/guide/">Guide</a>
  </nav>
</header>`;
const piedeGuida = `<footer class="g-foot">
  <p class="g-foot-logo">FORWINE</p>
  <p>Il tuo sommelier digitale personale.</p>
  <nav aria-label="Pagine di FORWINE">${LINK_PRINCIPALI.map(l => `<a href="${l[0]}">${esc(l[1])}</a>`).join('')}<a href="/privacy.html">Privacy</a><a href="/cookie.html">Cookie</a></nav>
  <p class="g-foot-n">Prezzi indicativi, dal database FORWINE. Bevi responsabilmente.</p>
</footer>`;
const testaGuida = o => `<!DOCTYPE html>
<html lang="it">
<head>
${testaComune(o)}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/guide/guide.css">`;

for (const g of GUIDE) {
  const url = `${ORIGINE}/guide/${g.slug}`;
  const og = `${ORIGINE}/img/og/guide-${g.slug}.jpg`;
  const vini = g.vini.map(x => ({ ...vino(x.nome), perche: x.perche }));
  const schede = vini.map(v => `
      <li class="g-vino">
        <h3>${esc(v.nome)}</h3>
        <p class="g-vino-meta">${TIPO[v.tipo] || esc(v.tipo)} · ${esc(v.regione || v.paese || '')} · circa ${v.prezzo} €</p>
        <p>${esc(v.perche)}</p>
        <p class="g-vino-aroma"><span>Al naso:</span> ${esc(v.aroma)}</p>
      </li>`).join('');
  const sezioni = g.sezioni.map(s => `
    <section>
      <h2>${esc(s.h)}</h2>
      ${(s.p || []).map(x => `<p>${esc(x)}</p>`).join('\n      ')}
      ${s.lista ? '<ul class="g-lista">' + s.lista.map(x => `<li>${x}</li>`).join('') + '</ul>' : ''}
    </section>`).join('');
  const correlate = g.correlate.map(s => perSlug[s]).filter(Boolean);
  const schema = [
    ld({ '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.desc, image: og,
      datePublished: AGGIORNATE, dateModified: AGGIORNATE, inLanguage: 'it', mainEntityOfPage: url,
      author: { '@type': 'Organization', name: 'FORWINE', url: ORIGINE + '/' }, publisher: { '@id': ORIGINE + '/#org' } }),
    ld({ '@context': 'https://schema.org', '@type': 'Organization', '@id': ORIGINE + '/#org', name: 'FORWINE', url: ORIGINE + '/', logo: ORIGINE + '/img/logo-512.png' }),
    ld(breadcrumb([['FORWINE', '/'], ['Guide', '/guide/'], [g.breve, '/guide/' + g.slug]]))
  ];
  const html = `${testaGuida({ title: g.title, desc: g.desc, canon: url, url, og, ogAlt: g.h1, tipo: 'article' })}
${schema.join('\n')}
</head>
<body>
${testataGuida}
<main class="g-main">
  <nav class="g-briciole" aria-label="Sei qui"><a href="/">FORWINE</a> › <a href="/guide/">Guide</a> › <span>${esc(g.breve)}</span></nav>
  <article>
    <p class="g-eyebrow">Guida agli abbinamenti</p>
    <h1>${esc(g.h1)}</h1>
    <p class="g-risposta">${esc(g.risposta)}</p>
    <p class="g-data">Aggiornata il ${dataIt(AGGIORNATE)} · A cura di FORWINE</p>
    <aside class="g-cta">
      <p><strong>Hai un piatto diverso o un budget preciso?</strong> Dì a FORWINE cosa mangi, l’occasione e quanto vuoi spendere: in tre scelte trovi la bottiglia giusta.</p>
      <a class="g-btn" href="/">Trova il tuo vino</a>
    </aside>
    <section>
      <h2>I vini consigliati</h2>
      <ul class="g-vini">${schede}
      </ul>
    </section>
    ${sezioni}
    <section>
      <h2>Cosa evitare</h2>
      <p>${esc(g.evitare)}</p>
    </section>
    <section>
      <h2>Domande veloci</h2>
      ${g.domande.map(d => `<h3>${esc(d.q)}</h3>\n      <p>${esc(d.a)}</p>`).join('\n      ')}
    </section>
    <aside class="g-cta">
      <p><strong>Hai già delle bottiglie in casa?</strong> Con Confronta scrivi i nomi e scopri quale aprire. Con La Tavola pianifichi un vino per ogni portata.</p>
      <a class="g-btn" href="/confronta">Confronta i tuoi vini</a> <a class="g-btn g-btn--ghost" href="/tavola">Pianifica la tavola</a>
    </aside>
  </article>
  <section class="g-altre">
    <h2>Altre guide</h2>
    <ul>${correlate.map(c => `<li><a href="/guide/${c.slug}">${esc(c.h1)}</a></li>`).join('')}</ul>
    <p><a href="/guide/">Tutte le guide agli abbinamenti</a></p>
  </section>
</main>
${piedeGuida}
</body>
</html>
`;
  scrivi(`guide/${g.slug}.html`, html);
}

// Indice delle guide
{
  const url = ORIGINE + '/guide/';
  const title = 'Guide agli abbinamenti: che vino scegliere con ogni piatto | FORWINE';
  const desc = 'Che vino abbinare a pizza, sushi, carbonara, pesce, grigliata, formaggi e dolci: guide brevi con i vini consigliati e cosa evitare.';
  const html = `${testaGuida({ title, desc, canon: url, url, og: ORIGINE + '/img/og/guide.jpg', ogAlt: 'Guide agli abbinamenti di FORWINE' })}
${ld({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Guide agli abbinamenti', description: desc, url, inLanguage: 'it',
  hasPart: GUIDE.map(g => ({ '@type': 'Article', headline: g.h1, url: ORIGINE + '/guide/' + g.slug })) })}
${ld(breadcrumb([['FORWINE', '/'], ['Guide', '/guide/']]))}
</head>
<body>
${testataGuida}
<main class="g-main">
  <nav class="g-briciole" aria-label="Sei qui"><a href="/">FORWINE</a> › <span>Guide</span></nav>
  <p class="g-eyebrow">Guide agli abbinamenti</p>
  <h1>Che vino scegliere? Le guide di FORWINE</h1>
  <p class="g-risposta">Risposte brevi alle domande più comuni sul vino a tavola: per ogni piatto o occasione, i vini che funzionano, perché, e cosa evitare.</p>
  <ul class="g-indice">${GUIDE.map(g => `
    <li><a href="/guide/${g.slug}"><strong>${esc(g.h1)}</strong><span>${esc(g.desc)}</span></a></li>`).join('')}
  </ul>
  <aside class="g-cta">
    <p><strong>Non trovi il tuo piatto?</strong> Dì a FORWINE cosa mangi, l’occasione e il budget.</p>
    <a class="g-btn" href="/">Trova il tuo vino</a>
  </aside>
</main>
${piedeGuida}
</body>
</html>
`;
  scrivi('guide/index.html', html);
}

/* ---------- 3. Sitemap ---------- */
const voci = [
  ['/', OGGI, 'weekly', '1.0'],
  ['/guide/', OGGI, 'weekly', '0.9'],
  ...GUIDE.map(g => ['/guide/' + g.slug, AGGIORNATE, 'monthly', '0.8']),
  ...Object.entries(PAGINE).filter(([p, m]) => !m.canon).map(([p]) => [p, OGGI, 'monthly', p === '/instagram' || p === '/chi-siamo' ? '0.5' : '0.7']),
  ['/privacy.html', '2026-12-08', 'yearly', '0.2'],
  ['/cookie.html', '2026-12-08', 'yearly', '0.2']
];
scrivi('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  voci.map(v => `  <url><loc>${ORIGINE}${v[0]}</loc><lastmod>${v[1]}</lastmod><changefreq>${v[2]}</changefreq><priority>${v[3]}</priority></url>`).join('\n') +
  '\n</urlset>\n');

console.log('Fatto: ' + Object.keys(PAGINE).length + ' pagine d\'ingresso, ' + GUIDE.length + ' guide + indice, sitemap con ' + voci.length + ' indirizzi.');
