/* Contenuti delle Guide agli abbinamenti (forwine.app/guide/...).
   Ogni vino in "vini" deve esistere con lo stesso nome in database.js: prezzo, aromi,
   temperatura e tipologia vengono letti da lì, così restano allineati con l'app.
   Dopo una modifica: node strumenti/genera-seo.js */
module.exports = [
{
  slug: 'vino-pizza',
  breve: 'Pizza',
  title: 'Che vino abbinare alla pizza: le scelte per ogni pizza | FORWINE',
  h1: 'Che vino abbinare alla pizza',
  desc: 'Margherita, diavola, quattro formaggi o marinara: quale vino scegliere con la pizza, perché funziona e quali bottiglie evitare.',
  risposta: 'Con la pizza funzionano i vini freschi e poco tannici, meglio ancora se con un po’ di bollicina: un rosso frizzante come Gragnano o Lambrusco pulisce la bocca dalla mozzarella e regge l’acidità del pomodoro. Per le pizze bianche o con il pesce va benissimo un bianco campano come la Falanghina.',
  sezioni: [
    { h: 'Perché il pomodoro cambia tutto', p: [
      'Il pomodoro è acido e la mozzarella è grassa: il vino giusto deve avere a sua volta una buona freschezza, altrimenti sembra piatto, e non troppo tannino, che con l’acidità del pomodoro diventa ruvido e amaro. Le bollicine aiutano perché sgrassano il palato a ogni sorso.',
      'Non serve spendere molto: con la pizza i vini giovani, semplici e serviti un po’ freschi danno più soddisfazione delle bottiglie importanti.' ] },
    { h: 'Pizza per pizza', lista: [
      '<strong>Margherita e marinara:</strong> Gragnano o Lambrusco, oppure una bollicina come il Prosecco.',
      '<strong>Diavola, salame piccante, salsiccia:</strong> un rosso fruttato e succoso come la Barbera, che regge il grasso e il piccante senza bruciare.',
      '<strong>Bianche, con verdure o con il pesce:</strong> Falanghina o un bianco fresco e sapido.',
      '<strong>Quattro formaggi:</strong> una bollicina secca, che alleggerisce il formaggio fuso.' ] }
  ],
  vini: [
    { nome: 'Gragnano della Penisola Sorrentina DOC', perche: 'Il rosso frizzante della pizzeria napoletana: fruttato, leggero, servito fresco. Con la margherita è l’abbinamento di casa.' },
    { nome: 'Lambrusco Grasparossa DOC (Emilia)', perche: 'Spuma vivace e frutto scuro: pulisce la bocca dalla mozzarella e sta bene anche con salumi e salsiccia.' },
    { nome: 'Falanghina del Sannio DOC (Campania)', perche: 'Bianco fresco e sapido per pizze bianche, con verdure o con acciughe.' },
    { nome: 'Barbera d\'Asti DOCG (Piemonte)', perche: 'Rosso con tanta acidità e poco tannino: ideale con diavola, salsiccia e pizze più saporite.' },
    { nome: 'Prosecco DOC (Veneto/Friuli)', perche: 'La scelta facile per tutti: bollicina fresca che va d’accordo con quasi ogni pizza.' }
  ],
  evitare: 'Rossi molto strutturati, tannici o affinati a lungo in legno (Barolo, Amarone, Brunello): con il pomodoro diventano pesanti e amari, e sono sprecati.',
  domande: [
    { q: 'Meglio vino o birra con la pizza?', a: 'Dipende dal gusto, ma un vino frizzante come Gragnano o Lambrusco fa lo stesso lavoro della birra (bollicine e freschezza) con più profumo.' },
    { q: 'Il vino rosso con la pizza va servito freddo?', a: 'Fresco, non freddo: un Lambrusco intorno ai 10-12 °C, una Barbera intorno ai 14-16 °C.' },
    { q: 'Che vino con la pizza margherita?', a: 'Un rosso frizzante e fruttato (Gragnano, Lambrusco) oppure un Prosecco.' }
  ],
  correlate: ['vino-aperitivo', 'vino-grigliata', 'vino-formaggi', 'vino-carbonara']
},
{
  slug: 'vino-sushi',
  breve: 'Sushi',
  title: 'Che vino abbinare al sushi: bianchi e bollicine giusti | FORWINE',
  h1: 'Che vino abbinare al sushi',
  desc: 'Nigiri, uramaki, sashimi e tempura: quale vino bere con il sushi, perché i rossi tannici non funzionano e 6 bottiglie consigliate.',
  risposta: 'Con il sushi scegli un bianco fresco e minerale o una bollicina secca: Riesling, Vermentino, Albariño o un metodo classico come il Trento DOC. Evita i rossi tannici, che con pesce crudo e salsa di soia lasciano un sapore metallico.',
  sezioni: [
    { h: 'Cosa cercare nel bicchiere', p: [
      'Il sushi ha sapori delicati, il riso è leggermente dolce e la salsa di soia è salata. Servono vini con acidità alta, poco o niente legno e alcol moderato, che rinfreschino senza coprire il pesce.',
      'Le bollicine sono il jolly: funzionano con il salmone grasso, con la tempura fritta e con gli uramaki con salse.' ] },
    { h: 'Pezzo per pezzo', lista: [
      '<strong>Sashimi e nigiri di pesce bianco:</strong> bianchi minerali e asciutti (Albariño, Vermentino).',
      '<strong>Salmone e tonno:</strong> bollicina metodo classico o Riesling secco.',
      '<strong>Tempura e fritti:</strong> bollicina, che sgrassa.',
      '<strong>Uramaki con salse dolci (teriyaki, philadelphia, maionese):</strong> un Riesling con un filo di dolcezza, come il Kabinett della Mosella.',
      '<strong>Wasabi e zenzero:</strong> vini aromatici e freschi, mai alcolici.' ] }
  ],
  vini: [
    { nome: 'Trento DOC (Trentino)', perche: 'Metodo classico di montagna: bollicina fine e acidità che reggono salmone, tempura e salse.' },
    { nome: 'Riesling Trocken (Germania)', perche: 'Secco, tagliente, agrumato: il bianco più versatile con il pesce crudo.' },
    { nome: 'Riesling Kabinett Mosella (Germania)', perche: 'Leggero e con un tocco di dolcezza che sposa uramaki con salse dolci e piccante.' },
    { nome: 'Albariño Rías Baixas (Spagna)', perche: 'Bianco atlantico, salino e fresco: perfetto con sashimi e nigiri.' },
    { nome: 'Vermentino di Sardegna DOC', perche: 'Mediterraneo, sapido e profumato, a un prezzo facile.' },
    { nome: 'Sauvignon Blanc Marlborough (Nuova Zelanda)', perche: 'Profumi verdi e di frutto della passione: tiene testa a wasabi e zenzero.' }
  ],
  evitare: 'Rossi tannici e bianchi passati in barrique: il tannino con il pesce crudo e la soia dà una sensazione metallica, il legno copre i sapori delicati.',
  domande: [
    { q: 'Si può bere vino rosso con il sushi?', a: 'Solo rossi molto leggeri e poco tannici, serviti freschi. Nella maggior parte dei casi un bianco o una bollicina funzionano meglio.' },
    { q: 'Prosecco o Champagne con il sushi?', a: 'Vanno bene entrambi; un metodo classico (Trento DOC, Franciacorta, Champagne) ha più struttura e regge meglio salmone e tempura.' },
    { q: 'Che vino con il sushi all you can eat?', a: 'Una bollicina secca o un Vermentino: sono versatili e accompagnano tutti i pezzi senza dover cambiare bottiglia.' }
  ],
  correlate: ['vino-pesce', 'vino-aperitivo', 'vino-cena-romantica', 'vino-pizza']
},
{
  slug: 'vino-carbonara',
  breve: 'Carbonara',
  title: 'Che vino abbinare alla carbonara: bianchi e rossi del Lazio | FORWINE',
  h1: 'Che vino abbinare alla carbonara',
  desc: 'Guanciale, uovo e pecorino: il vino giusto per la carbonara, dai bianchi laziali al Cesanese, e cosa evitare.',
  risposta: 'La carbonara è grassa e sapida: vuole un vino con molta freschezza. La scelta classica è un bianco laziale strutturato come il Frascati Superiore, o un Verdicchio; se preferisci il rosso, un Cesanese giovane e poco tannico.',
  sezioni: [
    { h: 'Perché serve un vino fresco', p: [
      'Guanciale, tuorlo e pecorino riempiono la bocca di grasso e sale. L’acidità del vino (e le bollicine, se ci sono) pulisce il palato e fa venire voglia della forchettata successiva.',
      'Il vino deve però avere un po’ di corpo: un bianco troppo esile sparisce davanti al pecorino.' ] },
    { h: 'Le stesse regole per amatriciana e gricia', p: [
      'Con la gricia valgono gli stessi vini della carbonara. Con l’amatriciana, per via del pomodoro, il rosso leggero (Cesanese) diventa la scelta migliore.' ] }
  ],
  vini: [
    { nome: 'Frascati Superiore DOCG', perche: 'Il bianco dei Castelli Romani: sapido, con buon corpo, abbinamento di territorio.' },
    { nome: 'Verdicchio dei Castelli di Jesi DOC', perche: 'Acidità alta e finale ammandorlato: regge il grasso del guanciale.' },
    { nome: 'Pecorino Offida DOCG (Base)', perche: 'Bianco marchigiano pieno e fresco, con note di erbe: sta bene con il pecorino romano.' },
    { nome: 'Cesanese del Piglio DOCG (Lazio)', perche: 'Rosso laziale fruttato e speziato, con tannini morbidi: perfetto anche con l’amatriciana.' },
    { nome: 'Franciacorta DOCG (Lombardia)', perche: 'Se vuoi brindare: la bollicina metodo classico sgrassa a meraviglia.' }
  ],
  evitare: 'Rossi molto tannici o pieni di legno: con uovo e pecorino diventano pesanti. Anche i bianchi troppo leggeri e neutri non reggono il piatto.',
  domande: [
    { q: 'Con la carbonara meglio bianco o rosso?', a: 'Di solito il bianco strutturato funziona meglio; un rosso leggero come il Cesanese va bene se preferisci il rosso.' },
    { q: 'Che vino con la gricia?', a: 'Gli stessi della carbonara: Frascati Superiore, Verdicchio o una bollicina.' },
    { q: 'Che vino con l’amatriciana?', a: 'Un rosso fresco e poco tannico, come il Cesanese o un Montepulciano giovane.' }
  ],
  correlate: ['vino-pizza', 'vino-formaggi', 'vino-grigliata', 'vino-cenone-natale']
},
{
  slug: 'vino-pesce',
  breve: 'Pesce',
  title: 'Che vino abbinare al pesce: crudo, fritto, al forno, in umido | FORWINE',
  h1: 'Che vino abbinare al pesce',
  desc: 'Crudi, frittura, pesce al forno, zuppe e tonno: quale vino scegliere per ogni preparazione di pesce, con le bottiglie consigliate.',
  risposta: 'Con il pesce il vino si sceglie in base alla cottura: bollicine e bianchi minerali con i crudi e la frittura, bianchi più strutturati con il pesce al forno, rosati o rossi leggeri con le zuppe al pomodoro e il tonno.',
  sezioni: [
    { h: 'Preparazione per preparazione', lista: [
      '<strong>Crudi, ostriche, carpacci:</strong> metodo classico secco o un bianco salino e minerale.',
      '<strong>Frittura di pesce:</strong> bollicina, che sgrassa, oppure un bianco fresco e sapido.',
      '<strong>Pesce al forno o alla griglia:</strong> un bianco di corpo come Fiano o Greco di Tufo.',
      '<strong>Zuppe e pesce in umido al pomodoro:</strong> un rosato di carattere come il Cerasuolo d’Abruzzo.',
      '<strong>Tonno e salmone cotti:</strong> rosato o un rosso molto leggero servito fresco.' ] },
    { h: 'La regola del rosso con il pesce', p: [
      'Il problema non è il colore ma il tannino: con il pesce dà un sapore metallico. Un rosso leggero e poco tannico, servito fresco, può funzionare con pesci saporiti e sughi al pomodoro.' ] }
  ],
  vini: [
    { nome: 'Champagne Brut Blanc de Blancs', perche: 'Il classico con i crudi e le ostriche: bollicina fine, gesso e agrumi.' },
    { nome: 'Vermentino di Gallura Superiore DOCG', perche: 'Salino e profumato di macchia mediterranea: frittura, crudi, pesce alla griglia.' },
    { nome: 'Fiano di Avellino DOCG (Campania)', perche: 'Bianco di corpo, con note di nocciola: perfetto con il pesce al forno.' },
    { nome: 'Greco di Tufo DOCG (Campania)', perche: 'Minerale e strutturato: regge orate, branzini e crostacei.' },
    { nome: 'Cerasuolo d\'Abruzzo DOC', perche: 'Rosato intenso con frutto rosso e freschezza: brodetti, zuppe, tonno.' }
  ],
  evitare: 'Rossi tannici e strutturati, e bianchi molto legnosi con pesci delicati: coprono il sapore del pesce.',
  domande: [
    { q: 'Che vino con la frittura di pesce?', a: 'Una bollicina secca (Franciacorta, Trento DOC, Prosecco) o un Vermentino.' },
    { q: 'Che vino con il pesce spada o il tonno?', a: 'Un bianco di corpo, un rosato come il Cerasuolo d’Abruzzo o un rosso leggero servito fresco.' },
    { q: 'Che vino con gli spaghetti alle vongole?', a: 'Un bianco fresco e sapido: Vermentino, Falanghina o Verdicchio.' }
  ],
  correlate: ['vino-sushi', 'vino-cenone-natale', 'vino-aperitivo', 'vino-cena-romantica']
},
{
  slug: 'vino-grigliata',
  breve: 'Grigliata',
  title: 'Che vino abbinare alla grigliata di carne: i rossi giusti | FORWINE',
  h1: 'Che vino abbinare alla grigliata di carne',
  desc: 'Bistecca, salsicce, costine e arrosticini: quale vino scegliere per la grigliata di carne, con 5 rossi consigliati per ogni budget.',
  risposta: 'Con la carne alla griglia servono rossi con struttura e tannino, che puliscano il grasso: Chianti Classico con la bistecca, Primitivo o Montepulciano con salsicce e costine, Lambrusco se la grigliata è informale e all’aperto.',
  sezioni: [
    { h: 'Taglio per taglio', lista: [
      '<strong>Bistecca e tagliata:</strong> un rosso strutturato e asciutto, come Chianti Classico o Aglianico.',
      '<strong>Salsicce, costine, pancetta:</strong> rossi fruttati e morbidi (Primitivo, Montepulciano) o un Lambrusco secco.',
      '<strong>Pollo e carni bianche alla griglia:</strong> un rosso leggero o un rosato strutturato.',
      '<strong>Salse barbecue dolci e affumicate:</strong> rossi morbidi e maturi come il Primitivo di Manduria.' ] },
    { h: 'Con il caldo', p: [
      'D’estate anche il rosso va servito più fresco del solito (16-18 °C): un vino caldo sembra solo alcolico. Il Lambrusco servito fresco è perfetto per le grigliate all’aperto.' ] }
  ],
  vini: [
    { nome: 'Chianti Classico DOCG (Toscana)', perche: 'Il tannino e l’acidità del Sangiovese sono fatti per la bistecca.' },
    { nome: 'Primitivo di Manduria DOC (Puglia)', perche: 'Rosso pugliese caldo e morbido: costine, salsicce e salse barbecue.' },
    { nome: 'Montepulciano d\'Abruzzo DOC (Abruzzo)', perche: 'Generoso e conveniente: il rosso da grigliata per eccellenza, anche con gli arrosticini.' },
    { nome: 'Aglianico del Vulture DOC (Basilicata)', perche: 'Strutturato e profondo: per tagli importanti e carni frollate.' },
    { nome: 'Lambrusco Grasparossa DOC (Emilia)', perche: 'Fresco e frizzante: la scelta più facile con salsicce e pancetta.' }
  ],
  evitare: 'Bianchi leggeri e vini molto delicati: il grasso e l’affumicato della griglia li cancellano.',
  domande: [
    { q: 'Che vino con la fiorentina?', a: 'Un Chianti Classico o un rosso toscano a base di Sangiovese.' },
    { q: 'Che vino con gli arrosticini?', a: 'Il Montepulciano d’Abruzzo, abbinamento di territorio.' },
    { q: 'Quanto vino serve per una grigliata?', a: 'Calcola circa mezza bottiglia a persona. Con La Tavola di FORWINE puoi farlo calcolare in base a ospiti e budget.' }
  ],
  correlate: ['vino-pizza', 'vino-formaggi', 'vino-carbonara', 'vino-cenone-natale']
},
{
  slug: 'vino-formaggi',
  breve: 'Formaggi',
  title: 'Che vino abbinare ai formaggi: freschi, stagionati, erborinati | FORWINE',
  h1: 'Che vino abbinare ai formaggi',
  desc: 'Mozzarella, caprini, Parmigiano, gorgonzola: come scegliere il vino giusto per ogni formaggio e per un tagliere misto.',
  risposta: 'Più il formaggio è stagionato, più il vino può essere strutturato: bianchi freschi con i formaggi freschi, rossi importanti con quelli stagionati, vini dolci con gli erborinati come il gorgonzola. Per un tagliere misto la scelta più sicura è una bollicina metodo classico.',
  sezioni: [
    { h: 'Formaggio per formaggio', lista: [
      '<strong>Freschi (mozzarella, ricotta, stracchino):</strong> bianchi giovani e fragranti come il Lugana.',
      '<strong>Caprini:</strong> Sauvignon, il cui profumo erbaceo è l’abbinamento classico.',
      '<strong>Semistagionati:</strong> rossi di medio corpo o bianchi strutturati.',
      '<strong>Molto stagionati (Parmigiano 36 mesi, pecorini stagionati):</strong> rossi importanti come Nebbiolo o Amarone.',
      '<strong>Erborinati (gorgonzola, roquefort):</strong> un passito, per contrasto tra dolce e sapido.' ] },
    { h: 'Il tagliere misto', p: [
      'Con tanti formaggi diversi è impossibile accontentarli tutti con un rosso. Una bollicina metodo classico secca accompagna dai freschi agli stagionati; per chiudere, un passito con l’erborinato.' ] }
  ],
  vini: [
    { nome: 'Lugana DOC (Veneto/Lombardia)', perche: 'Bianco morbido e fresco per mozzarella, burrata e formaggi freschi.' },
    { nome: 'Sauvignon Collio DOC', perche: 'Profumi di erba e salvia: l’abbinamento classico con i caprini.' },
    { nome: 'Nebbiolo d\'Alba DOC', perche: 'Tannino elegante per Parmigiano e formaggi stagionati, senza la spesa di un Barolo.' },
    { nome: 'Amarone della Valpolicella DOCG', perche: 'Potente e avvolgente: per i formaggi più stagionati e saporiti.' },
    { nome: 'Passito di Pantelleria DOC', perche: 'Dolce di albicocca e miele: il contrasto perfetto con il gorgonzola.' },
    { nome: 'Franciacorta DOCG (Lombardia)', perche: 'La bollicina che mette d’accordo tutto il tagliere.' }
  ],
  evitare: 'Rossi giovani e molto tannici con i formaggi freschi, e vini secchi con gli erborinati: in entrambi i casi il vino sembra amaro.',
  domande: [
    { q: 'Che vino con il Parmigiano Reggiano?', a: 'Con quello giovane una bollicina o un Lambrusco; con quello molto stagionato un rosso strutturato come il Nebbiolo.' },
    { q: 'Che vino con il gorgonzola?', a: 'Un passito o un vino dolce: il contrasto tra dolce e salato è l’abbinamento classico.' },
    { q: 'Che vino per un tagliere di salumi e formaggi?', a: 'Una bollicina metodo classico o un Lambrusco secco.' }
  ],
  correlate: ['vino-aperitivo', 'vino-dolci', 'vino-grigliata', 'vino-cena-romantica']
},
{
  slug: 'vino-dolci',
  breve: 'Dolci',
  title: 'Che vino abbinare ai dolci: panettone, crostate, cioccolato | FORWINE',
  h1: 'Che vino abbinare ai dolci',
  desc: 'La regola per abbinare vino e dolci, e le bottiglie giuste per panettone, crostate, pasticceria secca e cioccolato.',
  risposta: 'La regola d’oro: il vino deve essere dolce almeno quanto il dessert. Moscato d’Asti con panettone e pandoro, Brachetto con le crostate di frutti rossi, un passito con la pasticceria secca, un rosso dolce come il Recioto con il cioccolato fondente.',
  sezioni: [
    { h: 'Perché lo spumante brut non va con il dolce', p: [
      'Accanto a un dessert un vino secco sembra acido e amaro. È l’errore più comune delle feste: il brindisi con lo spumante brut sopra il panettone. Se vuoi le bollicine, scegli un Moscato d’Asti o uno spumante dolce.' ] },
    { h: 'Dolce per dolce', lista: [
      '<strong>Panettone e pandoro:</strong> Moscato d’Asti.',
      '<strong>Crostate di frutti rossi:</strong> Brachetto d’Acqui.',
      '<strong>Pasticceria secca, cantucci, crostate di confettura:</strong> un passito o un Vin Santo.',
      '<strong>Cioccolato fondente:</strong> un rosso dolce come il Recioto della Valpolicella.',
      '<strong>Tiramisù e dolci al cucchiaio:</strong> Moscato d’Asti, leggero e poco alcolico.' ] }
  ],
  vini: [
    { nome: 'Moscato d\'Asti DOCG (Piemonte)', perche: 'Dolce, leggero, appena frizzante e poco alcolico: con panettone e dolci al cucchiaio.' },
    { nome: 'Brachetto d\'Acqui DOCG', perche: 'Rosso dolce e frizzante, profumato di rosa e fragola: con le crostate di frutti rossi.' },
    { nome: 'Passito di Pantelleria DOC', perche: 'Albicocca, fichi secchi e miele: con pasticceria secca e dolci di mandorle.' },
    { nome: 'Recioto della Valpolicella DOCG', perche: 'Rosso dolce e intenso: uno dei pochi vini che reggono il cioccolato fondente.' },
    { nome: 'Malvasia delle Lipari Passito DOC', perche: 'Dolce e aromatico: con cannoli, cassata e pasticceria siciliana.' }
  ],
  evitare: 'Spumanti brut, bianchi e rossi secchi accanto al dolce: diventano acidi e amari.',
  domande: [
    { q: 'Che vino con il panettone?', a: 'Un Moscato d’Asti o uno spumante dolce. Evita il brut.' },
    { q: 'Che vino con il cioccolato?', a: 'Con il fondente un rosso dolce come il Recioto; con il cioccolato al latte un passito.' },
    { q: 'Che vino con il tiramisù?', a: 'Un Moscato d’Asti, leggero e fresco, che non appesantisce.' }
  ],
  correlate: ['vino-cenone-natale', 'vino-formaggi', 'vino-cena-romantica', 'vino-aperitivo']
},
{
  slug: 'vino-cena-romantica',
  breve: 'Cena romantica',
  title: 'Che vino scegliere per una cena romantica o un appuntamento | FORWINE',
  h1: 'Che vino scegliere per una cena romantica',
  desc: 'Bollicine rosé, Pinot Nero o un grande classico: come scegliere il vino per un appuntamento o una cena a due senza sbagliare.',
  risposta: 'Per una cena a due scegli un vino versatile ed elegante, che stia bene con più portate: una bollicina rosé metodo classico per iniziare (e anche per tutta la cena), un Pinot Nero se servono un rosso leggero e raffinato, un Moscato d’Asti per il dolce.',
  sezioni: [
    { h: 'Perché la bollicina rosé funziona sempre', p: [
      'Ha la freschezza per gli antipasti e il pesce e abbastanza struttura per la carne bianca: con una sola bottiglia copri quasi tutta la cena, e fa sempre la sua figura.' ] },
    { h: 'Tre consigli pratici', lista: [
      'Meglio una bottiglia buona che due mediocri: in due, una bottiglia basta per tutta la cena.',
      'Evita vini troppo alcolici e pesanti: la serata è lunga.',
      'Controlla la temperatura: bollicine 6-8 °C, rossi leggeri 14-16 °C.' ] }
  ],
  vini: [
    { nome: 'Franciacorta Rosé DOCG', perche: 'Bollicina italiana elegante, che accompagna dall’antipasto al secondo.' },
    { nome: 'Champagne Brut Rosé', perche: 'Se vuoi fare colpo: festa, eleganza e grande versatilità.' },
    { nome: 'Pinot Nero Alto Adige Riserva DOC', perche: 'Rosso delicato e profumato: con carni bianche, funghi, salmone.' },
    { nome: 'Chianti Classico DOCG (Toscana)', perche: 'Un classico che non delude, se il menu è di carne o pasta al ragù.' },
    { nome: 'Moscato d\'Asti DOCG (Piemonte)', perche: 'Per chiudere con il dolce in leggerezza.' }
  ],
  evitare: 'Vini troppo tannici e alcolici, o la bottiglia più costosa scelta solo per il prezzo: conta che stia bene con i piatti.',
  domande: [
    { q: 'Che vino portare a una cena a casa di qualcuno?', a: 'Una bollicina metodo classico è sempre gradita e si può aprire subito come aperitivo.' },
    { q: 'Rosso o bianco per un appuntamento?', a: 'Se non conosci i gusti dell’altra persona, una bollicina rosé mette d’accordo tutti.' },
    { q: 'Quanto spendere per una cena romantica?', a: 'Tra 15 e 35 euro trovi ottime bollicine e rossi eleganti; con FORWINE puoi impostare il budget e vedere le scelte.' }
  ],
  correlate: ['vino-aperitivo', 'vino-sushi', 'vino-dolci', 'vino-pesce']
},
{
  slug: 'vino-aperitivo',
  breve: 'Aperitivo',
  title: 'Che vino per l’aperitivo: bollicine, bianchi e rosati | FORWINE',
  h1: 'Che vino scegliere per l’aperitivo',
  desc: 'Prosecco, Franciacorta, bianchi freschi, rosati e Lambrusco: i vini migliori per l’aperitivo e cosa abbinare a stuzzichini e taglieri.',
  risposta: 'Per l’aperitivo servono vini freschi, leggeri e facili da bere: le bollicine sono la scelta classica (Prosecco Superiore o, per un tono più importante, Franciacorta), ma funzionano bene anche un bianco profumato come il Vermentino, un rosato come il Chiaretto o un Lambrusco con i salumi.',
  sezioni: [
    { h: 'In base a cosa c’è sul tavolo', lista: [
      '<strong>Patatine, olive, frutta secca:</strong> Prosecco o un bianco fresco.',
      '<strong>Salumi:</strong> Lambrusco secco o un rosato.',
      '<strong>Formaggi:</strong> bollicina metodo classico.',
      '<strong>Crudi e tartine di pesce:</strong> Vermentino o una bollicina secca.',
      '<strong>Fritti:</strong> qualsiasi bollicina.' ] },
    { h: 'Quanto ne serve', p: [
      'Per un aperitivo di un’ora e mezza conta circa un terzo di bottiglia a persona. Se diventa un apericena, sali a mezza bottiglia.' ] }
  ],
  vini: [
    { nome: 'Prosecco Superiore DOCG (Veneto)', perche: 'Fresco, floreale e conveniente: l’aperitivo all’italiana.' },
    { nome: 'Franciacorta DOCG (Lombardia)', perche: 'Metodo classico, più struttura: quando l’aperitivo è un’occasione.' },
    { nome: 'Vermentino di Sardegna DOC', perche: 'Bianco sapido e profumato per stuzzichini e crudi.' },
    { nome: 'Bardolino Chiaretto DOC (Veneto)', perche: 'Rosato leggero e fruttato, perfetto all’aperto.' },
    { nome: 'Lambrusco Salamino DOC (Emilia)', perche: 'Rosso frizzante e secco, il compagno naturale dei salumi.' }
  ],
  evitare: 'Rossi importanti e vini molto alcolici: appesantiscono e coprono gli stuzzichini.',
  domande: [
    { q: 'Prosecco o Franciacorta per l’aperitivo?', a: 'Il Prosecco è più fruttato e leggero, il Franciacorta più strutturato e secco. Per un aperitivo informale va benissimo il Prosecco.' },
    { q: 'Che vino rosso per l’aperitivo?', a: 'Un rosso frizzante come il Lambrusco, servito fresco.' },
    { q: 'Che vino per un apericena?', a: 'Una bollicina per iniziare e un rosato o un Lambrusco per accompagnare i piatti.' }
  ],
  correlate: ['vino-formaggi', 'vino-pizza', 'vino-sushi', 'vino-cena-romantica']
},
{
  slug: 'vino-cenone-natale',
  breve: 'Cenone di Natale',
  title: 'Che vini servire al cenone di Natale e alla Vigilia | FORWINE',
  h1: 'Che vini servire al cenone di Natale',
  desc: 'Antipasti, pesce della Vigilia, cappone, bollito e panettone: come scegliere i vini per il menu delle feste, portata per portata.',
  risposta: 'Al cenone di Natale conviene un vino per fase: una bollicina metodo classico con gli antipasti, un bianco di corpo con il pesce della Vigilia, un rosso elegante con cappone, arrosti e bollito, e un Moscato d’Asti con panettone e pandoro.',
  sezioni: [
    { h: 'Portata per portata', lista: [
      '<strong>Antipasti e brindisi:</strong> Trento DOC o Franciacorta.',
      '<strong>Primi e secondi di pesce (Vigilia):</strong> un bianco strutturato come il Fiano di Avellino.',
      '<strong>Cappone, arrosti, bollito:</strong> un rosso elegante, come il Nebbiolo d’Alba o un Chianti Classico.',
      '<strong>Lasagne e primi al ragù:</strong> un rosso di medio corpo, come la Barbera.',
      '<strong>Panettone e pandoro:</strong> Moscato d’Asti, non lo spumante brut.' ] },
    { h: 'Quante bottiglie servono', p: [
      'Per un pranzo o una cena lunga conta da mezza bottiglia a tre quarti di bottiglia a persona in tutto, divisi tra le portate. Con La Tavola di FORWINE inserisci menu, numero di ospiti e budget e ottieni la lista con il numero di bottiglie.' ] }
  ],
  vini: [
    { nome: 'Trento DOC (Trentino)', perche: 'Bollicina metodo classico per il brindisi e gli antipasti.' },
    { nome: 'Fiano di Avellino DOCG (Campania)', perche: 'Bianco di corpo per il pesce della Vigilia e i primi di mare.' },
    { nome: 'Nebbiolo d\'Alba DOC', perche: 'Rosso elegante per cappone, arrosti e bollito.' },
    { nome: 'Barbera d\'Asti DOCG (Piemonte)', perche: 'Fresca e versatile: lasagne, primi al ragù, salumi.' },
    { nome: 'Moscato d\'Asti DOCG (Piemonte)', perche: 'Il compagno giusto per panettone e pandoro.' }
  ],
  evitare: 'Usare un solo vino per tutto il menu (di solito un rosso importante che stanca), e brindare con il brut sopra il panettone.',
  domande: [
    { q: 'Che vino con il cappone?', a: 'Un rosso elegante e non troppo tannico: Nebbiolo d’Alba, Chianti Classico o Pinot Nero.' },
    { q: 'Che vino con il capitone e il baccalà?', a: 'Per il fritto una bollicina; per il baccalà in umido un bianco di corpo o un rosato.' },
    { q: 'Che vino regalare a Natale?', a: 'Una bollicina metodo classico o un rosso importante. Su FORWINE puoi scegliere l’occasione «regalo» e impostare il budget.' }
  ],
  correlate: ['vino-dolci', 'vino-pesce', 'vino-grigliata', 'vino-aperitivo']
}
];
