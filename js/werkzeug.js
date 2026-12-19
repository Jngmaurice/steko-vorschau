/* Werkzeug „Was passt zu mir?“ – drei Fragen → Empfehlung → vorausgefüllte Anfrage.
   In der URL stehen nur die Auswahlen (keine persönlichen Daten). */
import { EMPFEHLUNG } from "./inhalte.js";

const box = document.querySelector("[data-werkzeug]");
if (box) {
  const ausgabe = box.querySelector(".empfehlung");
  const aktualisiere = () => {
    const was = box.querySelector("[name=was]:checked")?.value;
    if (!was) { ausgabe.hidden = true; return; }
    const menge = box.querySelector("[name=menge]:checked")?.value || "";
    const wann = box.querySelector("[name=wann]:checked")?.value || "";
    const e = EMPFEHLUNG[was];
    const teile = [`Interesse: ${e.kurz}`];
    if (menge) teile.push(`Umfang: ${menge}`);
    if (wann) teile.push(`Zeitraum: ${wann}`);
    const wunsch = teile.join(" · ");
    ausgabe.querySelector("[data-titel]").textContent = e.titel;
    ausgabe.querySelector("[data-text]").textContent = e.text;
    const link = ausgabe.querySelector("a[data-cta]");
    link.href = `kontakt.html?leistung=${e.leistung}&wunsch=${encodeURIComponent(wunsch)}#anfrage`;
    ausgabe.hidden = false;
  };
  box.addEventListener("change", aktualisiere);
  // Mengen-Optionen passend zur Auswahl beschriften
  box.addEventListener("change", e => {
    if (e.target.name !== "was") return;
    const texte = {
      fleisch: ["1–2 Personen", "3–4 Personen", "größere Familie"],
      zuchttier: ["ein Tier", "mehrere Tiere", "erst mal informieren"],
      weide: ["unter 1 ha", "1–5 ha", "mehr als 5 ha"],
      pferdemist: ["unter 1 ha", "1–5 ha", "mehr als 5 ha"]
    }[e.target.value];
    box.querySelectorAll("[name=menge]").forEach((r, n) => { r.value = texte[n]; r.nextElementSibling.textContent = texte[n]; r.checked = false; });
  });
}
