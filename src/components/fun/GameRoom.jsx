/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { GAMES, GameSlot, prefetchGames } from "./games";

// «Ігрова кімната»: гра завантажується, коли блок наближається до екрана або сторінка
// вже простояла кілька секунд, тож початкове завантаження не росте.
const Lazy = ({ id }) => {
  const ref = useRef(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) { setShow(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShow(true); io.disconnect(); } }, { rootMargin: "500px 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="gameroom__slot" style={show ? undefined : { minHeight: GAMES[id].minHeight }}>
      {show && <GameSlot id={id} />}
    </div>
  );
};

const GameRoom = () => {
  // сторінка вже показана — тихо забираємо файли ігор, щоб деплой посеред перегляду їх не зачепив
  useEffect(() => {
    if (navigator.connection?.saveData) return undefined;
    const t = setTimeout(prefetchGames, 2500);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="gameroom">
      <Lazy id="sea" />
      <Lazy id="tetris" />
      <Lazy id="wolf" />
    </div>
  );
};

export default GameRoom;
