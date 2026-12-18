import { useContext, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ThemeContext } from "./context/ThemeProvider";
import { contacts } from "../helpers/contacts";

// Лист надходить на пошту з contacts.email без власного бекенду.
// За замовчуванням — FormSubmit.co (ключ не потрібен; при першій відправці на пошту
// прийде лист-підтвердження, його треба один раз підтвердити).
// Якщо задати VITE_WEB3FORMS_KEY (web3forms.com) — відправка піде через Web3Forms.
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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_MESSAGE = 3000;
const MIN_FILL_MS = 3000; // людина не заповнить форму швидше, ніж за 3 с — це ознака бота

const ContactForm = () => {
  const { t } = useContext(ThemeContext);
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [errors, setErrors] = useState({});
  const [length, setLength] = useState(0);
  const topic = useLocation().state?.topic;
  const openedAt = useRef(Date.now());
  const formRef = useRef(null);

  const validate = (data) => {
    const e = {};
    if (data.name.trim().length < 2) e.name = t("Form err name");
    if (!EMAIL_RE.test(data.email.trim())) e.email = t("Form err email");
    if (data.message.trim().length < 10) e.message = t("Form err message");
    return e;
  };

  const mailtoHref = () => {
    const f = formRef.current;
    const body = f ? `${f.message.value}\n\n${f.name.value} <${f.email.value}>` : "";
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Повідомлення з сайту")}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (status === "sending") return;
    const form = ev.target;
    const data = Object.fromEntries(new FormData(form));

    // прихована пастка для ботів: людина це поле не бачить і не заповнює
    if (data.website) {
      setStatus("success");
      form.reset();
      return;
    }
    const errs = validate(data);
    setErrors(errs);
    const firstBad = Object.keys(errs)[0];
    if (firstBad) {
      setStatus("idle");
      form[firstBad].focus();
      return;
    }
    if (Date.now() - openedAt.current < MIN_FILL_MS) {
      await new Promise((r) => setTimeout(r, MIN_FILL_MS));
    }

    const payload = {
      name: data.name.trim(),
      email: data.email.trim(),
      message: data.message.trim().slice(0, MAX_MESSAGE),
      subject: "Повідомлення з сайту-портфоліо",
    };
    setStatus("sending");
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = ACCESS_KEY
        ? await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            signal: ctrl.signal,
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ ...payload, access_key: ACCESS_KEY, botcheck: "" }),
          })
        : await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
            method: "POST",
            signal: ctrl.signal,
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ ...payload, _replyto: payload.email, _captcha: "false", _template: "table" }),
          });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false || json.success === "false") throw new Error(json.message || res.status);
      flyEnvelope(form.querySelector(".contact_form__btn"));
      setStatus("success");
      setErrors({});
      setLength(0);
      form.reset();
      openedAt.current = Date.now();
    } catch {
      setStatus("error");
    } finally {
      clearTimeout(timer);
    }
  };

  const clearError = (name) => errors[name] && setErrors((e) => ({ ...e, [name]: undefined }));
  const fieldProps = (name) => ({
    name,
    "aria-invalid": errors[name] ? "true" : undefined,
    "aria-describedby": errors[name] ? `cf-${name}-err` : undefined,
    onInput: () => clearError(name),
  });
  const fieldError = (name) =>
    errors[name] ? (
      <p className="contact_form__hint" id={`cf-${name}-err`}>
        {errors[name]}
      </p>
    ) : null;

  if (status === "success") {
    return (
      <div className="contact_form contact_form--done" role="status">
        <h2 className="contact_form__title">{t("Form success title")}</h2>
        <p className="contact_form__msg">{t("Form success")}</p>
        <button className="contact_form__btn" type="button" onClick={() => setStatus("idle")}>
          {t("Form again")}
        </button>
      </div>
    );
  }

  return (
    <form className="contact_form" ref={formRef} onSubmit={handleSubmit} noValidate>
      <h2 className="contact_form__title">{t("Get in touch")}</h2>
      <label className="contact_form__label" htmlFor="cf-name">{t("Your name")}</label>
      <input id="cf-name" className="contact_form__field" autoComplete="name" maxLength={100} {...fieldProps("name")} />
      {fieldError("name")}
      <label className="contact_form__label" htmlFor="cf-email">{t("Your email")}</label>
      <input id="cf-email" className="contact_form__field" type="email" autoComplete="email" inputMode="email" maxLength={150} {...fieldProps("email")} />
      {fieldError("email")}
      <label className="contact_form__label" htmlFor="cf-message">{t("Message")}</label>
      <textarea
        id="cf-message"
        className="contact_form__field"
        rows="5"
        maxLength={MAX_MESSAGE}
        defaultValue={topic ? `${topic}\n\n` : undefined}
        {...fieldProps("message")}
        onInput={(e) => { setLength(e.target.value.length); clearError("message"); }}
      />
      {fieldError("message")}
      {length > MAX_MESSAGE - 300 && <p className="contact_form__count">{length}/{MAX_MESSAGE}</p>}
      {/* пастка для ботів: приховане від людей і скрінрідерів */}
      <div className="contact_form__trap" aria-hidden="true">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <button className="contact_form__btn" type="submit" disabled={status === "sending"} aria-busy={status === "sending"}>
        {status === "sending" ? t("Sending") : t("Send")}
      </button>
      <div aria-live="polite">
        {status === "error" && (
          <p className="contact_form__msg contact_form__msg--error" role="alert">
            {t("Form error")} <a href={mailtoHref()}>{t("Form error mail")}</a>
          </p>
        )}
      </div>
    </form>
  );
};

export default ContactForm;
