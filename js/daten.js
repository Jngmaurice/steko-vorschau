/* Betriebsdaten – zentrale Stelle für Anzeige und JSON-LD.
   Quellen und Unsicherheiten: _unterlagen/FAKTEN.md (intern), offene Fragen: OFFENE-PUNKTE.md.
   Werte mit "platzhalter" sind noch nicht vom Kunden bestätigt. */
export const DATEN = {
  name: "STEKO Glanrindzucht",
  kurz: "STEKO",
  ansprechpartner: "Stephan und Koch",
  // Telefon laut Impressum gasthaus-stephan.de – Bestätigung offen (Logo nennt 06852 92257)
  telefon: { anzeige: "0162 9846750", link: "tel:+491629846750" },
  email: "info@gasthaus-stephan.de",
  adresse: {
    strasse: "Güdesweilerstraße 27",
    plz: "66649",
    ort: "Oberthal",
    region: "Saarland",
    land: "DE",
    // Adresse des Partyservice Gasthaus Stephan – ob Hof/Abholung dort ist, ist offen
    unbestaetigt: true
  },
  routeLink: "https://www.google.com/maps/dir/?api=1&destination=G%C3%BCdesweilerstra%C3%9Fe%2027%2C%2066649%20Oberthal",
  // Telefonzeiten: nicht belegt -> null. Beispielzeiten nur mit ?demo=1 (vor Livegang entfernen, siehe README).
  zeiten: null,
  beispielzeiten: {
    // 0 = Sonntag … 6 = Samstag; [von, bis] als "HH:MM"; über Mitternacht erlaubt (z. B. ["20:00","02:00"])
    1: [["08:00", "18:00"]], 2: [["08:00", "18:00"]], 3: [["08:00", "18:00"]],
    4: [["08:00", "18:00"]], 5: [["08:00", "18:00"]], 6: [["09:00", "12:00"]]
  },
  bundesland: "SL", // Feiertage Saarland
  antwortzeit: null, // nicht bestätigt – keine Zusage
  weide: { von: 4, bis: 10 }, // April–Oktober auf eigenen Weiden (alte Website)
  herde: { mutterkuehe: 14, tiere: 25, ziel: "30–40 Mutterkühe" },
  kanaele: [] // keine eigenen Social-Media-Kanäle gefunden
};
