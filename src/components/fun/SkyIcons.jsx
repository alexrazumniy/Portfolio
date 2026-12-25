/* eslint-disable react/prop-types */
import { useId } from "react";

// Об'ємні «живі» значки для ярличків: погода, циферблат, шкала якості повітря

const CLOUD = "M13.5 35.5a8.3 8.3 0 0 1-.9-16.5 11.6 11.6 0 0 1 22.2-2.3 9.5 9.5 0 0 1 .7 18.8Z";
const drops = [[15, 0], [22, 0.45], [29, 0.2], [35, 0.65]];

// kind: clear | partly | cloudy | fog | drizzle | rain | showers | snow | thunder
export const WeatherIcon = ({ kind, day = true, className = "" }) => {
  const id = useId().replace(/:/g, "");
  const url = (n) => `url(#${n}${id})`;
  const heavy = ["rain", "showers", "thunder"].includes(kind);
  const wet = heavy || kind === "drizzle" || kind === "snow";
  const luminary = kind === "clear" || kind === "partly";
  const small = kind === "partly";
  return (
    <svg className={`wx ${className}`} viewBox="3 2 43 43" aria-hidden="true">
      <defs>
        <radialGradient id={`sun${id}`} cx="38%" cy="34%" r="70%"><stop offset="0" stopColor="#fffbd0" /><stop offset="0.45" stopColor="#ffd23c" /><stop offset="1" stopColor="#f59a0c" /></radialGradient>
        <radialGradient id={`glow${id}`}><stop offset="0.35" stopColor="#ffd84a" stopOpacity="0.75" /><stop offset="1" stopColor="#ffd84a" stopOpacity="0" /></radialGradient>
        <radialGradient id={`moon${id}`} cx="36%" cy="32%" r="75%"><stop offset="0" stopColor="#fffdf0" /><stop offset="0.6" stopColor="#e9e3c4" /><stop offset="1" stopColor="#b5ad8a" /></radialGradient>
        <linearGradient id={`cloud${id}`} x1="0.3" y1="0" x2="0.55" y2="1">
          {heavy ? <><stop offset="0" stopColor="#dfe6ee" /><stop offset="0.5" stopColor="#9fadbd" /><stop offset="1" stopColor="#5f6f82" /></>
            : <><stop offset="0" stopColor="#ffffff" /><stop offset="0.55" stopColor="#eef3f8" /><stop offset="1" stopColor="#a9bac9" /></>}
        </linearGradient>
        <radialGradient id={`puff${id}`} cx="40%" cy="25%" r="65%"><stop offset="0" stopColor="#fff" stopOpacity="0.95" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <linearGradient id={`drop${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd0ff" /><stop offset="1" stopColor="#1769c0" /></linearGradient>
        <clipPath id={`clip${id}`}><path d={CLOUD} /></clipPath>
      </defs>
      {luminary && (
        <g transform={small ? "translate(11 -1) scale(0.72)" : undefined}>
          {day ? (
            <>
              <circle cx="24" cy="24" r="23" fill={url("glow")} className="wx__glow" />
              <g className="wx__rays" stroke="#f7a814" strokeWidth="2.6" strokeLinecap="round">
                {Array.from({ length: 8 }, (_, i) => <line key={i} x1="24" y1="3.5" x2="24" y2="7.5" transform={`rotate(${i * 45} 24 24)`} />)}
              </g>
              <circle cx="24" cy="24" r="12.5" fill={url("sun")} />
            </>
          ) : (
            <>
              <circle cx="24" cy="24" r="15" fill={url("moon")} />
              <g fill="#a9a17c" opacity="0.45"><circle cx="19" cy="19" r="3" /><circle cx="29" cy="27" r="4" /><circle cx="20" cy="30" r="2" /><circle cx="29" cy="16.5" r="1.6" /></g>
            </>
          )}
        </g>
      )}
      {kind !== "clear" && (
        <g transform={wet || kind === "fog" ? "translate(0 -7)" : small ? "translate(-3 7) scale(0.94)" : "translate(0 1)"}>
          <g className="wx__cloud">
            {(kind === "cloudy" || heavy) && <path d={CLOUD} transform="translate(15 1) scale(0.68)" fill={heavy ? "#74849a" : "#c3d0dc"} />}
            <path d={CLOUD} fill={url("cloud")} stroke={heavy ? "#56657a" : "#94a7b8"} strokeWidth="0.7" />
            <g clipPath={url("clip")}><circle cx="23" cy="17" r="11" fill={url("puff")} /><circle cx="13" cy="25" r="8" fill={url("puff")} opacity="0.8" /><circle cx="35" cy="24" r="8" fill={url("puff")} opacity="0.6" /></g>
          </g>
        </g>
      )}
      {kind === "fog" && <g className="wx__fog" stroke="#8fa0af" strokeWidth="2.6" strokeLinecap="round"><path d="M9 34h27" /><path d="M14 39.5h26" /><path d="M10 45h22" /></g>}
      {(kind === "drizzle" || heavy) && drops.filter((_, i) => kind !== "drizzle" || i % 2 === 0).map(([x, d]) => (
        <path key={x} className="wx__drop" style={{ animationDelay: `-${d}s` }} d={`M${x} 31c1.9 3.2 2.5 4.4 2.5 5.6a2.5 2.5 0 0 1-5 0c0-1.2.6-2.4 2.5-5.6Z`} fill={url("drop")} />
      ))}
      {kind === "snow" && [[14, 0], [24, 0.9], [34, 0.45]].map(([x, d]) => (
        <g key={x} className="wx__flake" style={{ animationDelay: `-${d}s` }}>
          <g transform={`translate(${x} 36)`} stroke="#2f8fdc" strokeWidth="1.5" strokeLinecap="round">
            {[0, 60, 120].map((a) => <line key={a} x1="0" y1="-4" x2="0" y2="4" transform={`rotate(${a})`} />)}
          </g>
        </g>
      ))}
      {kind === "thunder" && <path className="wx__bolt" d="M25.5 27l-6.5 10h5l-2 9 9-12h-5.5l3-7Z" fill="#ffd21f" stroke="#c98a00" strokeWidth="0.8" strokeLinejoin="round" />}
    </svg>
  );
};

// циферблат у металевому ободі зі справжніми стрілками
export const ClockFace = ({ now }) => {
  const id = useId().replace(/:/g, "");
  const [h, m, s] = [now.getHours(), now.getMinutes(), now.getSeconds()];
  const hand = (deg, from, to, w, color) => <line x1="24" y1={from} x2="24" y2={to} stroke={color} strokeWidth={w} strokeLinecap="round" transform={`rotate(${deg} 24 24)`} />;
  return (
    <svg className="wx" viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id={`rim${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4f7f2" /><stop offset="0.35" stopColor="#8d9a88" /><stop offset="0.6" stopColor="#e3e9df" /><stop offset="1" stopColor="#56634f" /></linearGradient>
        <radialGradient id={`dial${id}`} cx="40%" cy="32%" r="75%"><stop offset="0" stopColor="#fff" /><stop offset="0.75" stopColor="#f6f6ee" /><stop offset="1" stopColor="#d9dccf" /></radialGradient>
      </defs>
      <circle cx="24" cy="24" r="22.5" fill={`url(#rim${id})`} stroke="#4a5745" strokeWidth="0.8" />
      <circle cx="24" cy="24" r="18.6" fill={`url(#dial${id})`} stroke="#6b7a66" strokeWidth="0.7" />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1="24" y1="7.2" x2="24" y2={i % 3 ? 9.2 : 11.2} stroke="#26331f" strokeWidth={i % 3 ? 1 : 2} transform={`rotate(${i * 30} 24 24)`} />)}
      {hand((h % 12) * 30 + m / 2, 26, 15, 3.2, "#1b2817")}
      {hand(m * 6 + s / 10, 27, 10.5, 2.2, "#1b2817")}
      {hand(s * 6, 29, 9.5, 1, "#d9342b")}
      <circle cx="24" cy="24" r="2" fill="#d9342b" />
      <path d="M10 18a15.5 15.5 0 0 1 17-9.3c-7 1.3-12 4.8-17 9.3Z" fill="#fff" opacity="0.7" />
    </svg>
  );
};

// шкала якості повітря: дуга від «добре» до «погано» і стрілка (100 і більше — крайнє праве положення)
const ARC = [["#3fc1b0", 0], ["#58b947", 36], ["#f2cf1d", 72], ["#ef5b3c", 108], ["#8e1b46", 144]];
const polar = (a, r) => [24 - r * Math.cos((a * Math.PI) / 180), 32 - r * Math.sin((a * Math.PI) / 180)].map((n) => n.toFixed(2)).join(" ");
export const AirGauge = ({ aqi }) => (
  <svg className="wx" viewBox="0 0 48 48" aria-hidden="true">
    {ARC.map(([c, a]) => <path key={c} d={`M${polar(a + 1.5, 19)}A19 19 0 0 1 ${polar(a + 34.5, 19)}`} fill="none" stroke={c} strokeWidth="7" />)}
    <path d={`M${polar(4, 21.2)}A21.2 21.2 0 0 1 ${polar(176, 21.2)}`} fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.5" />
    <g className="wx__needle" style={{ transform: `rotate(${Math.min(100, Math.max(0, aqi ?? 0)) * 1.8 - 90}deg)` }}>
      <path d="M24 13.5l2.3 18.5h-4.6Z" fill="currentColor" />
    </g>
    <circle cx="24" cy="32" r="4" fill="currentColor" /><circle cx="23" cy="31" r="1.3" fill="#fff" opacity="0.8" />
  </svg>
);

// картинка пори року вгорі календаря: пагорби, дерева і те, що падає чи літає
const SEASONS = {
  winter: { sky: ["#6fa9d8", "#dcecf8"], far: "#c9dcec", near: ["#ffffff", "#cfe0ee"], crown: "#2f6b52", cap: "#fff" },
  spring: { sky: ["#7cc6f2", "#e9f7e4"], far: "#a9d592", near: ["#9bd36b", "#5da63c"], crown: "#f4a9c4" },
  summer: { sky: ["#3fa4ea", "#cfeefd"], far: "#7fbf5a", near: ["#74bf45", "#38822a"], crown: "#2f8a35" },
  autumn: { sky: ["#8fb1c9", "#fbe6c2"], far: "#d9a95a", near: ["#d8a13a", "#9a6424"], crown: "#d9622b" },
};
const seasonOf = (m) => (m < 2 || m === 11 ? "winter" : m < 5 ? "spring" : m < 8 ? "summer" : "autumn");
export const SeasonScene = ({ month }) => {
  const id = useId().replace(/:/g, "");
  const name = seasonOf(month);
  const s = SEASONS[name];
  const tree = (x, y, k) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x="-1.5" y="-6" width="3" height="8" fill="#6b4a2f" />
      {name === "winter" ? (
        <>
          {[[-6, 11], [-14, 8.5], [-21, 6]].map(([ty, w]) => <g key={ty}><path d={`M0 ${ty - 11}L${w} ${ty}H${-w}Z`} fill={s.crown} /><path d={`M0 ${ty - 11}L${w * 0.5} ${ty - 5.5}Q0 ${ty - 3} ${-w * 0.5} ${ty - 5.5}Z`} fill={s.cap} /></g>)}
        </>
      ) : (
        <>
          <circle cx="0" cy="-16" r="11" fill={s.crown} /><circle cx="-7" cy="-11" r="7" fill={s.crown} /><circle cx="7" cy="-11" r="7" fill={s.crown} />
          <circle cx="-4" cy="-20" r="5.5" fill="#fff" opacity="0.22" />
        </>
      )}
    </g>
  );
  return (
    <svg className="season" viewBox="0 0 292 84" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.sky[0]} /><stop offset="1" stopColor={s.sky[1]} /></linearGradient>
        <linearGradient id={`n${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.near[0]} /><stop offset="1" stopColor={s.near[1]} /></linearGradient>
        <radialGradient id={`u${id}`}><stop offset="0" stopColor="#fffbe0" /><stop offset="0.35" stopColor="#ffe27a" /><stop offset="1" stopColor="#ffd84a" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="292" height="84" fill={`url(#s${id})`} />
      <circle cx="222" cy="26" r={name === "winter" ? 20 : 27} fill={`url(#u${id})`} />
      <g className="season__cloud" fill="#fff" opacity="0.85"><path d="M150 26a6 6 0 0 1 1-12 9 9 0 0 1 17-1 7 7 0 0 1 1 13Z" /><path d="M52 22a5 5 0 0 1 1-10 8 8 0 0 1 15-1 6 6 0 0 1 1 11Z" opacity="0.7" /></g>
      <path d="M0 58Q50 34 110 54T220 48T292 56V84H0Z" fill={s.far} />
      {tree(182, 62, 0.8)}{tree(262, 60, 0.95)}
      <path d="M0 70Q70 52 150 68T292 62V84H0Z" fill={`url(#n${id})`} />
      {tree(236, 74, 1.25)}{tree(116, 72, 1)}
      {name === "summer"
        ? <g className="season__birds" fill="none" stroke="#27465c" strokeWidth="1.3" strokeLinecap="round"><path d="M96 30q4-4 6 0q3-4 6 0" /><path d="M114 22q3-3 5 0q2-3 5 0" /></g>
        : [18, 62, 96, 134, 170, 205, 246, 278].map((x, i) => (
          <g key={x} className="season__fall" style={{ animationDelay: `-${(i * 1.7) % 6}s`, animationDuration: `${5 + (i % 3)}s` }}>
            {name === "winter" ? <circle cx={x} cy="0" r={1.5 + (i % 3) * 0.5} fill="#fff" />
              : <ellipse cx={x} cy="0" rx="2.8" ry="1.6" transform={`rotate(${i * 40} ${x} 0)`} fill={name === "spring" ? "#f7bfd3" : ["#c8401f", "#e8a21c", "#9a5a1c"][i % 3]} />}
          </g>
        ))}
    </svg>
  );
};
