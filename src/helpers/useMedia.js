import { useEffect, useState } from "react";

// чи підходить зараз екран під медіазапит; сам оновлюється при повороті телефона
export const useMedia = (query) => {
  const [on, setOn] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const upd = () => setOn(mq.matches);
    upd();
    mq.addEventListener("change", upd);
    return () => mq.removeEventListener("change", upd);
  }, [query]);
  return on;
};
