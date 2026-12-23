import { useContext, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";

// «Моє IT минуле»: крихітний годинник із зозулею збоку екрана.
// Зозуля вистрибує час від часу; клік відкриває сторінку «Моє IT минуле».
// Шишки-гирі — ялинові, луски розташовані спіраллю (кут 137,5°), як у справжніх.

const TEXT = {
  ua: { label: "Моє IT минуле", open: "Відкрити «Моє IT минуле»" },
  ru: { label: "Моё IT прошлое", open: "Открыть «Моё IT прошлое»" },
  en: { label: "My IT past", open: "Open “My IT past”" },
};

// Ялинова шишка: N лусок за золотим кутом, малюємо від задніх до передніх
const buildCone = (L = 36) => {
  const N = 150, R = L * 0.21, sw = L * 0.17, sh = L * 0.15;
  const pts = [];
  for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N, a = i * 2.399963;
    const p = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.7) * (1 - 0.2 * t);
    pts.push({ x: Math.sin(a) * R * p, y: t * L, z: Math.cos(a) });
  }
  pts.sort((a, b) => a.z - b.z);
  return pts.filter((p) => p.z >= -0.35).map((p, i) => {
    const sx = sw * (0.55 + 0.45 * Math.abs(p.z));
    const d = `M${p.x - sx / 2} ${p.y} Q${p.x} ${p.y - sh * 0.3} ${p.x + sx / 2} ${p.y} Q${p.x + sx * 0.6} ${p.y + sh * 0.8} ${p.x} ${p.y + sh * 1.25} Q${p.x - sx * 0.6} ${p.y + sh * 0.8} ${p.x - sx / 2} ${p.y}Z`;
    const fill = p.z > 0.4 ? "#b98448" : p.z > 0 ? "#8a5a2c" : "#4f2f14";
    return <path key={i} d={d} fill={fill} stroke="#2e1a0a" strokeWidth={L * 0.006} strokeLinejoin="round" />;
  });
};

const Cone = ({ x, y, className, cones }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className={className}>
      <path d="M0 -26 V-3" stroke="#8a6d1c" strokeWidth="1" />
      <circle cx="0" cy="-27" r="2" fill="none" stroke="#8a6d1c" strokeWidth="1" />
      {cones}
    </g>
  </g>
);

const Clock = () => {
  const cones = useMemo(() => buildCone(), []);
  return (
    <svg className="cuckoo__svg" viewBox="0 0 100 200" aria-hidden="true">
      <defs>
        <radialGradient id="cuckooGlow"><stop offset="0" stopColor="#ffd877" stopOpacity=".9" /><stop offset="1" stopColor="#ffd877" stopOpacity="0" /></radialGradient>
        <linearGradient id="cuckooWood" x1="0" x2="1"><stop offset="0" stopColor="#b88246" /><stop offset="1" stopColor="#8a5e2d" /></linearGradient>
      </defs>
      <circle className="cuckoo__glow" cx="50" cy="42" r="44" fill="url(#cuckooGlow)" />
      <path d="M12 36 L50 4 L88 36Z" fill="#6e4a22" stroke="#46301b" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="18" y="36" width="64" height="56" rx="3" fill="url(#cuckooWood)" stroke="#46301b" strokeWidth="1.5" />
      <rect x="39" y="14" width="22" height="19" rx="2" fill="#2a1a0a" />
      <g className="cuckoo__bird">
        <ellipse cx="50" cy="27" rx="6" ry="5" fill="#c9d86a" />
        <circle cx="54" cy="22" r="3.2" fill="#c9d86a" /><path d="M56.5 21.5 L61 22.6 L56.5 23.8Z" fill="#e0773a" /><circle cx="54.6" cy="21.4" r=".7" fill="#222" />
      </g>
      <g className="cuckoo__door"><rect x="39" y="14" width="22" height="19" rx="2" fill="#a3703a" stroke="#46301b" /><circle cx="57" cy="24" r="1.2" fill="#e0c46a" /></g>
      <circle cx="50" cy="64" r="17" fill="#f4ecc8" stroke="#46301b" strokeWidth="1.5" />
      {[0, 1, 2, 3].map((i) => <path key={i} d="M50 49.5 V52" stroke="#3a2a10" strokeWidth="1" transform={`rotate(${i * 90} 50 64)`} />)}
      <path d="M50 64 V53 M50 64 L59 68" stroke="#3a2a10" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M32 92 V113 M68 92 V123" stroke="#8a6d1c" strokeWidth="1" />
      <g className="cuckoo__pendulum"><path d="M50 92 V126" stroke="#8a6d1c" strokeWidth="1.2" /><circle cx="50" cy="130" r="6" fill="#e0b93a" stroke="#8a6d1c" /></g>
      <Cone x={32} y={140} className="cuckoo__cone cuckoo__cone--a" cones={cones} />
      <Cone x={68} y={150} className="cuckoo__cone cuckoo__cone--b" cones={cones} />
    </svg>
  );
};

const CuckooClock = () => {
  const { language } = useContext(ThemeContext);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const tx = TEXT[(language || "ua").slice(0, 2)] || TEXT.ua;
  const [show, setShow] = useState(false);
  useEffect(() => { const a = setTimeout(() => setShow(true), 1800); return () => clearTimeout(a); }, []);
  // на самій сторінці «Моє IT минуле» годинник не потрібен
  if (pathname === "/portfolio") return null;
  return (
    <a href="#/portfolio" className={`cuckoo${show ? " cuckoo--in" : ""}`} aria-label={tx.open} title={tx.label}
      tabIndex={show ? 0 : -1}
      onClick={(e) => { e.preventDefault(); navigate("/portfolio"); }}>
      <span className="cuckoo__plate">{tx.label}</span>
      <Clock />
    </a>
  );
};

export default CuckooClock;
