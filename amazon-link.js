/*
  FORWINE · Link Amazon alla bottiglia esatta

  Per ogni vino che ha una scheda precisa su Amazon, aggiungi una riga:
    "Nome del vino come in database.js": "ASIN",
  L'ASIN è il codice di 10 caratteri nell'indirizzo della scheda Amazon,
  per esempio https://www.amazon.it/dp/B0ABC12345 → "B0ABC12345".
  Puoi anche incollare l'indirizzo completo della scheda: il tag affiliato
  forwine-21 viene aggiunto in automatico.

  I vini che non sono in questo elenco continuano ad aprire una ricerca su
  Amazon, ma il pulsante dice chiaramente «Cerca su Amazon» invece di «Acquista».
  Lascia l'elenco vuoto finché non hai verificato produttore, annata e formato.
*/
window.FW_AMAZON = {
  // "Barolo Bussia DOCG": "B0XXXXXXXX",
};
