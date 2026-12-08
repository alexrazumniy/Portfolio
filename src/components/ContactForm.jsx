import { useContext, useState } from "react";
import { ThemeContext } from "./context/ThemeProvider";
import { contacts } from "../helpers/contacts";

// Форма працює через Web3Forms (безкоштовно, без бекенду).
// Отримайте ключ на https://web3forms.com і додайте його у файл .env
// (або в секрети GitHub для деплою):
//   VITE_WEB3FORMS_KEY=ваш_ключ
// Без ключа форма відкриває поштовий клієнт з готовим листом.
const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY;
const CONTACT_EMAIL = contacts.email;

const ContactForm = () => {
  const { t } = useContext(ThemeContext);
  const [status, setStatus] = useState("idle");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = Object.fromEntries(new FormData(form));

    if (!ACCESS_KEY) {
      if (!CONTACT_EMAIL) {
        setStatus("error");
        return;
      }
      const subject = encodeURIComponent(`Повідомлення з сайту від ${data.name}`);
      const body = encodeURIComponent(`${data.message}\n\n${data.name} <${data.email}>`);
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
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
      <textarea className="contact_form__field" name="message" rows="5" placeholder={t("Message")} required />
      <button className="contact_form__btn" type="submit" disabled={status === "sending"}>
        {status === "sending" ? t("Sending") : t("Send")}
      </button>
      {status === "success" && <p className="contact_form__msg">{t("Form success")}</p>}
      {status === "error" && <p className="contact_form__msg contact_form__msg--error">{t("Form error")}</p>}
    </form>
  );
};

export default ContactForm;
