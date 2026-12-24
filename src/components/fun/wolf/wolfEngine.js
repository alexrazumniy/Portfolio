// Правила «Електроніки ИМ-02» без графіки й таймерів: один виклик beat() — один такт гри.
// Яйця рухаються по черзі: за такт зсуваються лише яйця одного жолоба. Жолоби: 0 ЛВ, 1 ЛН, 2 ПВ, 3 ПН.
// Штрафи рахуються половинками: 2 — ціле штрафне очко, 6 — кінець гри.
export const LIMIT = 6;
const STEPS = 5;

export const fresh = (mode, pose = 0) => ({ mode, pose, score: 0, lap: 0, miss: 0, eggs: [[], [], [], []], lane: 3, since: 99, hare: 0, ground: null, dying: false, over: false, slip: false });

// у грі А один жолоб закритий; який саме — залежить від штрафів
export const closedLane = ({ mode, miss }) => {
  if (mode !== "A") return -1;
  if (miss === 0) return 1;
  if (miss <= 2) return 3;
  if (miss <= 4) return 0;
  return 2;
};

// тривалість такту, мс: темп росте протягом сотні й трохи спадає на початку наступної
export const beatMs = ({ mode, score, lap, ground }) => {
  if (ground) return ground.step < 0 ? 110 : 230;
  if (!mode) return 300;
  const hundred = Math.floor(score / 100);
  const from = 300 - hundred * 9, to = 175 - hundred * 6;
  return Math.max(95, (from + (to - from) * ((score % 100) / 100)) * (mode === "B" ? 0.94 : 1) * 0.88 ** lap);
};

// найменша відстань між яйцями в тактах: спершу одне за одним, далі щільніше
const gap = ({ mode, score }) => {
  if (!mode) return 7;
  return Math.max(3, (mode === "B" ? 9 : 10) - Math.floor((score % 100) / 14) - Math.floor(score / 200));
};

// повертає [новий стан, подія]: "catch" | "miss" | "half" | "crack" | "over" | "clear" | "lap" | "run" | "tick" | null
export const beat = (st, rnd = Math.random) => {
  if (st.over) return [st, null];
  if (st.ground) {
    const step = st.ground.step + 1;
    const landed = step === 0;
    const event = landed ? (st.dying ? "over" : "crack") : st.ground.chick && step > 0 && step <= 3 ? "run" : null;
    return [{ ...st, ground: step > 3 ? null : { ...st.ground, step }, over: st.dying && landed }, event];
  }
  const s = { ...st, lane: (st.lane + 1) % 4, since: st.since + 1, eggs: st.eggs.slice() };
  const c = s.lane;
  let event = s.eggs[c].length ? "tick" : null;
  s.eggs[c] = s.eggs[c].map((k) => k + 1);
  if (s.mode) s.hare = s.hare > 0 ? s.hare - 1 : (rnd() < 1 / 110 ? 28 + Math.floor(rnd() * 28) : 0);

  // у режимі годинника вовк ловить сам, але інколи не встигає
  if (!s.mode) {
    let far = -1;
    s.eggs.forEach((row, i) => row.forEach((k) => { if (k > far) { far = k; if (!s.slip) s.pose = i; } }));
  }

  if (s.eggs[c].includes(STEPS)) {
    s.eggs[c] = s.eggs[c].filter((k) => k < STEPS);
    if (s.pose === c) {
      event = "catch";
      if (s.mode) {
        s.score += 1;
        if (s.score > 999) { s.score = 0; s.lap += 1; event = "lap"; }
        else if ((s.score === 200 || s.score === 500) && s.miss) { s.miss = 0; event = "clear"; }
      }
    } else {
      const chick = s.hare > 0;
      event = chick ? "half" : "miss";
      // step < 0: яйце летить униз, 0: розбилося, далі біжить курча
      s.ground = { side: c < 2 ? 0 : 1, lane: c, chick, step: -3 };
      s.slip = false;
      if (s.mode) {
        s.miss = Math.min(LIMIT, s.miss + (chick ? 1 : 2));
        if (s.miss >= LIMIT) s.dying = true;
      }
      return [s, event];
    }
  }

  if (c !== closedLane(s) && s.since >= gap(s) && !s.eggs[c].includes(0) && rnd() < 0.55) {
    s.eggs[c] = [...s.eggs[c], 0];
    s.since = 0;
    if (!s.mode) s.slip = rnd() < 0.07;
    event = event || "tick";
  }
  return [s, event];
};
