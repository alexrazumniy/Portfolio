import { useEffect, useRef, useState } from "react";

// Число «набігає», коли з'являється на екрані
const CountUp = ({ to, from = 0, duration = 1400 }) => {
  const ref = useRef(null);
  const [val, setVal] = useState(from);
  useEffect(() => {
    const el = ref.current;
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const k = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - k, 3);
        setVal(Math.round(from + (to - from) * eased));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to, from, duration]);
  return <span ref={ref}>{val}</span>;
};

export default CountUp;
