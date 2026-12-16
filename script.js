/* Horneando Ando · demo CPP
   Datos fáciles de cambiar: */
const WHATSAPP = "51987925922";                       // sin + ni espacios
const DIRECCION = "Horneando Ando, Av. San Martín 110A, Barranco, Lima";
const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(DIRECCION);

const waLink = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- íconos ---------- */
if (window.lucide) lucide.createIcons({ attrs: { "aria-hidden": "true" } });

/* ---------- enlaces reales ---------- */
$$(".js-wa").forEach((a) => { a.href = waLink(a.dataset.msg || "Hola, Horneando Ando."); a.target = "_blank"; a.rel = "noopener"; });
$$(".js-maps").forEach((a) => { a.href = MAPS_URL; a.target = "_blank"; a.rel = "noopener"; });
$$(".js-tel").forEach((a) => { a.href = "tel:+" + WHATSAPP; });

/* ---------- menú móvil ---------- */
const toggle = $("#navToggle");
const menu = $("#navMenu");
function setMenu(open) {
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  if (open) {
    menu.hidden = false; menu.classList.add("is-closed");
    requestAnimationFrame(() => menu.classList.remove("is-closed"));
  } else {
    menu.classList.add("is-closed");
    setTimeout(() => { if (toggle.getAttribute("aria-expanded") === "false") menu.hidden = true; }, reduce ? 0 : 200);
  }
}
toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); } });

/* ---------- filtros del catálogo ---------- */
const filters = $$(".filter");
const glow = $("#filterGlow");
const cardsEl = $("#cards");
const cards = $$(".card", cardsEl);
const status = $("#cardsStatus");

function moveGlow(btn) {
  if (!glow) return;
  glow.style.width = btn.offsetWidth + "px";
  glow.style.transform = `translateX(${btn.offsetLeft}px)`;
}
function applyFilter(btn) {
  const cat = btn.dataset.filter;
  filters.forEach((b) => { const on = b === btn; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
  moveGlow(btn);
  const show = cards.filter((c) => cat === "todos" || c.dataset.cat === cat);
  cards.forEach((c) => { c.hidden = !show.includes(c); });
  cardsEl.classList.toggle("is-filtered", cat !== "todos");
  const n = show.length;
  status.textContent = `Mostrando ${n} ${n === 1 ? "plato" : "platos"}. Fotos de comensales publicadas en Google Maps.`;
  if (!reduce && window.gsap) gsap.fromTo(show, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out", stagger: 0.04, clearProps: "opacity,transform" });
}
filters.forEach((b) => b.addEventListener("click", () => applyFilter(b)));
function initGlow() { const a = $(".filter.is-active"); if (a) { glow.style.transition = "none"; moveGlow(a); glow.offsetWidth; glow.style.transition = ""; } }
document.fonts ? document.fonts.ready.then(initGlow) : initGlow();
window.addEventListener("resize", initGlow);

/* ---------- reserva rápida ---------- */
const chipsEl = $("#dayChips");
const peopleEl = $("#people");
const minus = $("#minus"), plus = $("#plus");
const preview = $("#quickPreview");
let people = 2;
let picked = null; // Date

const fmt = (d) => d.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" });
const today = new Date(); today.setHours(12, 0, 0, 0);
const addDays = (n) => { const d = new Date(today); d.setDate(d.getDate() + n); return d; };
function nextWeekday(target) { // 5 viernes, 6 sábado
  const d = new Date(today); const diff = (target - d.getDay() + 7) % 7 || 7; d.setDate(d.getDate() + diff); return d;
}
const options = [
  { label: "Hoy", date: addDays(0) },
  { label: "Mañana", date: addDays(1) },
  { label: "Este viernes", date: nextWeekday(5) },
  { label: "Este sábado", date: nextWeekday(6) }
].filter((o, i, arr) => arr.findIndex((x) => x.date.toDateString() === o.date.toDateString()) === i);

options.forEach((o) => {
  const b = document.createElement("button");
  b.type = "button"; b.className = "chip"; b.textContent = o.label;
  b.setAttribute("aria-pressed", "false");
  b.addEventListener("click", () => { selectChip(b); picked = o.date; dateInput.value = ""; updatePreview(); });
  chipsEl.appendChild(b);
});
const dateWrap = document.createElement("label");
dateWrap.className = "chip chip--date";
dateWrap.innerHTML = '<span>Otro día</span><input type="date" aria-label="Elegir otro día">';
chipsEl.appendChild(dateWrap);
const dateInput = $("input", dateWrap);
const iso = (d) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
dateInput.min = iso(today);
dateInput.addEventListener("change", () => {
  if (!dateInput.value) return;
  selectChip(null); dateWrap.classList.add("is-on");
  picked = new Date(dateInput.value + "T12:00:00"); updatePreview();
});
function selectChip(btn) {
  $$(".chip", chipsEl).forEach((c) => { if (c.tagName === "BUTTON") c.setAttribute("aria-pressed", String(c === btn)); });
  dateWrap.classList.remove("is-on");
}
function setPeople(n) {
  people = Math.max(1, Math.min(12, n));
  peopleEl.textContent = people;
  minus.disabled = people <= 1; plus.disabled = people >= 12;
  updatePreview();
}
minus.addEventListener("click", () => setPeople(people - 1));
plus.addEventListener("click", () => setPeople(people + 1));
function message() {
  const quien = people === 1 ? "1 persona" : `${people} personas`;
  return picked
    ? `Hola, Horneando Ando. Quisiera reservar para ${quien} el ${fmt(picked)}. ¿Tienen mesa?`
    : `Hola, Horneando Ando. Quisiera reservar para ${quien}. ¿Qué días tienen mesa?`;
}
function updatePreview() { preview.textContent = `Se enviará: “${message()}”`; }
$("#quick").addEventListener("submit", (e) => { e.preventDefault(); window.open(waLink(message()), "_blank", "noopener"); });
setPeople(2);

/* ---------- movimiento ---------- */
if (!reduce && window.gsap) {
  if (window.Lenis && window.matchMedia("(pointer: fine)").matches) {
    const lenis = new Lenis({ lerp: 0.14 });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (a.classList.contains("js-wa") || id.length < 2 || !$(id)) return;
      e.preventDefault(); lenis.scrollTo(id, { offset: id === "#inicio" ? 0 : -96 });
    }));
  }

  /* entrada del hero: todo visible si esto no corre (solo gsap.from al cargar) */
  gsap.timeline({ defaults: { ease: "power3.out" } })
    .addLabel("texto", 0)
    .from(".hero__copy > *", { y: 22, opacity: 0, duration: 0.7, stagger: 0.07, clearProps: "all" }, "texto")
    .addLabel("arte", 0.15)
    .from(".plate--hero", { scale: 0.92, rotation: -12, opacity: 0, duration: 0.9, clearProps: "all" }, "arte")
    .from(".polaroid", { y: 30, rotation: -14, opacity: 0, duration: 0.8, clearProps: "transform,opacity" }, "arte+=0.1")
    .from(".sticker", { scale: 0.85, opacity: 0, duration: 0.45, stagger: 0.1, ease: "back.out(1.6)", clearProps: "scale,opacity" }, "arte+=0.45")
    .from(".hand--bell, .doodle", { opacity: 0, duration: 0.4, stagger: 0.08, clearProps: "opacity" }, "arte+=0.7");
}
