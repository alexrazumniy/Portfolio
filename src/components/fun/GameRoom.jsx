import { Suspense, useEffect, useRef, useState } from "react";
import { lazyBlock } from "../../helpers/safeLazy";

// «Ігрова кімната»: кожна гра — окремий шматок коду (lazy), який завантажується,
// коли блок наближається до екрана або сторінка вже простояла кілька секунд, тож початкове завантаження не росте.
const games = {
  sea: () => import("./sea/SeaBattle.jsx"),
  tetris: () => import("./tetris/Tetris.jsx"),
  wolf: () => import("./wolf/Wolf.jsx"),
};
const SeaBattle = lazyBlock(games.sea);
const Tetris = lazyBlock(games.tetris);
const Wolf = lazyBlock(games.wolf);

const Lazy = ({ children, minHeight }) => {
  const ref = useRef(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) { setShow(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShow(true); io.disconnect(); } }, { rootMargin: "500px 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="gameroom__slot" style={show ? undefined : { minHeight }}>
      {show && <Suspense fallback={<div className="gameroom__loading" style={{ minHeight }} aria-hidden="true" />}>{children}</Suspense>}
    </div>
  );
};

const GameRoom = () => {
  // сторінка вже показана — тихо забираємо файли ігор, щоб деплой посеред перегляду їх не зачепив
  useEffect(() => {
    if (navigator.connection?.saveData) return undefined;
    const t = setTimeout(() => Object.values(games).forEach((load) => load().catch(() => {})), 2500);
    return () => clearTimeout(t);
  }, []);
  return (
  <div className="gameroom">
    <Lazy minHeight={790}><SeaBattle /></Lazy>
    <Lazy minHeight={820}><Tetris /></Lazy>
    <Lazy minHeight={720}><Wolf /></Lazy>
  </div>
  );
};

export default GameRoom;
