/* STEKO – gemeinsames Skript: Menü, Kopf-Knopf, Aktionsleiste, Platzhalter-Schalter,
   Erreichbarkeit, Weidejahr (Heute-Status), Ohrmarken. Ohne Bibliotheken. */
import { DATEN } from "./daten.js";

const html = document.documentElement;
const params = new URLSearchParams(location.search);
html.classList.add("js");
if (params.has("quick")) html.classList.add("quick");
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches || params.has("quick");

/* ---------- Zeit (Europe/Berlin, simulierbar mit ?zeit=2026-12-24T18:30) ---------- */
function jetztBerlin() {
  const z = params.get("zeit");
  if (z && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(z)) {
    const [d, t] = z.split("T");
    const [J, M, T] = d.split("-").map(Number);
    const [h, m] = t.split(":").map(Number);
    return { jahr: J, monat: M, tag: T, wochentag: new Date(Date.UTC(J, M - 1, T)).getUTCDay(), minuten: h * 60 + m };
  }
  const teile = Object.fromEntries(new Intl.DateTimeFormat("de-DE", {
    timeZone: "Europe/Berlin", year: "numeric", month: "numeric", day: "numeric",
    hour: "numeric", minute: "numeric", hourCycle: "h23", weekday: "short"
  }).formatToParts(new Date()).map(p => [p.type, p.value]));
  const J = +teile.year, M = +teile.month, T = +teile.day;
  return { jahr: J, monat: M, tag: T, wochentag: new Date(Date.UTC(J, M - 1, T)).getUTCDay(), minuten: +teile.hour * 60 + +teile.minute };
}

function ostersonntag(J) {
  const a = J % 19, b = Math.floor(J / 100), c = J % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const monat = Math.floor((h + l - 7 * m + 114) / 31), tag = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(J, monat - 1, tag);
}
function istFeiertagSaarland(J, M, T) {
  const fest = ["1-1", "5-1", "8-15", "10-3", "11-1", "12-25", "12-26"];
  if (fest.includes(`${M}-${T}`)) return true;
  const tagMs = 864e5, os = ostersonntag(J), heute = Date.UTC(J, M - 1, T);
  return [-2, 1, 39, 50, 60].some(o => os + o * tagMs === heute); // Karfreitag, Ostermontag, Himmelfahrt, Pfingstmontag, Fronleichnam
}
const zuMin = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };

/* Liefert {offen:boolean|null, text, beispiel:boolean} */
function erreichbarkeit() {
  const demo = params.has("demo");
  const zeiten = DATEN.zeiten || (demo ? DATEN.beispielzeiten : null);
  if (!zeiten) return { offen: null, text: "Telefonzeiten folgen", beispiel: false };
  const n = jetztBerlin();
  const feiertag = istFeiertagSaarland(n.jahr, n.monat, n.tag);
  const gestern = (n.wochentag + 6) % 7;
  let offen = false;
  if (!feiertag) {
    for (const [v, b] of zeiten[n.wochentag] || []) {
      const von = zuMin(v), bis = zuMin(b);
      if (bis > von ? (n.minuten >= von && n.minuten < bis) : n.minuten >= von) offen = true;
    }
  }
  for (const [v, b] of zeiten[gestern] || []) { // Spanne über Mitternacht vom Vortag
    const von = zuMin(v), bis = zuMin(b);
    if (bis <= von && n.minuten < bis) offen = true;
  }
  const heute = (zeiten[n.wochentag] || []).map(([v, b]) => `${v}–${b}`).join(", ");
  let text = offen ? `Jetzt telefonisch erreichbar (heute ${heute} Uhr)` : feiertag ? "Heute Feiertag – gern per E-Mail" : heute ? `Telefon heute ${heute} Uhr` : "Heute nicht telefonisch – gern per E-Mail";
  if (demo && !DATEN.zeiten) text = "Beispielzeiten: " + text;
  return { offen, text, beispiel: demo && !DATEN.zeiten };
}

function erreichbarkeitAnzeigen() {
  const e = erreichbarkeit();
  document.querySelectorAll("[data-erreichbar]").forEach(el => {
    el.textContent = e.text;
    if (e.offen === null) el.setAttribute("data-platzhalter", "Telefonzeiten nicht belegt");
    else el.removeAttribute("data-platzhalter");
  });
  // Außerhalb der Zeiten wechselt der Anruf-Knopf zur E-Mail
  if (e.offen === false) {
    document.querySelectorAll("[data-anruf-wechsel]").forEach(a => {
      a.href = `mailto:${DATEN.email}?subject=${encodeURIComponent("Frage an STEKO")}`;
      const t = a.querySelector("[data-label]"); if (t) t.textContent = "E-Mail schreiben";
      a.setAttribute("data-cta", a.getAttribute("data-cta").replace("anruf", "email"));
    });
  }
}

/* ---------- Weidejahr / Heute-Status ---------- */
const MONATE = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
const MONATE_LANG = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
function weidejahr() {
  const n = jetztBerlin();
  const aufWeide = n.monat >= DATEN.weide.von && n.monat <= DATEN.weide.bis;
  document.querySelectorAll("[data-heute-status]").forEach(box => {
    const label = box.querySelector(".status__label");
    const titel = box.querySelector("[data-heute-titel]");
    const text = box.querySelector("[data-heute-text]");
    label.dataset.zustand = aufWeide ? "weide" : "stall";
    label.textContent = `Heute, im ${MONATE_LANG[n.monat - 1]}`;
    if (aufWeide) {
      titel.textContent = "Die Herde steht draußen auf der Weide.";
      text.textContent = "Von April bis Oktober sind unsere Glanrinder auf eigenen Weiden und fressen frisches Gras.";
    } else {
      titel.textContent = "Winterzeit: Heu und Grassilage.";
      text.textContent = `Von November bis März bekommen die Tiere Heu und Grassilage. Ab April geht es wieder raus – noch ${monateBisApril(n.monat)}.`;
    }
  });
  document.querySelectorAll("svg.ring").forEach(svg => zeichneRing(svg, n.monat));
}
function monateBisApril(m) { const d = (DATEN.weide.von - m + 12) % 12; return d === 1 ? "ein Monat" : `${d} Monate`; }

function zeichneRing(svg, monat) {
  const ns = "http://www.w3.org/2000/svg", c = 100, r = 72, gap = 2.2;
  svg.textContent = "";
  const titel = document.createElementNS(ns, "title");
  titel.textContent = `Weidejahr: April bis Oktober Weide, November bis März Heu und Grassilage. Aktueller Monat: ${MONATE_LANG[monat - 1]}.`;
  svg.append(titel);
  for (let i = 0; i < 12; i++) {
    const a0 = (i * 30 - 90 + gap) * Math.PI / 180, a1 = ((i + 1) * 30 - 90 - gap) * Math.PI / 180;
    const p = document.createElementNS(ns, "path");
    const x0 = c + r * Math.cos(a0), y0 = c + r * Math.sin(a0), x1 = c + r * Math.cos(a1), y1 = c + r * Math.sin(a1);
    p.setAttribute("d", `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`);
    const weide = i + 1 >= DATEN.weide.von && i + 1 <= DATEN.weide.bis;
    p.setAttribute("class", `seg ${weide ? "seg-weide" : "seg-stall"}${i + 1 === monat ? " heute" : ""}`);
    const len = (r * (30 - 2 * gap) * Math.PI / 180).toFixed(1);
    p.style.setProperty("--len", len); p.style.setProperty("--i", i);
    svg.append(p);
    const am = ((i + 0.5) * 30 - 90) * Math.PI / 180, rt = 100;
    const t = document.createElementNS(ns, "text");
    t.setAttribute("x", (c + rt * Math.cos(am)).toFixed(1)); t.setAttribute("y", (c + rt * Math.sin(am) + 4).toFixed(1));
    t.setAttribute("text-anchor", "middle"); t.textContent = MONATE[i];
    if (i + 1 === monat) t.setAttribute("style", "font-weight:800;text-decoration:underline");
    svg.append(t);
  }
  const m1 = document.createElementNS(ns, "text");
  m1.setAttribute("x", c); m1.setAttribute("y", c - 2); m1.setAttribute("text-anchor", "middle"); m1.setAttribute("class", "mitte");
  m1.textContent = "Apr – Okt"; svg.append(m1);
  const m2 = document.createElementNS(ns, "text");
  m2.setAttribute("x", c); m2.setAttribute("y", c + 14); m2.setAttribute("text-anchor", "middle"); m2.setAttribute("class", "mitte-klein");
  m2.textContent = "auf der Weide"; svg.append(m2);
  if (ruhig || !("IntersectionObserver" in window)) { svg.classList.add("sichtbar"); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { svg.classList.add("sichtbar"); io.disconnect(); } }), { threshold: 0.35 });
  io.observe(svg);
}

/* ---------- Ohrmarken pendeln einmal aus ---------- */
function ohrmarken() {
  const marken = document.querySelectorAll(".marke[data-pendel]");
  if (ruhig || !("IntersectionObserver" in window)) { marken.forEach(m => m.classList.add("ruht")); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const m = e.target; io.unobserve(m);
    m.classList.add("pendelt");
    m.addEventListener("animationend", () => { m.classList.remove("pendelt"); m.classList.add("ruht"); }, { once: true });
  }), { threshold: 0.6 });
  marken.forEach(m => io.observe(m));
}

/* ---------- Menü ---------- */
function menue() {
  const knopf = document.querySelector(".menue-knopf"), m = document.getElementById("menue");
  if (!knopf || !m) return;
  const zu = () => { m.removeAttribute("data-offen"); m.inert = true; knopf.setAttribute("aria-expanded", "false"); knopf.querySelector("[data-label]").textContent = "Menü"; };
  const auf = () => { m.setAttribute("data-offen", ""); m.inert = false; knopf.setAttribute("aria-expanded", "true"); knopf.querySelector("[data-label]").textContent = "Schließen"; m.querySelector("a")?.focus(); };
  zu();
  knopf.addEventListener("click", () => (m.hasAttribute("data-offen") ? zu() : auf()));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && m.hasAttribute("data-offen")) { zu(); knopf.focus(); } });
  m.addEventListener("click", e => { if (e.target.closest("a")) zu(); });
  matchMedia("(min-width: 64em)").addEventListener("change", zu);
}

/* ---------- Kopf-Knopf + Aktionsleiste ---------- */
function sichtbarkeit() {
  const heroKnopf = document.querySelector("[data-hero-primaer]");
  const andere = [...document.querySelectorAll("main [data-primaer]")];
  const sichtbarePrimaer = new Set();
  const kopfKnopf = document.querySelector(".kopf__knopf");
  const leiste = document.querySelector("[data-aktionsleiste]");
  const stopper = document.querySelectorAll("[data-leiste-aus], .fuss");
  let heroSichtbar = !!heroKnopf, stopperSichtbar = new Set(), fokusInFeld = false;
  const aktualisiere = () => {
    const leistePrimaer = leiste && leiste.querySelector("[data-primaer]");
    if (leistePrimaer) leistePrimaer.classList.toggle("ruhig", sichtbarePrimaer.size > 0);
    if (kopfKnopf) kopfKnopf.classList.toggle("ist-primaer", !heroSichtbar && sichtbarePrimaer.size === 0);
    if (!leiste) return;
    const verstecken = heroSichtbar || stopperSichtbar.size > 0 || fokusInFeld;
    leiste.toggleAttribute("data-versteckt", verstecken);
    leiste.inert = verstecken;
  };
  if ("IntersectionObserver" in window) {
    if (heroKnopf) new IntersectionObserver(([e]) => { heroSichtbar = e.isIntersecting; aktualisiere(); }).observe(heroKnopf);
    const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? stopperSichtbar.add(e.target) : stopperSichtbar.delete(e.target)); aktualisiere(); });
    stopper.forEach(s => io.observe(s));
    const iop = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? sichtbarePrimaer.add(e.target) : sichtbarePrimaer.delete(e.target)); aktualisiere(); }, { rootMargin: "-80px 0px 0px 0px" });
    andere.forEach(k => iop.observe(k));
  } else { heroSichtbar = false; }
  document.addEventListener("focusin", e => { fokusInFeld = e.target.matches("input, select, textarea"); aktualisiere(); });
  document.addEventListener("focusout", () => { fokusInFeld = false; setTimeout(aktualisiere, 50); });
  aktualisiere();
}

/* ---------- Platzhalter-Schalter ---------- */
function platzhalter() {
  const k = document.querySelector("[data-platzhalter-schalter]");
  if (!k) return;
  const anzahl = document.querySelectorAll("[data-platzhalter]").length;
  k.querySelector("[data-anzahl]").textContent = anzahl;
  k.addEventListener("click", () => {
    const an = k.getAttribute("aria-pressed") !== "true";
    k.setAttribute("aria-pressed", String(an));
    html.classList.toggle("zeige-platzhalter", an);
  });
}

menue();
sichtbarkeit();
erreichbarkeitAnzeigen();
weidejahr();
ohrmarken();
platzhalter();
