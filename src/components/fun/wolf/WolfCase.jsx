// Корпус «Електроніки ИМ-02»: шорсткий сріблястий метал у світлій пластиковій рамі, опуклі червоні кнопки.
// Дві розкладки: WIDE повторює пропорції справжньої гри, TALL — для телефона (екран на всю ширину, кнопки під ним).
import { memo } from "react";

export const WIDE = {
  w: 1060, h: 606, plate: [16, 21, 1025, 526], lip: 552,
  bezel: [207, 51, 641, 466], slope: 24, line: [244, 85, 576, 382], gapTop: [377, 683], gapBottom: [303, 757],
  title: [530, 93, 30], model: [530, 478, 28], rim: [258, 106, 542, 342], glass: [274, 129, 511, 305], lcd: [286, 141, 486, 287],
  logo: [127, 81, 46], well: 39, cap: 28,
  round: [[126, 384], [126, 486], [931, 384], [931, 485]],
  tri: ["M43 338L90 350L79 370Z", "M42 528L90 512L77 495Z", "M1015 335L968 349L981 369Z", "M1017 526L969 510L980 493Z"],
  modes: [[917, 77], [917, 142], [917, 208]], label: 21, labelDy: 36,
  bell: [993, 68], pins: [[990, 110], [990, 177]], dial: [991, 146],
};
export const TALL = {
  w: 420, h: 640, plate: [9, 11, 402, 592], lip: 612,
  bezel: [16, 122, 388, 285], slope: 13, line: [32, 139, 356, 251], gapTop: [120, 300], gapBottom: [78, 342],
  title: [210, 146, 20], model: [210, 396, 17], rim: [38, 154, 344, 217], glass: [45, 162, 330, 201], lcd: [52, 169, 316, 187],
  logo: [66, 66, 34], well: 46, cap: 34,
  round: [[96, 460], [96, 551], [324, 460], [324, 551]],
  tri: ["M20 426L50 434L43 447Z", "M20 585L50 577L43 564Z", "M400 426L370 434L377 447Z", "M400 585L370 577L377 564Z"],
  modes: [[156, 42], [222, 42], [288, 42]], label: 16, labelDy: 36,
  bell: [366, 30], pins: [[340, 98], [386, 98]], dial: null,
};

const rr = ([x, y, w, h], r) => ({ x, y, width: w, height: h, rx: r });
const SANS = "Helvetica, Arial, 'Liberation Sans', sans-serif";

const ButtonShape = ({ x, y, w, h, r, down }) => (
  <g className={down ? "wbtn is-down" : "wbtn"}>
    <rect className="wbtn__shadow" x={x - w / 2 - 1} y={y - h / 2 + 3} width={w + 2} height={h + 2} rx={r + 1} />
    <g className="wbtn__cap">
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={r} fill="url(#wcSide)" />
      <rect x={x - w / 2 + 2} y={y - h / 2 + 1} width={w - 4} height={h - 5} rx={r - 2} fill="url(#wcCap)" />
      <ellipse cx={x} cy={y + h * 0.27} rx={w * 0.2} ry={h * 0.07} fill="#fff" opacity=".62" filter="url(#wcSoft)" />
      <ellipse cx={x - w * 0.1} cy={y - h * 0.24} rx={w * 0.24} ry={h * 0.1} fill="#ff9a92" opacity=".28" filter="url(#wcSoft)" />
    </g>
  </g>
);

const WolfCase = memo(function WolfCase({ g, noise, ui, down }) {
  const [bx, by, bw, bh] = g.bezel, k = g.slope;
  const [lx, ly, lw, lh] = g.line, lr = g === WIDE ? 13 : 9;
  const [px, py, pw, ph] = g.plate;
  const [ox, oy, or] = g.logo;
  const inner = [bx + k, by + k * 0.6, bw - k * 2, bh - k * 1.7];
  const [ix, iy, iw, ih] = inner;
  const lineW = g === WIDE ? 4 : 2.8;
  return (
    <svg className="im__svg" viewBox={`0 0 ${g.w} ${g.h}`} aria-hidden="true">
      <defs>
        <pattern id="wcNoise" width="130" height="130" patternUnits="userSpaceOnUse">{noise && <image href={noise} width="130" height="130" />}</pattern>
        <linearGradient id="wcFrame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c3c9c9" /><stop offset=".5" stopColor="#bcc3c4" /><stop offset=".9" stopColor="#bac2c2" /><stop offset=".93" stopColor="#ccd2d1" /><stop offset=".985" stopColor="#b5bcbc" /><stop offset="1" stopColor="#8f989a" /></linearGradient>
        <linearGradient id="wcPlate" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stopColor="#b1b2b4" /><stop offset=".45" stopColor="#bcbdbf" /><stop offset="1" stopColor="#c4c5c7" /></linearGradient>
        <linearGradient id="wcInner" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#babbbd" /><stop offset="1" stopColor="#cbccce" /></linearGradient>
        <linearGradient id="wcTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#909194" /><stop offset=".55" stopColor="#a4a5a7" /><stop offset="1" stopColor="#d4d5d6" /></linearGradient>
        <linearGradient id="wcBot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cfd0d1" /><stop offset=".45" stopColor="#eceded" /><stop offset="1" stopColor="#97989a" /></linearGradient>
        <linearGradient id="wcLeft" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8f9092" /><stop offset=".5" stopColor="#b9babb" /><stop offset="1" stopColor="#dcdddd" /></linearGradient>
        <linearGradient id="wcRight" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d2d3d4" /><stop offset=".45" stopColor="#8e8f91" /><stop offset="1" stopColor="#a9aaac" /></linearGradient>
        <linearGradient id="wcRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#aab4bb" /><stop offset=".08" stopColor="#8f9aa2" /><stop offset=".9" stopColor="#a3aeb5" /><stop offset="1" stopColor="#c6ced3" /></linearGradient>
        <radialGradient id="wcCap" cx=".5" cy=".42" r=".62"><stop offset="0" stopColor="#dc3038" /><stop offset=".7" stopColor="#cd222b" /><stop offset="1" stopColor="#b31820" /></radialGradient>
        <linearGradient id="wcSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d4263a" /><stop offset=".6" stopColor="#a3151c" /><stop offset="1" stopColor="#6d0b10" /></linearGradient>
        <linearGradient id="wcWell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#83848a" /><stop offset="1" stopColor="#a2a3a8" /></linearGradient>
        <radialGradient id="wcPin" cx=".5" cy=".7" r=".6"><stop offset="0" stopColor="#744347" /><stop offset="1" stopColor="#3d1f23" /></radialGradient>
        <filter id="wcSoft" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="1.6" /></filter>
        <filter id="wcBlur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" /></filter>
        <clipPath id="wcClip"><rect {...rr(g.plate, 5)} /></clipPath>
        <clipPath id="wcBez"><rect {...rr(g.bezel, 9)} /></clipPath>
      </defs>
      {/* пластикова рама */}
      <rect x="0" y="0" width={g.w} height={g.h} rx={g === WIDE ? 11 : 15} fill="url(#wcFrame)" />
      <rect x="2" y="2" width={g.w - 4} height={g.h - 5} rx={g === WIDE ? 9 : 13} fill="none" stroke="#e3e8e8" strokeWidth="1.6" opacity=".8" />
      <path d={`M4 ${g.lip}H${g.w - 4}`} stroke="#e6ebeb" strokeWidth="2.4" /><path d={`M4 ${g.lip + 3}H${g.w - 4}`} stroke="#8b9496" strokeWidth="1.6" opacity=".7" />
      <rect {...rr([px - 6, py - 7, pw + 12, ph + 14], 9)} fill="none" stroke="#dfe5e5" strokeWidth="1.3" opacity=".8" />
      <rect {...rr([px - 2, py - 2, pw + 4, ph + 4], 6)} fill="#838b8d" />
      {/* металева накладка */}
      <g clipPath="url(#wcClip)">
        <rect {...rr(g.plate, 5)} fill="url(#wcPlate)" />
        <rect {...rr([bx - 3, by - 2, bw + 8, bh + 9], 12)} fill="#5e5f62" opacity=".5" filter="url(#wcBlur)" />
        {/* штампована опукла рамка: чотири скоси */}
        <g clipPath="url(#wcBez)">
          <path d={`M${bx} ${by}H${bx + bw}L${ix + iw} ${iy}H${ix}Z`} fill="url(#wcTop)" />
          <path d={`M${bx} ${by + bh}H${bx + bw}L${ix + iw} ${iy + ih}H${ix}Z`} fill="url(#wcBot)" />
          <path d={`M${bx} ${by}L${ix} ${iy}V${iy + ih}L${bx} ${by + bh}Z`} fill="url(#wcLeft)" />
          <path d={`M${bx + bw} ${by}L${ix + iw} ${iy}V${iy + ih}L${bx + bw} ${by + bh}Z`} fill="url(#wcRight)" />
        </g>
        <rect {...rr([ix - 3, iy - 2, iw + 6, ih + 4], 9)} fill="#c9cacb" filter="url(#wcSoft)" />
        <rect {...rr(inner, 8)} fill="url(#wcInner)" />
        <rect {...rr(g.plate, 5)} fill="url(#wcNoise)" />
      </g>
      {/* друк на металі */}
      <g fill="none" stroke="#111114" strokeWidth={lineW} strokeLinecap="butt">
        <path d={`M${g.gapTop[0]} ${ly}H${lx + lr}Q${lx} ${ly} ${lx} ${ly + lr}V${ly + lh - lr}Q${lx} ${ly + lh} ${lx + lr} ${ly + lh}H${g.gapBottom[0]}`} />
        <path d={`M${g.gapTop[1]} ${ly}H${lx + lw - lr}Q${lx + lw} ${ly} ${lx + lw} ${ly + lr}V${ly + lh - lr}Q${lx + lw} ${ly + lh} ${lx + lw - lr} ${ly + lh}H${g.gapBottom[1]}`} />
      </g>
      <g fontFamily={SANS} fontWeight="700" textAnchor="middle">
        <text x={g.title[0]} y={g.title[1]} fontSize={g.title[2]} letterSpacing={g.title[2] * 0.15} fill="#d42a2c">{ui.caseTitle}</text>
        <text x={g.model[0]} y={g.model[1]} fontSize={g.model[2]} letterSpacing={g.model[2] * 0.15} fill="#101013">{ui.brand} {ui.model}</text>
      </g>
      <g transform={`translate(${ox} ${oy}) scale(${or / 46})`}>
        <path d="M-42.500 -17.600A46 46 0 1 1 -42.500 17.600" fill="none" stroke="#111114" strokeWidth="4" />
        <circle cx="-51" cy="0" r="10" fill="#111114" />
        <path d="M-37 22V-22H-28V5L-15 -22H-6V22H-15V-5L-28 22ZM0 22V-22H10L16 2L22 -22H32V22H23V-6L18 14H14L9 -6V22Z" fill="#111114" />
      </g>
      {g.tri.map((d) => <path key={d} d={d} fill="#0f0f12" stroke="#0f0f12" strokeWidth="1" strokeLinejoin="round" />)}
      <g transform={`translate(${g.bell[0]} ${g.bell[1]}) scale(${g === WIDE ? 1 : 0.8})`} fill="none" stroke="#111114" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-14 6C-6 0 -4 -12 4 -15C12 -17 12 -8 11 1V12M-14 6C-6 7 2 10 11 12M-14 6L-15 9M-9 11L-7 13M-3 13C1 15 6 15 11 12" />
      </g>
      {g.dial && (
        <g transform={`translate(${g.dial[0]} ${g.dial[1]})`} fill="#111114">
          <path d="M0 -20L6 -11L1 0H25V5H0L-3 3L-6 -11Z" />
          {[[-24, 2], [-21, -9], [-13, -16], [13, -16], [22, -9]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.3" />)}
        </g>
      )}
      {!g.dial && <g transform="translate(386 66) scale(.72)" fill="#111114"><path d="M0 -20L6 -11L1 0H20V5H0L-3 3L-6 -11Z" />{[[-24, 2], [-21, -9], [-13, -16], [13, -16], [20, -9]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.3" />)}</g>}
      {/* отвори для скріпки */}
      {g.pins.map(([x, y], i) => (
        <g key={x + y} className={down === `p${i}` ? "wpin is-down" : "wpin"}>
          <circle cx={x} cy={y + 0.8} r="13" fill="#e9eaea" /><circle cx={x} cy={y} r="12.4" fill="#1a1516" />
          <ellipse className="wpin__cap" cx={x} cy={y + 2.6} rx="10.8" ry="9.4" fill="url(#wcPin)" /><circle className="wpin__cap" cx={x} cy={y + 4} r="2.6" fill="#26100f" />
        </g>
      ))}
      {/* кнопки режимів */}
      {g.modes.map(([x, y], i) => (
        <g key={x + y}>
          <rect x={x - 31} y={y - 20} width="62" height="41" rx="20" fill="#eeefef" /><rect x={x - 30} y={y - 20} width="60" height="39" rx="19.500" fill="url(#wcWell)" />
          <ButtonShape x={x} y={y - 1} w={45} h={26} r={11} down={down === `m${i}`} />
          <text x={x} y={y + g.labelDy} fontSize={g.label} textAnchor="middle" className="wclabel">{ui.modes[i]}</text>
        </g>
      ))}
      {/* круглі кнопки */}
      {g.round.map(([x, y], i) => (
        <g key={x + y}>
          <circle cx={x} cy={y + 1} r={g.well + 1} fill="#eeefef" /><circle cx={x} cy={y} r={g.well} fill="url(#wcWell)" />
          <ButtonShape x={x} y={y - 1} w={g.cap * 2} h={g.cap * 2} r={g.cap} down={down === `r${i}`} />
        </g>
      ))}
      {/* рамка скла */}
      <rect {...rr(g.rim, 11)} fill="url(#wcRim)" stroke="#e2e7ea" strokeWidth="1.6" />
      <rect {...rr(g.glass, 3)} fill="#08080a" />
      <path d={`M${g.glass[0]} ${g.glass[1]}H${g.glass[0] + g.glass[2]}`} stroke="#d5dbe0" strokeWidth="1.4" opacity=".7" />
    </svg>
  );
});

export default WolfCase;
