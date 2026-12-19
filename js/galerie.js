/* Galerie-Großansicht als <dialog>: Esc, Pfeiltasten, Wischen, Fokus bleibt im Dialog. */
const knoepfe = [...document.querySelectorAll("[data-gross]")];
const dlg = document.getElementById("grossansicht");
if (knoepfe.length && dlg && typeof dlg.showModal === "function") {
  const img = dlg.querySelector("img"), cap = dlg.querySelector("figcaption"), zaehler = dlg.querySelector("[data-zaehler]");
  let i = 0, ausloeser = null;
  const zeige = n => {
    i = (n + knoepfe.length) % knoepfe.length;
    const k = knoepfe[i];
    img.src = k.dataset.gross; img.alt = k.querySelector("img").alt;
    img.width = +k.dataset.b; img.height = +k.dataset.h;
    cap.textContent = k.dataset.text || "";
    zaehler.textContent = `Bild ${i + 1} von ${knoepfe.length}`;
  };
  knoepfe.forEach((k, n) => k.addEventListener("click", () => { ausloeser = k; zeige(n); dlg.showModal(); dlg.querySelector("[data-schliessen]").focus(); }));
  dlg.querySelector("[data-zurueck]").addEventListener("click", () => zeige(i - 1));
  dlg.querySelector("[data-weiter]").addEventListener("click", () => zeige(i + 1));
  dlg.querySelector("[data-schliessen]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("close", () => ausloeser?.focus());
  dlg.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") { e.preventDefault(); zeige(i - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); zeige(i + 1); }
  });
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  let startX = null;
  dlg.addEventListener("touchstart", e => { startX = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener("touchend", e => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX; startX = null;
    if (Math.abs(dx) > 50) zeige(i + (dx < 0 ? 1 : -1));
  });
}
