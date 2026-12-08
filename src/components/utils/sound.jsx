// Звуки бокового меню. Файли лежать у public/sounds.
// Браузер дозволяє звук лише після першого кліку на сторінці — це нормально.
const base = import.meta.env.BASE_URL;
const hover = new Audio(`${base}sounds/menu_hover2.mp3`);
const click = new Audio(`${base}sounds/like_console.mp3`);
hover.volume = 0.35;
click.volume = 0.5;

const KEY = "soundOn";
export const isSoundOn = () => {
  try {
    return localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
};
export const setSoundOn = (on) => {
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    /* ignore */
  }
};

const play = (audio) => {
  if (!isSoundOn()) return;
  audio.currentTime = 0;
  audio.play().catch(() => {});
};

export const playHover = () => play(hover);
export const playClick = () => play(click);
