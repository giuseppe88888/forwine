/**
 * FORWINE · CONTATORE DEI CLICK VERSO I SITI DELLE CANTINE PARTNER
 * -----------------------------------------------------------------------------
 * Riceve dal sito un conteggio anonimo per ogni click su «Scopri sul sito della
 * cantina» e lo scrive in un foglio Google. Dal foglio si ricava il report per
 * la cantina (scheda «Riepilogo») e lo si scarica in PDF o CSV.
 *
 * Dati ricevuti: cantina, vino, pulsante, pagina, telefono/computer, ora.
 * Nessun nome, email, cookie o identificativo: l'indirizzo IP non arriva allo
 * script e non viene salvato.
 *
 * INSTALLAZIONE (una volta sola, circa 5 minuti)
 * 1. Su drive.google.com crea un nuovo Foglio Google, ad es. «FORWINE · click partner».
 * 2. Nel foglio: Estensioni → Apps Script. Cancella il testo presente e incolla
 *    tutto questo file. Salva (icona del dischetto).
 * 3. In alto scegli la funzione «preparaFoglio» e premi «Esegui». Google chiede
 *    l'autorizzazione: accetta (è il tuo script sul tuo foglio).
 *    Nel foglio compaiono le schede «Click» e «Riepilogo».
 * 4. Premi «Esegui il deployment» → «Nuovo deployment» → tipo «App web».
 *    Esegui come: «Me». Chi ha accesso: «Chiunque». Premi «Esegui il deployment».
 * 5. Copia l'«URL dell'app web» (finisce con /exec) e incollalo in
 *    partner-link.js, alla voce  contatore: '' , poi pubblica il sito.
 *
 * Per aggiungere una cantina basta aggiungerla anche a PARTNER_AMMESSI qui sotto
 * e rifare «Gestisci deployment» → modifica → «Nuova versione».
 */

var PARTNER_AMMESSI = ['sesi'];
var FOGLIO_CLICK = 'Click';
var FOGLIO_RIEPILOGO = 'Riepilogo';

function doPost(e) {
  var dati;
  try { dati = JSON.parse(e.postData.contents); } catch (err) { return risposta('ko'); }

  // Si scrive solo ciò che ha senso: niente testo libero, lunghezze limitate.
  var pulito = function (t, max) { return String(t || '').replace(/[^a-z0-9\-\/_.]/gi, '').slice(0, max); };
  var partner = pulito(dati.partner, 30).toLowerCase();
  if (PARTNER_AMMESSI.indexOf(partner) < 0) return risposta('ko');

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(5000);
    var sh = SpreadsheetApp.getActive().getSheetByName(FOGLIO_CLICK) || preparaFoglio().click;
    var ora = new Date();   // ora del server: non ci si fida dell'orologio del dispositivo
    sh.appendRow([
      ora,
      Utilities.formatDate(ora, 'Europe/Rome', 'yyyy-MM-dd'),
      Utilities.formatDate(ora, 'Europe/Rome', 'yyyy-MM'),
      partner,
      pulito(dati.vino, 60) || 'cantina',
      pulito(dati.posizione, 30),
      pulito(dati.pagina, 60),
      pulito(dati.dispositivo, 10)
    ]);
  } finally {
    try { lock.releaseLock(); } catch (err) {}
  }
  return risposta('ok');
}

// Aprendo l'indirizzo dell'app nel browser si vede che è attiva (nessun dato mostrato).
function doGet() { return risposta('FORWINE contatore attivo'); }

function risposta(t) { return ContentService.createTextOutput(t).setMimeType(ContentService.MimeType.TEXT); }

function preparaFoglio() {
  var ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone('Europe/Rome');

  var click = ss.getSheetByName(FOGLIO_CLICK) || ss.insertSheet(FOGLIO_CLICK);
  if (click.getLastRow() === 0) {
    click.appendRow(['Data e ora', 'Giorno', 'Mese', 'Cantina', 'Vino', 'Pulsante', 'Pagina', 'Dispositivo']);
    click.setFrozenRows(1);
    click.getRange('A1:H1').setFontWeight('bold');
  }

  var r = ss.getSheetByName(FOGLIO_RIEPILOGO) || ss.insertSheet(FOGLIO_RIEPILOGO);
  r.clear();
  var F = "'" + FOGLIO_CLICK + "'!";
  r.getRange('A1').setValue('FORWINE · visite generate verso le cantine partner').setFontWeight('bold').setFontSize(14);
  r.getRange('A2').setValue('Sono click verso il sito della cantina, non acquisti. Il report si scarica da File → Scarica → PDF o CSV.');
  r.getRange('A3').setValue('Cantina (lascia vuoto per tutte):'); r.getRange('B3').setValue('sesi');
  r.getRange('A4').setValue('Dal giorno (es. 01/12/2026; vuoto = dall\'inizio):');
  r.getRange('A5').setValue('Al giorno compreso (vuoto = oggi):');

  // Filtro comune: cantina e periodo scelti nelle celle B3, B4, B5
  var cond = 'IF($B$3="",TRUE,' + F + 'D2:D=$B$3)*IF($B$4="",TRUE,' + F + 'A2:A>=$B$4)*IF($B$5="",TRUE,' + F + 'A2:A<$B$5+1)*(' + F + 'A2:A<>"")';

  r.getRange('A7').setValue('Click totali').setFontWeight('bold');
  r.getRange('B7').setFormula('=SUMPRODUCT(' + cond + ')');
  r.getRange('A8').setValue('Vini diversi cliccati').setFontWeight('bold');
  r.getRange('B8').setFormula('=IFERROR(COUNTUNIQUE(FILTER(' + F + 'E2:E,' + cond + ')),0)');
  r.getRange('A9').setValue('Click da telefono').setFontWeight('bold');
  r.getRange('B9').setFormula('=SUMPRODUCT(' + cond + '*(' + F + 'H2:H="telefono"))');

  r.getRange('A11').setValue('Click per vino (dal più cliccato)').setFontWeight('bold');
  r.getRange('A12').setFormula('=IFERROR(QUERY(FILTER({' + F + 'E2:E,' + F + 'A2:A},' + cond + '),"select Col1, count(Col2) group by Col1 order by count(Col2) desc label Col1 \'Vino\', count(Col2) \'Click\'",0),"Ancora nessun click")');

  r.getRange('D11').setValue('Click per pulsante').setFontWeight('bold');
  r.getRange('D12').setFormula('=IFERROR(QUERY(FILTER({' + F + 'F2:F,' + F + 'A2:A},' + cond + '),"select Col1, count(Col2) group by Col1 order by count(Col2) desc label Col1 \'Pulsante\', count(Col2) \'Click\'",0),"")');

  r.getRange('G11').setValue('Andamento per mese').setFontWeight('bold');
  r.getRange('G12').setFormula('=IFERROR(QUERY(FILTER({' + F + 'C2:C,' + F + 'A2:A},' + cond + '),"select Col1, count(Col2) group by Col1 order by Col1 label Col1 \'Mese\', count(Col2) \'Click\'",0),"")');

  r.getRange('J11').setValue('Andamento per giorno').setFontWeight('bold');
  r.getRange('J12').setFormula('=IFERROR(QUERY(FILTER({' + F + 'B2:B,' + F + 'A2:A},' + cond + '),"select Col1, count(Col2) group by Col1 order by Col1 label Col1 \'Giorno\', count(Col2) \'Click\'",0),"")');

  r.setColumnWidth(1, 300);
  return { click: click, riepilogo: r };
}
