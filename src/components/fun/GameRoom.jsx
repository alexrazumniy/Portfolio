import { Suspense, useEffect, useRef, useState } from "react";
import { lazyBlock } from "../../helpers/safeLazy";

// «Ігрова кімната»: кожна гра — окремий шматок коду (lazy), який завантажується,
// лише коли блок наближається до екрана, тож початкове завантаження сайту не росте.
const SeaBattle = lazyBlock(() => import("./sea/SeaBattle.jsx"));
const Tetris = lazyBlock(() => import("./tetris/Tetris.jsx"));
const Wolf = lazyBlock(() => import("./wolf/Wolf.jsx"));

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

const GameRoom = () => (
  <div className="gameroom">
    <Lazy minHeight={790}><SeaBattle /></Lazy>
    <Lazy minHeight={820}><Tetris /></Lazy>
    <Lazy minHeight={720}><Wolf /></Lazy>
  </div>
);

export default GameRoom;
