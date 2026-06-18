/* app.js – Navigation, Scroll-Spy und kleine Helfer.
   Bewusst als klassisches Skript (kein Modul) gehalten, damit man den
   Unterschied zu js/demos.js (ES-Modul) im Code direkt sieht. */
(function () {
  "use strict";

  // Aktiven Navigationspunkt anhand der sichtbaren Sektion markieren (Scroll-Spy)
  const links = Array.from(document.querySelectorAll(".nav a[href^='#']"));
  const map = new Map();
  links.forEach((a) => {
    const id = a.getAttribute("href").slice(1);
    const sec = document.getElementById(id);
    if (sec) map.set(sec, a);
  });

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((l) => l.classList.remove("active"));
          const a = map.get(e.target);
          if (a) a.classList.add("active");
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );
  map.forEach((_, sec) => spy.observe(sec));

  // Jahr im Footer
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
