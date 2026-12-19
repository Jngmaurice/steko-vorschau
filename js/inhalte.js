/* Wechselnde Inhalte: Leistungen (für Formular-Vorauswahl und Werkzeug).
   Preise, Pakete und Termine sind noch nicht belegt – siehe OFFENE-PUNKTE.md. */
export const LEISTUNGEN = {
  fleisch: { titel: "Glanrind-Fleisch", betreff: "Anfrage Glanrind-Fleisch" },
  zuchttier: { titel: "Zuchttier oder Kalb", betreff: "Anfrage Zuchttier / Kalb" },
  weide: { titel: "Weide & Boden (Grünlandpflege)", betreff: "Anfrage Grünlandoptimierung" },
  pferdemist: { titel: "Pferdemist-Kompost", betreff: "Anfrage Pferdemist-Kompost" },
  sonstiges: { titel: "Etwas anderes", betreff: "Frage an STEKO" }
};

/* Werkzeug „Was passt zu mir?“ – Empfehlungstexte, ohne Preise */
export const EMPFEHLUNG = {
  fleisch: {
    titel: "Glanrind-Fleisch für Ihren Haushalt", kurz: "Glanrind-Fleisch",
    text: "Sagen Sie uns, für wie viele Personen und bis wann – wir melden uns mit dem, was die Herde hergibt. Paketgrößen und Preise nennen wir Ihnen direkt.",
    leistung: "fleisch"
  },
  zuchttier: {
    titel: "Ein Glanrind für Ihre Herde", kurz: "Zuchttier",
    text: "Erzählen Sie uns kurz von Ihrem Betrieb und was Sie suchen (Kuh, Färse, Kalb, Bulle). Ob gerade ein passendes Tier da ist, klären wir persönlich.",
    leistung: "zuchttier"
  },
  weide: {
    titel: "Ihre Weide wieder in Schuss", kurz: "Grünlandpflege",
    text: "Für Grünlandpflege brauchen wir Fläche, Lage und Nutzung (z. B. Pferdeweide). Wir melden uns und besprechen, welche Arbeitsschritte sinnvoll sind.",
    leistung: "weide"
  },
  pferdemist: {
    titel: "Kompostierter Pferdemist für Ihre Flächen", kurz: "Pferdemist-Kompost",
    text: "Nennen Sie uns ungefähr die Fläche und den Zeitraum – wir klären Menge und Abholung oder Ausbringung mit Ihnen.",
    leistung: "pferdemist"
  }
};
