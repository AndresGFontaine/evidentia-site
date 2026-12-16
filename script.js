// Año dinámico en el footer
document.getElementById("year").textContent = new Date().getFullYear();

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Menú para teléfono: abre y cierra la navegación
const navToggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("menu-principal");

if (navToggle && nav) {
  const closeNav = () => {
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  };
  navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeNav));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeNav();
  });
}

// Botón para copiar el correo, por si la persona no tiene programa de correo configurado
document.querySelectorAll(".cta-copy").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const text = btn.dataset.copy;
    const original = btn.textContent;
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = "Correo copiado";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector(".contact-mail"));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      btn.textContent = "Selecciónalo y cópialo";
    }
    setTimeout(() => (btn.textContent = original), 2500);
  });
});

// Revelado suave al hacer scroll (respeta prefers-reduced-motion)
if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealTargets = document.querySelectorAll(
    ".route-stop, .record-list > div, .facts > div"
  );

  revealTargets.forEach((el) => {
    el.style.opacity = "0";
    el.style.transform = "translateY(12px)";
    el.style.transition = "opacity 0.55s ease, transform 0.55s ease";
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0)";
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealTargets.forEach((el) => revealObserver.observe(el));
}

// El cubo: 6 caras de 3 x 3 piezas con los símbolos de Evidentia.
// Gira solo y, al pasar el cursor, sigue al cursor y separa sus piezas.
(function buildCube() {
  const stage = document.getElementById("cube-stage");
  const cube = document.getElementById("cube");
  if (!stage || !cube) return;

  const icons = ["molecula", "capsula", "matraz", "registro", "lupa", "curva", "escudo", "cruz", "globo"];
  const faces = ["front", "back", "right", "left", "top", "bottom"];
  const tiles = [];

  faces.forEach((name, f) => {
    const face = document.createElement("div");
    face.className = "face face-" + name;
    for (let i = 0; i < 9; i++) {
      const tile = document.createElement("div");
      tile.className = "tile";
      const icon = icons[(i * 4 + f * 2) % icons.length];
      tile.innerHTML = '<svg viewBox="0 0 24 24"><use href="#i-' + icon + '"/></svg>';
      face.appendChild(tile);
      tiles.push(tile);
    }
    cube.appendChild(face);
  });

  let rx = -24, ry = 38;           // ángulo actual
  let targetRx = -24, targetRy = 38;
  let active = false;

  const render = () => {
    cube.style.setProperty("--rx", rx.toFixed(2) + "deg");
    cube.style.setProperty("--ry", ry.toFixed(2) + "deg");
  };
  render();

  stage.addEventListener("pointerenter", () => { active = true; stage.classList.add("is-active"); });
  stage.addEventListener("pointerleave", () => {
    active = false;
    stage.classList.remove("is-active");
    targetRx = -24;
  });
  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;   // de -0,5 a 0,5
    const y = (e.clientY - r.top) / r.height - 0.5;
    targetRy = ry + x * 14;                            // empuja el giro hacia el cursor
    targetRx = -24 - y * 70;
  });

  if (prefersReducedMotion) return;

  const tick = () => {
    if (!active) targetRy += 0.18;                     // giro lento mientras nadie lo toca
    rx += (targetRx - rx) * 0.08;
    ry += (targetRy - ry) * 0.08;
    render();
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // De vez en cuando una pieza gira sobre sí misma
  setInterval(() => {
    const t = tiles[Math.floor(Math.random() * tiles.length)];
    t.classList.add("is-flipping");
    setTimeout(() => t.classList.remove("is-flipping"), 700);
  }, 900);
})();
