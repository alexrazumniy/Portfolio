import { useContext, useState } from "react";
import { useLocation } from "react-router-dom";
import { ThemeContext } from "./context/ThemeProvider";
import { contacts } from "../helpers/contacts";

// Форма працює через Web3Forms (безкоштовно, без бекенду).
// Отримайте ключ на https://web3forms.com і додайте його у файл .env
// (або в секрети GitHub для деплою):
//   VITE_WEB3FORMS_KEY=ваш_ключ
// Без ключа форма відкриває поштовий клієнт з готовим листом.
const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY;
const CONTACT_EMAIL = contacts.email;

// Конверт за 1 с летить від кнопки прямо в пункт меню «Зв'яжіться», зменшуючись.
const flyEnvelope = (fromEl) => {
  if (!fromEl || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target =
    document.querySelector('.nav-list a[href$="contact_me"]') ||
    document.querySelector('.side_menu a[href$="contact_me"]');
  if (!target) return;
  const a = fromEl.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = 56;
  const env = document.createElement("div");
  env.className = "fly_envelope";
  env.innerHTML =
    '<svg viewBox="0 0 64 44" width="56" height="38" aria-hidden="true"><rect x="2" y="2" width="60" height="40" rx="6" fill="#fffdf5" stroke="#5fbf7a" stroke-width="3"/><path d="M4 6l28 20L60 6" fill="none" stroke="#5fbf7a" stroke-width="3" stroke-linejoin="round"/></svg>';
  const x0 = a.left + a.width / 2 - size / 2;
  const y0 = a.top + a.height / 2 - size / 2;
  const dx = b.left + b.width / 2 - (x0 + size / 2);
  const dy = b.top + b.height / 2 - (y0 + size / 2);
  Object.assign(env.style, { left: `${x0}px`, top: `${y0}px`, width: `${size}px`, height: `${size}px` });
  document.body.appendChild(env);
  const anim = env.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.15)`, opacity: 0.3 },
    ],
    { duration: 1000, easing: "cubic-bezier(0.45, 0, 0.25, 1)", fill: "forwards" }
  );
  anim.onfinish = () => {
    env.remove();
    target.classList.add("got-mail");
    setTimeout(() => target.classList.remove("got-mail"), 700);
  };
};

const ContactForm = () => {
  const { t } = useContext(ThemeContext);
  const [status, setStatus] = useState("idle");
  const topic = useLocation().state?.topic;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = Object.fromEntries(new FormData(form));
    flyEnvelope(form.querySelector(".contact_form__btn"));

    if (!ACCESS_KEY) {
      if (!CONTACT_EMAIL) {
        setStatus("error");
        return;
      }
      const subject = encodeURIComponent(`Повідомлення з сайту від ${data.name}`);
      const body = encodeURIComponent(`${data.message}\n\n${data.name} <${data.email}>`);
      setTimeout(() => {
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      }, 1000);
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, access_key: ACCESS_KEY, subject: "Повідомлення з сайту-портфоліо" }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  };

  return (
    <form className="contact_form" onSubmit={handleSubmit}>
      <h2 className="contact_form__title">{t("Get in touch")}</h2>
      <input className="contact_form__field" name="name" placeholder={t("Your name")} required />
      <input className="contact_form__field" name="email" type="email" placeholder={t("Your email")} required />
      <textarea className="contact_form__field" name="message" rows="5" placeholder={t("Message")} defaultValue={topic ? `${topic}\n\n` : undefined} required />
      <button className="contact_form__btn" type="submit" disabled={status === "sending"}>
        {status === "sending" ? t("Sending") : t("Send")}
      </button>
      {status === "success" && <p className="contact_form__msg">{t("Form success")}</p>}
      {status === "error" && <p className="contact_form__msg contact_form__msg--error">{t("Form error")}</p>}
    </form>
  );
};

export default ContactForm;
