import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import OldDoorSvg from "./OldDoorSvg";
import { playOldDoor } from "../utils/sound";

// Дверцята-кнопка: зі скрипом відчиняються й ведуть на сторінку (to) або назад (back)
const DoorLink = ({ to = "/", back = false, uid, label, className = "", children, title }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const go = (e) => {
    e.preventDefault();
    if (open) return;
    playOldDoor();
    setOpen(true);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(() => {
      setOpen(false);
      // назад — лише в межах сайту; якщо сторінку відкрили напряму, ставимо to на її місце,
      // щоб наступний «вихід» не повернув сюди ж
      if (back && window.history.state?.idx > 0) navigate(-1); else navigate(to, { replace: back });
    }, reduce ? 0 : 750);
  };
  return (
    <a href={`#${to}`} className={`doorlink ${className}${open ? " is-opening" : ""}`} onClick={go} title={title} aria-label={title}>
      <OldDoorSvg uid={uid} label={label} open={open} />
      {children}
    </a>
  );
};

export default DoorLink;
