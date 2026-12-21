(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mark the page as JS-enabled so the reveal starting state applies */
  document.documentElement.classList.add("js");

  /* ---- Scroll reveal ---- */
  const revealEls = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(el => el.classList.add("is-in"));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });

    revealEls.forEach(el => observer.observe(el));
  }
  
/* ---- Couple carousel ---- */
const carousel = document.getElementById("carousel");

if (carousel) {
  const slides = carousel.querySelectorAll(".carousel-slide");
  const dots = carousel.querySelectorAll(".carousel-dot");
  const AUTO_MS = 4000;
  let current = 0;
  let timer = null;

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("is-active", i === current));
    dots.forEach((d, i) => d.classList.toggle("is-active", i === current));
  }

  function startAuto() {
    if (reduceMotion) return;
    stopAuto();
    timer = setInterval(() => show(current + 1), AUTO_MS);
  }

  function stopAuto() {
    clearInterval(timer);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      show(i);
      startAuto();
    });
  });

  /* Swipe on touch screens */
  let startX = 0;
  let startY = 0;
  carousel.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    stopAuto();
  }, { passive: true });

  carousel.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      show(dx < 0 ? current + 1 : current - 1);
    }
    startAuto();
  }, { passive: true });

  /* Mouse drag / pause on hover for desktop */
  carousel.addEventListener("mouseenter", stopAuto);
  carousel.addEventListener("mouseleave", startAuto);

  startAuto();
}
})();


/* ==========================================================
   HORIZONTAL PARCHMENT SCROLL INTERACTION
   ========================================================== */

document.querySelectorAll("[data-scroll]").forEach((scroll) => {
  const handle = scroll.querySelector(".scroll-handle");

  let progress = 0;
  let startX = 0;
  let startProgress = 0;
  let dragging = false;
  let moved = false;

  const maxDistance = Math.min(window.innerWidth, 650) - 82;

  function setProgress(value) {
    progress = Math.max(0, Math.min(1, value));

    scroll.style.setProperty("--progress", progress);
    scroll.classList.toggle("is-open", progress >= 0.95);

    handle.setAttribute(
      "aria-expanded",
      progress >= 0.95 ? "true" : "false"
    );
  }

  handle.addEventListener("pointerdown", (e) => {
    dragging = true;
    moved = false;
    startX = e.clientX;
    startProgress = progress;

    handle.setPointerCapture(e.pointerId);
  });

  handle.addEventListener("pointermove", (e) => {
    if (!dragging) return;

    const distance = startX - e.clientX;

    if (Math.abs(distance) > 5) {
      moved = true;
    }

    const nextProgress = startProgress + distance / maxDistance;
    setProgress(nextProgress);
  });

  handle.addEventListener("pointerup", () => {
    if (!dragging) return;

    dragging = false;

    if (!moved) {
      setProgress(progress >= 0.5 ? 0 : 1);
    } else {
      setProgress(progress >= 0.45 ? 1 : 0);
    }
  });

  handle.addEventListener("pointercancel", () => {
    dragging = false;
    setProgress(progress >= 0.45 ? 1 : 0);
  });

  setProgress(0);
});
