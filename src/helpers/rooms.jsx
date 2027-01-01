// Дві кімнати за маленькими дверцятами: «Моє IT минуле» й «Ігрова кімната»
export const GAME_SIGN = { ua: "[ГРА]", ru: "[ИГРА]", en: "[PLAY]" };
export const ROOMS = {
  it: {
    to: "/portfolio",
    sign: { ua: "[IT]", ru: "[IT]", en: "[IT]" },
    name: { ua: "Моє IT минуле", ru: "Моё IT прошлое", en: "My IT past" },
    enter: { ua: "Зайти в «Моє IT минуле»", ru: "Зайти в «Моё IT прошлое»", en: "Enter “My IT past”" },
  },
  games: {
    to: "/games",
    sign: GAME_SIGN,
    name: { ua: "Ігрова кімната", ru: "Игровая комната", en: "Game room" },
    enter: { ua: "Зайти в «Ігрову кімнату»", ru: "Зайти в «Игровую комнату»", en: "Enter the game room" },
  },
};
// окремі ігри й судок — теж частина «Ігрової кімнати»
const inGame = (pathname) => pathname === "/obid" || pathname.startsWith("/game/");
export const isInRoom = (id, pathname) => pathname === ROOMS[id].to || (id === "games" && inGame(pathname));

// Дверцята-вихід: куди ведуть із цієї сторінки (null — тут виходу немає)
const LEAVE = {
  it: { ua: "Вийти з «Моє IT минуле»", ru: "Выйти из «Моё IT прошлое»", en: "Leave “My IT past”" },
  games: { ua: "Вийти з «Ігрової кімнати»", ru: "Выйти из «Игровой комнаты»", en: "Leave the game room" },
  game: { ua: "Повернутися до ігор", ru: "Вернуться к играм", en: "Back to the games" },
};
export const exitOf = (pathname) => {
  if (pathname === "/portfolio") return { to: "/", title: LEAVE.it };
  if (pathname === "/games") return { to: "/", title: LEAVE.games };
  if (inGame(pathname)) return { to: "/games", title: LEAVE.game };
  return null;
};
export const EXIT_LABEL = { ua: "Вийти", ru: "Выйти", en: "Exit" };
