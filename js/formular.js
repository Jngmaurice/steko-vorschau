/* Anfrage-Formular: Vorauswahl (?leistung=), Prüfung beim Verlassen, Zustände, Testmodus.
   Ohne JavaScript: normaler POST an /api/anfrage → 303 auf danke.html (nur auf dem Server, lokal nicht prüfbar). */
import { DATEN } from "./daten.js";
import { LEISTUNGEN } from "./inhalte.js";

const form = document.querySelector("form[data-anfrage]");
if (form) {
  const params = new URLSearchParams(location.search);
  const host = location.hostname;
  const TESTMODUS = host === "localhost" || host === "127.0.0.1" || host === "[::1]" || /-vorschau\./.test(host) || host.endsWith(".localhost") || host.endsWith(".github.io");
  const gestartet = Date.now();
  form.querySelector("[name=_start]").value = String(gestartet);

  /* Vorauswahl der Leistung und Hinweis aus dem Werkzeug */
  const auswahl = form.querySelector("[name=leistung]");
  const l = params.get("leistung");
  if (l && LEISTUNGEN[l]) auswahl.value = l;
  const hinweis = params.get("wunsch");
  const nachricht = form.querySelector("[name=nachricht]");
  if (hinweis && !nachricht.value) nachricht.value = hinweis.slice(0, 300);

  const felder = {
    name: { el: form.querySelector("[name=name]"), pruefe: v => v.trim().length >= 2 || "Bitte geben Sie Ihren Namen an." },
    erreichbar: {
      el: form.querySelector("[name=erreichbar]"),
      pruefe: v => {
        const s = v.trim();
        if (!s) return "Bitte geben Sie eine Telefonnummer oder E-Mail-Adresse an, damit wir antworten können.";
        if (s.includes("@")) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) || "Die E-Mail-Adresse sieht unvollständig aus – bitte prüfen.";
        return s.replace(/[^\d]/g, "").length >= 6 || "Die Telefonnummer ist zu kurz – bitte prüfen.";
      }
    },
    nachricht: { el: nachricht, pruefe: v => v.length <= 2000 || "Bitte fassen Sie sich etwas kürzer (höchstens 2000 Zeichen)." }
  };

  const zeigeFehler = (f, meldung) => {
    const ausgabe = document.getElementById(f.el.getAttribute("aria-describedby").split(" ").find(id => id.startsWith("fehler-")));
    if (meldung === true) { f.el.removeAttribute("aria-invalid"); ausgabe.textContent = ""; return true; }
    f.el.setAttribute("aria-invalid", "true"); ausgabe.textContent = meldung; return false;
  };
  Object.values(felder).forEach(f => {
    f.el.addEventListener("blur", () => { if (f.el.value || f.el.hasAttribute("aria-invalid")) zeigeFehler(f, f.pruefe(f.el.value)); });
    f.el.addEventListener("input", () => { if (f.el.hasAttribute("aria-invalid")) zeigeFehler(f, f.pruefe(f.el.value)); });
  });

  const knopf = form.querySelector("button[type=submit]");
  const knopfText = knopf.querySelector("[data-label]");
  const meldung = form.querySelector(".formular-meldung");

  form.addEventListener("submit", async e => {
    e.preventDefault();
    let erstes = null;
    for (const f of Object.values(felder)) if (!zeigeFehler(f, f.pruefe(f.el.value)) && !erstes) erstes = f.el;
    if (erstes) { erstes.focus(); return; }

    knopf.disabled = true; const alt = knopfText.textContent; knopfText.textContent = "Wird gesendet …";
    meldung.hidden = true;
    try {
      if (TESTMODUS) {
        await new Promise(r => setTimeout(r, 600));
        zeigeDanke(true);
        return;
      }
      const daten = new FormData(form);
      const antwort = await fetch(form.action, { method: "POST", body: daten, headers: { "Accept": "application/json" } });
      if (!antwort.ok) throw new Error(String(antwort.status));
      zeigeDanke(false);
    } catch (err) {
      knopf.disabled = false; knopfText.textContent = alt;
      meldung.dataset.art = "fehler"; meldung.hidden = false;
      const betreff = encodeURIComponent((LEISTUNGEN[auswahl.value] || LEISTUNGEN.sonstiges).betreff);
      const text = encodeURIComponent(`${nachricht.value}\n\n${felder.name.el.value}\n${felder.erreichbar.el.value}`);
      meldung.innerHTML = `<strong>Das hat leider nicht geklappt.</strong> Ihre Angaben sind noch da. Versuchen Sie es bitte noch einmal – oder schicken Sie die Anfrage <a href="mailto:${DATEN.email}?subject=${betreff}&body=${text}" data-cta="formular-fehler-email">per E-Mail</a>.`;
      meldung.focus();
    }
  });

  function zeigeDanke(test) {
    const ziel = form.closest("[data-formular-box]");
    ziel.innerHTML = `
      <div class="danke" tabindex="-1">
        <h2>Danke – Ihre Anfrage ist angekommen.</h2>
        ${test ? '<p class="hinweiskasten"><strong>Entwurf – Versand ist noch nicht aktiv.</strong> In dieser Vorschau wird nichts verschickt.</p>' : ""}
        <p>Wie geht es weiter? ${DATEN.ansprechpartner} schauen sich Ihre Anfrage an und melden sich bei Ihnen per Telefon oder E-Mail. <span data-platzhalter="Antwortzeit nicht bestätigt" class="platzhalter-text">(Antwortzeit folgt)</span></p>
        <p>Eilig? Rufen Sie gern an: <a href="${DATEN.telefon.link}" data-cta="danke-anruf">${DATEN.telefon.anzeige}</a></p>
      </div>`;
    ziel.querySelector(".danke").focus();
  }
}
