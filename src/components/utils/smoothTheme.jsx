// Плавна зміна теми: перехресне згасання всієї сторінки (View Transitions API),
// а в браузерах без нього — короткі CSS-переходи кольорів (клас theme-anim).
let ready = false; // перше застосування при завантаженні — без анімації
setTimeout(() => { ready = true; }, 300);

export const smoothTheme = (change, slow = false) => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!ready || reduce) return change();
  document.documentElement.style.setProperty("--vt", slow ? "0.5s" : "0.55s");
  if (document.startViewTransition) {
    document.startViewTransition(change);
    return;
  }
  const root = document.documentElement;
  root.classList.add("theme-anim");
  change();
  clearTimeout(smoothTheme.t);
  smoothTheme.t = setTimeout(() => root.classList.remove("theme-anim"), 650);
};
