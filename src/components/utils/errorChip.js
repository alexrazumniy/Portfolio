// Якщо на сторінці сталася помилка скрипта, внизу ліворуч з'являється маленький значок «!».
// Клік по ньому показує текст останніх помилок, який можна скопіювати й надіслати.
const errors = [];
let chip, panel;

const render = () => {
  if (!chip) {
    chip = document.createElement("button");
    chip.type = "button";
    chip.textContent = "!";
    chip.setAttribute("aria-label", "Помилки сторінки");
    chip.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:99999;width:26px;height:26px;border-radius:50%;border:0;background:#c0392b;color:#fff;font:700 15px/26px sans-serif;opacity:.55;cursor:pointer;padding:0";
    chip.onclick = () => {
      if (panel) { panel.remove(); panel = null; return; }
      panel = document.createElement("textarea");
      panel.readOnly = true;
      panel.style.cssText = "position:fixed;left:8px;bottom:42px;z-index:99999;width:min(92vw,520px);height:180px;font:12px monospace;padding:8px;border-radius:8px";
      panel.value = errors.join("\n---\n") + "\n\n" + navigator.userAgent + "\n" + innerWidth + "x" + innerHeight;
      document.body.appendChild(panel);
      panel.select();
    };
    document.body.appendChild(chip);
  }
  if (panel) panel.value = errors.join("\n---\n") + "\n\n" + navigator.userAgent + "\n" + innerWidth + "x" + innerHeight;
};

const push = (msg) => {
  if (errors.length > 10) return;
  errors.push(String(msg).slice(0, 600));
  if (document.body) render();
};

window.addEventListener("error", (e) => {
  if (e.target && e.target !== window) { if (/^(SCRIPT|LINK)$/.test(e.target.tagName)) push("Не завантажився файл: " + (e.target.src || e.target.href)); }
  else push((e.message || "error") + " @ " + (e.filename || "") + ":" + (e.lineno || ""));
}, true);
window.addEventListener("unhandledrejection", (e) => push("Promise: " + ((e.reason && (e.reason.stack || e.reason.message)) || e.reason)));
