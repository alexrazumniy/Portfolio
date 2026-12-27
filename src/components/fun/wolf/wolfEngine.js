// Правила «Електроніки ИМ-02» без графіки й таймерів: один виклик beat() — один такт гри.
// Яйця рухаються по черзі: за такт зсуваються лише яйця одного жолоба. Жолоби: 0 ЛВ, 1 ЛН, 2 ПВ, 3 ПН.
// Черга жолобів, темп, кількість яєць і кінець гри — за описом алгоритму Game & Watch EG-26 / MC-25,
// з яких скопійовано ИМ-02: https://www.septimus.sk/p1/EggAlgorithm.pdf
// Штрафи рахуються половинками: 2 — ціле штрафне очко, 6 — кінець гри.
export const LIMIT = 6;
const STEPS = 5;
const NEXT = [2, 3, 1, 0]; // ЛВ → ПВ → ЛН → ПН → ЛВ
const empty = () => [[], [], [], []];

export const fresh = (mode, pose = 0) => ({ mode, pose, score: 0, lap: 0, miss: 0, eggs: empty(), wait: START[mode] || 31, clear: null, last: -1, idle: 0, lane: Math.floor(Math.random() * 4), since: 99, hare: 0, ground: null, dying: false, over: false, slip: false });

// у грі А один жолоб закритий; який саме — залежить від штрафів
export const closedLane = ({ mode, miss }) => {
  if (mode !== "A") return -1;
  if (miss === 0) return 1;
  if (miss <= 2) return 3;
  if (miss <= 4) return 0;
  return 2;
};

// темп: чим менше wait, тим швидше. Кожен десяток очок — швидше, кожна нова сотня (крім дев'ятої) — трохи повільніше
const START = { A: 31, B: 25 };
const nextWait = (wait, score) => {
  if (score % 100 === 0) return score === 900 ? wait : wait + 7;
  return score % 10 === 0 ? Math.max(6, wait - 1) : wait;
};
export const beatMs = ({ mode, wait, ground, clear }) => {
  if (clear) return 170;
  if (ground) return ground.step < 0 ? 110 : 230;
  return mode ? 60 + wait * 8 : 300;
};

// скільки яєць може котитися водночас: залежить від суми цифр сотень і десятків
const maxEggs = ({ mode, score }) => {
  if (!mode) return 3;
  const big = Math.floor(score / 100) + Math.floor(score / 10) % 10;
  const row = [[17, 12], [14, 9], [11, 7], [9, 5], [5, 4], [1, 3]].find(([from]) => big >= from);
  if (row) return row[1];
  return score >= 5 ? 2 : 1;
};

// повертає [новий стан, подія]: "catch" | "miss" | "half" | "crack" | "over" | "clear" | "lap" | "run" | "tick" | null
export const beat = (st, rnd = Math.random) => {
  if (st.over) return [st, null];
  // скидання штрафів: курчата блимають і зникають
  if (st.clear) {
    const left = st.clear.left - 1;
    return [{ ...st, clear: left > 0 ? { ...st.clear, left } : null }, null];
  }
  if (st.ground) {
    const step = st.ground.step + 1;
    const landed = step === 0;
    const event = landed ? (st.dying ? "over" : "crack") : st.ground.chick && step > 0 && step <= 3 ? "run" : null;
    return [{ ...st, ground: step > 3 ? null : { ...st.ground, step }, over: st.dying && step > 3 }, event];
  }
  const s = { ...st, lane: NEXT[st.lane], since: st.since + 1, eggs: st.eggs.slice() };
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
        else if (s.score === 200 || s.score === 500) {
          if (s.miss) s.clear = { miss: s.miss, left: 8 };
          s.miss = 0;
          event = "clear";
        }
        s.wait = nextWait(s.wait, s.score);
      }
    } else {
      const chick = s.hare > 0;
      event = chick ? "half" : "miss";
      // step < 0: яйце летить униз, 0: розбилося, далі біжить курча
      s.ground = { side: c < 2 ? 0 : 1, lane: c, chick, step: -3 };
      s.slip = false;
      s.eggs = empty(); // після розбитого яйця жолоби порожніють
      if (s.mode) {
        s.miss = Math.min(LIMIT, s.miss + (chick ? 1 : 2));
        if (s.miss >= LIMIT) s.dying = true;
      }
      return [s, event];
    }
  }

  const total = s.eggs.reduce((n, row) => n + row.length, 0);
  // на порожньому екрані нове яйце випадає з іншого жолоба, ніж попереднє, і не пізніше ніж за коло
  const lucky = total ? rnd() < 0.4 : c !== s.last && (s.idle >= 4 || rnd() < 0.4);
  s.idle = total ? 0 : s.idle + 1;
  if (c !== closedLane(s) && s.since >= 2 && !s.eggs[c].includes(0) && total < maxEggs(s) && lucky) {
    s.eggs[c] = [...s.eggs[c], 0];
    s.since = 0;
    s.last = c;
    s.idle = 0;
    if (!s.mode) s.slip = rnd() < 0.07;
    event = event || "tick";
  }
  return [s, event];
};
