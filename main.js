(() => {
  const WA = "51987925922";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bell = document.getElementById("bell");
  const doorway = document.getElementById("doorway");
  const inner = doorway.querySelector("a");
  const label = bell.querySelector(".bell__label");
  const hint = bell.querySelector(".bell__hint");
  let opened = false;
  let doorTl = null;

  /* ---------- door timeline ---------- */
  function buildDoor() {
    if (!window.gsap) return null;
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.inOut" } });
    tl.addLabel("ring")
      .to(".bell__ring", { opacity: 0.9, scale: 1, duration: 0.01 }, "ring")
      .fromTo(".bell__ring", { scale: 1 }, { scale: 1.9, opacity: 0, duration: 0.7, ease: "power2.out" }, "ring")
      .to(".bell__plate", { keyframes: { rotation: [0, -3, 3, -2, 0] }, duration: 0.35, ease: "none" }, "ring")
      .addLabel("open", "ring+=0.25")
      .to(".leaf--l", { rotationY: -76, duration: 1.15 }, "open")
      .to(".leaf--r", { rotationY: 76, duration: 1.15 }, "open+=0.06")
      .fromTo(".doorway img", { scale: 1.12 }, { scale: 1, duration: 1.4, ease: "power2.out" }, "open")
      .fromTo(".doorway__light", { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power1.out" }, "open+=0.15")
      .fromTo(".doorway__msg > *", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: "power3.out" }, "open+=0.7");
    return tl;
  }

  function openDoor() {
    if (opened) {
      document.getElementById("reserva").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      return;
    }
    opened = true;
    bell.setAttribute("aria-expanded", "true");
    inner.removeAttribute("tabindex");
    if (navigator.vibrate) navigator.vibrate([18, 60, 18]);
    if (doorTl && !reduce) {
      doorTl.play();
    } else {
      document.querySelectorAll(".leaf").forEach((l) => (l.style.opacity = "0"));
    }
    label.textContent = "Reservar mesa";
    hint.textContent = "ya te abrimos la puerta";
  }

  bell.addEventListener("click", openDoor);

  /* ---------- reveals & float ---------- */
  function setupScroll() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    // hero entrance: content is visible by default, motion only adds depth
    if (!reduce) {
      gsap.from([".hero__title", ".hero__lead", ".bell", ".hero__rating"], {
        y: 18, opacity: 0, duration: 0.8, stagger: 0.07, ease: "power3.out", delay: 0.1, clearProps: "transform,opacity"
      });
      gsap.from(".frame", { y: 24, opacity: 0, duration: 1, ease: "power3.out", delay: 0.2, clearProps: "transform,opacity" });

      // image reveals: clip from the bottom, once
      gsap.utils.toArray(".reveal-img").forEach((el) => {
        gsap.fromTo(el, { clipPath: "inset(0 0 18% 0)", opacity: 0.001 }, {
          clipPath: "inset(0 0 0% 0)", opacity: 1, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true }
        });
      });
      gsap.utils.toArray(".steps li, .quote").forEach((el) => {
        gsap.from(el, { y: 20, opacity: 0, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });

      // the door also opens if the visitor scrolls past without ringing
      ScrollTrigger.create({ trigger: ".hero", start: "40% top", once: true, onEnter: () => { if (!opened) openDoor(); } });
    }

    const float = document.getElementById("waFloat");
    ScrollTrigger.create({
      trigger: ".hero", start: "bottom 70%", endTrigger: "#reserva", end: "top 80%",
      onToggle: (self) => float.classList.toggle("is-on", self.isActive)
    });
  }

  /* ---------- booking -> WhatsApp ---------- */
  const form = document.getElementById("booking");
  const date = document.getElementById("f-date");
  const name = document.getElementById("f-name");
  const people = document.getElementById("f-people");
  const today = new Date();
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  date.min = iso(today);

  function setErr(input, id, msg) {
    const el = document.getElementById(id);
    el.textContent = msg;
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) input.setAttribute("aria-describedby", id); else input.removeAttribute("aria-describedby");
  }
  date.addEventListener("blur", () => date.value && setErr(date, "e-date", ""));
  name.addEventListener("blur", () => name.value.trim() && setErr(name, "e-name", ""));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let first = null;
    if (!date.value) { setErr(date, "e-date", "Elige el día que quieres venir."); first = first || date; } else setErr(date, "e-date", "");
    if (!name.value.trim()) { setErr(name, "e-name", "Escribe tu nombre para la reserva."); first = first || name; } else setErr(name, "e-name", "");
    if (first) { first.focus(); return; }
    const d = new Date(date.value + "T12:00:00");
    const nice = d.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" });
    const n = people.value;
    const msg = `Hola, Horneando Ando. Quisiera reservar para ${n} ${n === "1" ? "persona" : "personas"} el ${nice}. Mi nombre es ${name.value.trim()}. ¿Tienen mesa?`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });

  /* ---------- boot ---------- */
  function boot() {
    doorTl = buildDoor();
    setupScroll();
  }
  if (window.gsap) boot(); else window.addEventListener("load", boot);
})();
