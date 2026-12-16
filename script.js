/* Horneando Ando · demo CPP
   Datos fáciles de cambiar: */
const WHATSAPP = "51987925922";                       // sin + ni espacios
const DIRECCION = "Horneando Ando, Av. San Martín 110A, Barranco, Lima";
const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(DIRECCION);

/* Dónde está el portón dentro de fachada-1600.webp (1600x1170), en fracciones de la foto */
const PORTON = { x0: 0.347, y0: 0.53, x1: 0.703, y1: 0.985 };

const waLink = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- enlaces reales ---------- */
document.querySelectorAll(".js-wa").forEach((a) => {
  a.href = waLink(a.dataset.msg || "Hola, Horneando Ando.");
  a.target = "_blank"; a.rel = "noopener";
});
document.querySelectorAll(".js-maps, .js-reviews").forEach((a) => {
  a.href = MAPS_URL; a.target = "_blank"; a.rel = "noopener";
});
document.querySelectorAll(".js-tel").forEach((a) => { a.href = "tel:+" + WHATSAPP; });

/* ---------- carrusel de platos ---------- */
const track = document.getElementById("platosTrack");
const prev = document.getElementById("prevPlato");
const next = document.getElementById("nextPlato");
function stepSize() {
  const first = track.querySelector(".plato");
  return first ? first.getBoundingClientRect().width + 14 : track.clientWidth * 0.8;
}
function syncArrows() {
  const max = track.scrollWidth - track.clientWidth - 2;
  prev.disabled = track.scrollLeft <= 2;
  next.disabled = track.scrollLeft >= max;
}
prev.addEventListener("click", () => track.scrollBy({ left: -stepSize(), behavior: reduce ? "auto" : "smooth" }));
next.addEventListener("click", () => track.scrollBy({ left: stepSize(), behavior: reduce ? "auto" : "smooth" }));
track.addEventListener("scroll", syncArrows, { passive: true });
track.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") { e.preventDefault(); next.click(); }
  if (e.key === "ArrowLeft") { e.preventDefault(); prev.click(); }
});
syncArrows();

/* ---------- formulario de reserva ---------- */
const form = document.getElementById("form");
const dia = document.getElementById("f-dia");
const nombre = document.getElementById("f-nombre");
const personas = document.getElementById("f-personas");
const hoy = new Date(); hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset());
dia.min = hoy.toISOString().slice(0, 10);

function setError(input, errId, text) {
  const err = document.getElementById(errId);
  err.textContent = text;
  if (text) { input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", errId); }
  else { input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby"); }
}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const sinDia = !dia.value, sinNombre = !nombre.value.trim();
  setError(dia, "err-dia", sinDia ? "Elige el día que quieres venir." : "");
  setError(nombre, "err-nombre", sinNombre ? "Escribe tu nombre para la reserva." : "");
  if (sinDia) return dia.focus();
  if (sinNombre) return nombre.focus();
  const fecha = new Date(dia.value + "T12:00:00").toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" });
  const n = personas.value === "1" ? "1 persona" : `${personas.value} personas`;
  const msg = `Hola, Horneando Ando. Quisiera reservar para ${n} el ${fecha}. Mi nombre es ${nombre.value.trim()}. ¿Tienen mesa?`;
  window.open(waLink(msg), "_blank", "noopener");
});
[dia, nombre].forEach((el) => el.addEventListener("input", () => {
  if (el.getAttribute("aria-invalid")) setError(el, el === dia ? "err-dia" : "err-nombre", "");
}));

/* ---------- movimiento ---------- */
const nav = document.getElementById("nav");
const hero = document.getElementById("inicio");

function navOnScroll() { nav.classList.toggle("is-solid", window.scrollY > hero.offsetHeight * 0.9); }

if (reduce || !window.gsap || !window.ScrollTrigger) {
  window.addEventListener("scroll", navOnScroll, { passive: true });
  navOnScroll();
} else {
  gsap.registerPlugin(ScrollTrigger);

  /* scroll suave solo con mouse: en táctil se deja el scroll nativo */
  if (window.Lenis && window.matchMedia("(pointer: fine)").matches) {
    const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length > 1 && document.querySelector(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: id === "#inicio" ? 0 : -8 }); }
    }));
  }

  ScrollTrigger.create({ start: 0, end: "max", onUpdate: navOnScroll });

  const media = document.getElementById("heroMedia");
  const facade = document.getElementById("facade");
  const win = document.getElementById("win");
  const winInner = document.getElementById("winInner");

  /* rectángulo del portón en pantalla, según cómo recorta object-fit: cover */
  function portonRect() {
    const W = media.clientWidth, H = media.clientHeight;
    const iw = 1600, ih = 1170;
    const s = Math.max(W / iw, H / ih);
    const dw = iw * s, dh = ih * s;
    const pos = getComputedStyle(facade).objectPosition.split(" ").map(parseFloat);
    const ox = (W - dw) * (pos[0] / 100), oy = (H - dh) * (pos[1] / 100);
    return {
      x: ox + PORTON.x0 * dw, y: oy + PORTON.y0 * dh,
      w: (PORTON.x1 - PORTON.x0) * dw, h: (PORTON.y1 - PORTON.y0) * dh, W, H
    };
  }

  let r = null;
  const R = () => (r || (r = portonRect()));
  const sx = () => R().w / R().W, sy = () => R().h / R().H, k = () => Math.max(sx(), sy());
  const cx = () => R().x + R().w / 2, cy = () => R().y + R().h / 2;
  const zoom = () => Math.min(R().W / R().w, R().H / R().h) * 1.05;
  ScrollTrigger.addEventListener("refreshInit", () => { r = null; });

  function buildHero() {
    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: hero, start: "top top", end: "+=110%", pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true }
    })
      .addLabel("entrar", 0)
      .to("#heroCopy", { autoAlpha: 0, y: -24, duration: 0.25 }, "entrar")
      .fromTo(facade, { scale: 1, x: 0, y: 0 },
        { scale: zoom, x: () => R().W / 2 - cx(), y: () => R().H / 2 - cy(), transformOrigin: () => `${cx()}px ${cy()}px`, duration: 1, ease: "power1.in" }, "entrar")
      .to("#heroDim", { opacity: 0.55, duration: 0.6 }, "entrar+=0.2")
      /* el hueco del portón crece hasta llenar la pantalla; la foto de adentro contra-escala para no deformarse */
      .fromTo(win, { x: () => R().x, y: () => R().y, scaleX: sx, scaleY: sy },
        { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 1, ease: "power2.inOut" }, "entrar")
      .fromTo(win, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, "entrar")
      .fromTo(winInner, { scaleX: () => k() / sx(), scaleY: () => k() / sy() },
        { scaleX: 1, scaleY: 1, duration: 1, ease: "power2.inOut" }, "entrar")
      .addLabel("dentro", 0.7)
      .to("#heroInside", { autoAlpha: 1, duration: 0.3 }, "dentro")
      .fromTo("#heroInside > *", { y: 24 }, { y: 0, stagger: 0.08, duration: 0.3 }, "dentro");
  }

  /* entrada al cargar: solo opacidad y un desplazamiento corto, sin tapar el título */
  gsap.timeline({ defaults: { ease: "power3.out", duration: 0.9 } })
    .from(facade, { scale: 1.06, duration: 1.6, ease: "power2.out", clearProps: "scale" }, 0)
    .from(".hero__title, .hero__lead, .hero__actions", { autoAlpha: 0, y: 18, stagger: 0.08, clearProps: "opacity,visibility,transform" }, 0.15)
    .add(buildHero);

  /* frase de la casa: cada línea sube desde su propia máscara */
  gsap.from(".casa__statement .line > span", {
    yPercent: 105, duration: 1, ease: "power3.out", stagger: 0.1,
    scrollTrigger: { trigger: ".casa__statement", start: "top 80%", once: true }
  });
  gsap.utils.toArray(".casa__chef, .casa__text, .pasos__media, .pasos__list li, .quote, .voces__score, .reserva__info, .form").forEach((el) => {
    gsap.from(el, {
      autoAlpha: 0, y: 28, duration: 0.8, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true }
    });
  });

  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 200); });
}
