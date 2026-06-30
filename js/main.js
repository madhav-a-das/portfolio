/* ============ BASE UI CONFIGS & ENVIRONMENT STATE ============ */
window.themeName =
  document.documentElement.getAttribute("data-theme") === "light"
    ? "light"
    : "dark";
window.reduceMotion =
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
window.MOUSE = { x: 0, y: 0 };

// Global mouse tracker
window.addEventListener(
  "mousemove",
  function (e) {
    window.MOUSE.x = (e.clientX / window.innerWidth) * 2 - 1;
    window.MOUSE.y = (e.clientY / window.innerHeight) * 2 - 1;
  },
  { passive: true },
);

// Global context lifecycle adjustments
document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("yr").textContent = new Date().getFullYear();

  // Sticky Navbar Controller
  var nav = document.getElementById("nav");
  function onScroll() {
    if (window.scrollY > 40) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Scroll Fade Reveal System
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    reveals.forEach(function (r) {
      io.observe(r);
    });
  } else {
    reveals.forEach(function (r) {
      r.classList.add("in");
    });
  }

  /* ============ INTEGRATED CARD TILT EFFECT ============ */
  if (!window.reduceMotion) {
    document.querySelectorAll(".project, .bcard").forEach(function (el) {
      el.classList.add("tilt");
      var glow = document.createElement("div");
      glow.className = "tilt-glow";
      el.appendChild(glow);
      var rect = null;

      el.addEventListener("mouseenter", function () {
        rect = el.getBoundingClientRect();
      });
      el.addEventListener("mousemove", function (e) {
        if (!rect) rect = el.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width;
        var py = (e.clientY - rect.top) / rect.height;
        el.style.transform =
          "perspective(1200px) rotateX(" +
          ((0.5 - py) * 7).toFixed(2) +
          "deg) rotateY(" +
          ((px - 0.5) * 9).toFixed(2) +
          "deg) translateY(-4px)";
        el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
      el.addEventListener("mouseleave", function () {
        rect = null;
        el.style.transform = "";
      });
    });
  }

  /* ============ CONTROLLABLE THEME INTERFACING ============ */
  var themeBtn = document.getElementById("themeBtn");
  themeBtn.setAttribute(
    "aria-pressed",
    window.themeName === "light" ? "true" : "false",
  );

  themeBtn.addEventListener("click", function () {
    window.themeName = window.themeName === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", window.themeName);
    themeBtn.setAttribute(
      "aria-pressed",
      window.themeName === "light" ? "true" : "false",
    );

    // Dispatches theme shift triggers across system boundaries
    if (typeof window.recolorParticles === "function")
      window.recolorParticles();
    if (typeof window.recolor3D === "function") window.recolor3D();
  });
});
