import { useEffect, useMemo, useRef, useState } from "react";
import { playChime } from "../utils/sound";

// Ялинкова гілка під шапкою (замість дрібних іграшок).
// Лежить у потоці сторінки, а не в липкій шапці: при прокрутці їде вгору разом із вмістом і не закриває текст,
// а при збільшенні поводиться як решта сторінки й лишається чіткою (усе — вектор).
const COLORS = ["#174f27", "#1f6a33", "#2c7f3f", "#3f9850", "#5bb065"];
const LAYERS = [{ len: 11, width: 1.4 }, { len: 9, width: 1.4 }, { len: 6, width: 1 }];
// приблизна ширина одного провисання: на телефоні їх три, на комп'ютері шість
const swagWidth = (width) => (width > 900 ? 200 : 137);
const TOP = 9;
const DEPTH = 14;

const build = (width) => {
  const swags = Math.max(2, Math.round(width / swagWidth(width)));
  const w = width / swags;
  const at = (x) => {
    const t = (((x % w) + w) % w) / w;
    return TOP + DEPTH * 4 * t * (1 - t);
  };
  // псевдовипадковість зі сталим зерном: гілка однакова при кожному відкритті
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const needles = LAYERS.map(({ len, width: strokeWidth }, layer) => {
    const paths = COLORS.map(() => "");
    for (let x = -6; x < width + 6; x += 1.5) {
      const y = at(x);
      const angle = Math.atan(at(x + 0.5) - at(x - 0.5)) + (rnd() < 0.5 ? -1 : 1) * (0.45 + rnd() * 0.8);
      const l = len + rnd() * 3;
      const color = Math.min(COLORS.length - 1, layer + Math.floor(rnd() * 3));
      paths[color] += `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(angle) * l).toFixed(1)} ${(Math.sin(angle) * l).toFixed(1)}`;
    }
    return { strokeWidth, paths };
  });

  const lightCount = swags * 5;
  const lights = Array.from({ length: lightCount }, (_, i) => {
    const x = ((i + 0.5) * width) / lightCount;
    return { x, y: at(x) + (i % 2 ? 4 : -1) };
  });
  const balls = Array.from({ length: swags }, (_, i) => ({ x: (i + 0.5) * w, y: TOP + DEPTH + 13, fill: i % 2 ? "firRed" : "firGold" }));
  const bows = Array.from({ length: swags - 1 }, (_, i) => ({ x: (i + 1) * w, y: 12 }));
  return { needles, lights, balls, bows };
};

const Bow = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-1 2L-8 19l4.5-1.5L-1 21 1 4zM1 2l7 17-4.5-1.5L1 21-1 4z" fill="#a81a18" />
    <path d="M0 0C-5-9-16-9-15 0s10 8 15 0ZM0 0C5-9 16-9 15 0S5 8 0 0Z" fill="#d32a24" />
    <path d="M-3-1c-3-3-7-4-9-2M3-1c3-3 7-4 9-2" stroke="#ff8f80" strokeWidth="1.2" fill="none" />
    <rect x="-3.2" y="-3.6" width="6.4" height="7.2" rx="2.4" fill="#b81f1c" />
  </g>
);

// кулька дзвенить: на телефоні від дотику, з мишею — при наведенні
const Ball = ({ x, y, fill, ring }) => (
  <g className="fir__ball" transform={`translate(${x} ${y})`} 
    onClick={ring} onPointerEnter={(e) => e.pointerType !== "touch" && ring()}>
    <circle r="16" fill="transparent" />
    <ellipse cx="0.8" cy="2" rx="8.6" ry="8.8" fill="#0b2a12" opacity="0.22" />
    <rect x="-2.2" y="-11.5" width="4.4" height="4.5" rx="1" fill="#c9a03a" />
    <circle r="8" fill={`url(#${fill})`} />
    <ellipse cx="-2.8" cy="-3.4" rx="2.2" ry="1.4" fill="#fff" opacity="0.75" transform="rotate(-35 -2.8 -3.4)" />
  </g>
);

const FirGarland = () => {
  const ref = useRef(null);
  // ширина макета сторінки; від збільшення пальцями вона не змінюється.
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const measure = () => setWidth(ref.current?.clientWidth ?? 0);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const art = useMemo(() => (width ? build(width) : null), [width]);

  return (
    <div className="fir" ref={ref} aria-hidden="true">
      {art && (
        <svg className="fir__svg" width={width} height="58" viewBox={`0 0 ${width} 58`}>
          <defs>
            <radialGradient id="firRed" cx=".36" cy=".3" r=".8"><stop offset="0" stopColor="#ff9a8a" /><stop offset=".35" stopColor="#d32a24" /><stop offset="1" stopColor="#7c0f10" /></radialGradient>
            <radialGradient id="firGold" cx=".36" cy=".3" r=".8"><stop offset="0" stopColor="#fff3bd" /><stop offset=".4" stopColor="#e6b02a" /><stop offset="1" stopColor="#8d5f08" /></radialGradient>
            <radialGradient id="firGlow"><stop offset="0" stopColor="#ffd76a" stopOpacity=".85" /><stop offset="1" stopColor="#ffd76a" stopOpacity="0" /></radialGradient>
          </defs>
          <g fill="none" strokeLinecap="round">
            {/* м'яка тінь: та сама хвоя, трохи нижче */}
            <path d={art.needles[0].paths.join("")} stroke="#0b2a12" strokeWidth="2" opacity="0.13" transform="translate(0 2.5)" />
            {art.needles.map(({ strokeWidth, paths }, i) =>
              paths.map((d, k) => d && <path key={`${i}-${k}`} d={d} stroke={COLORS[k]} strokeWidth={strokeWidth} />))}
          </g>
          {art.lights.map(({ x, y }) => (
            <g key={x}><circle cx={x} cy={y} r="8" fill="url(#firGlow)" /><circle cx={x} cy={y} r="2.1" fill="#fff4c4" /></g>
          ))}
          {art.balls.map((b, i) => <Ball key={b.x} {...b} ring={() => playChime((i * 2) % 7)} />)}
          {art.bows.map((b) => <Bow key={b.x} {...b} />)}
        </svg>
      )}
    </div>
  );
};

export default FirGarland;
