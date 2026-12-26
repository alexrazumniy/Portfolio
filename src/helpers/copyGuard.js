// Захист від копіювання. Повністю заборонити його неможливо: усе, що видно на екрані, браузер уже отримав.
// Тут лише перешкоди для звичайного «зберегти картинку» та позначка на сайті, викладеному за чужою адресою.
// Виділення тексту вимкнено в styles/blocks/copy_guard.scss.

export const SITE_URL = "https://alexrazumniy.pages.dev/";

// Адреси, де сайт справжній. НОВИЙ ДОМЕН ДОПИСАТИ СЮДИ до його підключення,
// інакше на ньому з'явиться смужка «Це копія сайту».
const OWN_HOSTS = [
  /(^|\.)alexrazumniy\.pages\.dev$/,
  /^alexrazumniy\.github\.io$/,
  /^alexportfolio[a-z0-9-]*\.vercel\.app$/,
  // локальна розробка й перегляд у домашній мережі; порожня адреса — файл, відкритий з диска
  /^$/, /^localhost$/, /^\[::1\]$/, /^(127|10)\./, /^192\.168\./, /^172\.(1[6-9]|2\d|3[01])\./,
  // перекладач Google, вебархів і перегляд артефактів Claude показують справжній сайт зі своєї адреси
  /\.translate\.goog$/, /^web\.archive\.org$/, /(^|\.)claude(usercontent)?\.(ai|com)$/,
];

export const isOwnHost = (host) => OWN_HOSTS.some((re) => re.test(host));

const isPicture = (el) => el instanceof Element && Boolean(el.closest("img, picture, canvas, .photo_bg"));

const showCopyNotice = () => {
  const bar = document.createElement("p");
  bar.className = "copy_notice";
  const link = document.createElement("a");
  link.href = SITE_URL;
  link.textContent = new URL(SITE_URL).host;
  bar.append("Це копія сайту. Оригінал / Original: ", link);
  document.body.append(bar);
};

export const startCopyGuard = () => {
  const block = (e) => { if (isPicture(e.target)) e.preventDefault(); };
  document.addEventListener("contextmenu", block); // права кнопка, а на Android — довге натискання
  document.addEventListener("dragstart", block);
  document.addEventListener("keydown", (e) => {
    // code, а не key: працює й з українською розкладкою
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.code === "KeyS") e.preventDefault();
  });
  if (!isOwnHost(window.location.hostname)) showCopyNotice();
};
