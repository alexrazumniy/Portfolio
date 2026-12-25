import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import { localize } from "../../helpers/localize";
import {
  SOON_DAYS, WARN_DAYS, WARN_SHARE,
  addDays, dashboardText, dayWords, daysBetween, deadlines, permits, pollutants, sites, startOfToday, wastes,
} from "../../helpers/dashboardDemo";

const LOCALES = { ua: "uk-UA", en: "en-GB", ru: "ru-RU" };
const sum = (list) => list.reduce((a, b) => a + b, 0);

// позначка стану: значок і слова, а не лише колір
const Status = ({ level, children }) => (
  <span className={`dash_status dash_status--${level}`}>
    <svg viewBox="0 0 16 16" aria-hidden="true">
      {level === "ok"
        ? <><circle cx="8" cy="8" r="7" /><path d="M4.8 8.3l2.2 2.2 4.2-4.6" /></>
        : <><path className="dash_status__shape" d="M8 1.4L15.2 14.4H.8z" /><path d="M8 6v4M8 12.1v.2" /></>}
    </svg>
    {children}
  </span>
);

const niceMax = (value) => {
  const step = [0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1].find((s) => s * 4 >= value) || value / 4;
  return step * 4;
};

// Стовпчики за останні 12 повних місяців; значення — при наведенні, з клавіатури або в таблиці
const MonthChart = ({ rows, fmt, label, unit, tx }) => {
  const [active, setActive] = useState(null);
  const max = niceMax(Math.max(...rows.map((r) => r.value)));
  const shown = active === null ? null : rows[active];
  return (
    <>
      <div className="dash_chart" role="group" aria-label={label} onPointerLeave={() => setActive(null)}>
        <div className="dash_chart__grid" aria-hidden="true">
          {[4, 3, 2, 1, 0].map((i) => <span key={i}><i>{fmt((max * i) / 4, 2)}</i></span>)}
        </div>
        <div className="dash_chart__cols">
          {rows.map((r, i) => (
            <button
              type="button"
              key={r.long}
              className={`dash_chart__col${active === i ? " dash_chart__col--active" : ""}`}
              aria-label={`${r.long}: ${fmt(r.value, 2)} ${unit}`}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(i)}
            >
              <span className="dash_chart__plot"><i style={{ height: `${(r.value / max) * 100}%` }} /></span>
              <small>{r.short}</small>
            </button>
          ))}
          {shown && (
            <div className="dash_chart__tip" style={{ left: `clamp(56px, ${((active + 0.5) / rows.length) * 100}%, calc(100% - 56px))` }}>
              <b>{fmt(shown.value, 2)} {unit}</b>
              <span>{shown.long}</span>
            </div>
          )}
        </div>
      </div>
      <details className="dash_table">
        <summary>{tx.table}</summary>
        <table>
          <thead><tr><th scope="col">{tx.month}</th><th scope="col">{tx.tons}</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.long}><td>{r.long}</td><td>{fmt(r.value, 2)}</td></tr>)}</tbody>
        </table>
      </details>
    </>
  );
};

// Демо дашборда для підприємства. Вхід — у кабінеті вебінструментів (servicesDoors.jsx, поле demo).
const Dashboard = () => {
  const { language } = useContext(ThemeContext);
  const lng = LOCALES[(language || "ua").slice(0, 2)] ? language.slice(0, 2) : "ua";
  const locale = LOCALES[lng];
  const tx = dashboardText[lng];
  const name = (item) => localize(item.name, lng);

  const [site, setSite] = useState("all");
  const [picked, setPicked] = useState("voc");

  const today = startOfToday();
  const fmt = (n, digits = 1) => n.toLocaleString(locale, { maximumFractionDigits: digits });
  const fmtDate = (d) => d.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });
  const plural = new Intl.PluralRules(locale);
  const days = (n) => `${fmt(n, 0)} ${dayWords[lng][plural.select(n)] || dayWords[lng].other}`;

  // документи без майданчика (site: null) стосуються всього підприємства, тож видні завжди
  const here = (item) => site === "all" || !item.site || item.site === site;
  const slices = (bySite) => Object.entries(bySite).filter(([id]) => site === "all" || id === site).map(([, v]) => v);

  const permitRows = permits.filter(here);
  const reportRows = deadlines(today).filter(here).map((r) => ({ ...r, left: daysBetween(today, r.date) }));
  const emissionRows = pollutants
    .map((p) => {
      const parts = slices(p.bySite);
      const total = sum(parts.map((s) => sum(s.months)));
      const limit = sum(parts.map((s) => s.limit));
      return { ...p, parts, total, limit, share: total / limit };
    })
    .filter((p) => p.parts.length);
  const wasteRows = wastes
    .map((w) => ({ ...w, total: sum(slices(w.bySite)) }))
    .filter((w) => w.total > 0)
    .sort((a, b) => b.total - a.total);
  const wasteMax = Math.max(...wasteRows.map((w) => w.total));

  const peak = emissionRows.reduce((a, b) => (b.share > a.share ? b : a));
  const current = emissionRows.find((p) => p.id === picked) || peak;
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth() - 12 + i, 1, 12);
    return {
      short: d.toLocaleDateString(locale, { month: "short" }).replace(".", ""),
      long: d.toLocaleDateString(locale, { month: "long", year: "numeric" }),
      value: sum(current.parts.map((s) => s.months[d.getMonth()])),
    };
  });

  const attention = [
    ...reportRows.filter((r) => r.left <= SOON_DAYS).map((r) => ({ id: r.id, what: name(r), note: fmtDate(r.date), mark: days(r.left), order: r.left })),
    ...permitRows.filter((p) => p.left <= WARN_DAYS).map((p) => ({ id: p.id, what: tx.aPermit, note: name(p), mark: days(p.left), order: p.left })),
    ...emissionRows.filter((p) => p.share >= WARN_SHARE).map((p) => ({ id: p.id, what: tx.aLimit, note: name(p), mark: `${fmt(p.share * 100, 0)} %`, order: 1000 })),
  ].sort((a, b) => a.order - b.order);

  const limitStatus = (share) => (share > 1 ? ["warn", tx.over] : share >= WARN_SHARE ? ["warn", tx.near] : ["ok", tx.fine]);

  return (
    <main className="dash">
      {/* /services веде до дверей; відкритий кабінет там пам'ятається */}
      <Link to="/services" className="dash__back">← {tx.back}</Link>
      <header className="dash__head">
        <span className="eco_page__eyebrow">{tx.badge}</span>
        <h1 className="dash__title">{tx.title}</h1>
        <p className="dash__intro">{tx.intro}</p>
      </header>

      <div className="dash__bar">
        <b className="dash__company">{tx.company}</b>
        <div className="dash__filters" role="group" aria-label={tx.site}>
          {[{ id: "all", name: tx.all }, ...sites].map((s) => (
            <button
              type="button"
              key={s.id}
              className={`map_filter${site === s.id ? " map_filter--active" : ""}`}
              aria-pressed={site === s.id}
              onClick={() => setSite(s.id)}
            >
              {name(s)}
            </button>
          ))}
        </div>
      </div>

      <dl className="dash__tiles">
        <div><dt>{tx.kAttention}</dt><dd>{attention.length}</dd></div>
        <div><dt>{tx.kPermits}</dt><dd>{permitRows.filter((p) => p.left > 0).length} <small>{tx.of} {permitRows.length}</small></dd></div>
        <div><dt>{tx.kPeak}</dt><dd>{fmt(peak.share * 100, 0)} % <small>{name(peak)}</small></dd></div>
        <div><dt>{tx.kWaste}</dt><dd>{fmt(sum(wasteRows.map((w) => w.total)))} <small>{tx.t}</small></dd></div>
      </dl>

      <div className="dash__grid">
        <section className="dash_card dash_card--wide">
          <h2>{tx.attention}</h2>
          {attention.length === 0 ? <p className="dash_card__calm"><Status level="ok">{tx.calm}</Status></p> : (
            <ul className="dash_todo">
              {attention.map((a) => (
                <li key={a.id}>
                  <Status level="warn"><b>{a.mark}</b></Status>
                  <span>{a.what}<small>{a.note}</small></span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="dash_card">
          <h2>{tx.permits}</h2>
          <ul className="dash_rows">
            {permitRows.map((p) => {
              const soon = p.left <= WARN_DAYS;
              return (
                <li key={p.id}>
                  <div className="dash_rows__top"><span>{name(p)}</span><b>{days(p.left)}</b></div>
                  <div className={`dash_meter${soon ? " dash_meter--warn" : ""}`}><i style={{ width: `${Math.max(1.5, (p.left / (p.term * 365)) * 100)}%` }} /></div>
                  <div className="dash_rows__sub">
                    <Status level={soon ? "warn" : "ok"}>{soon ? tx.soon : tx.ok}</Status>
                    <span>{tx.until} {fmtDate(addDays(today, p.left))}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="dash_card">
          <h2>{tx.reports}</h2>
          <ol className="dash_dates">
            {reportRows.map((r) => (
              <li key={r.id}>
                <time dateTime={`${r.date.getFullYear()}-${String(r.date.getMonth() + 1).padStart(2, "0")}-${String(r.date.getDate()).padStart(2, "0")}`}>
                  <b>{r.date.getDate()}</b>{r.date.toLocaleDateString(locale, { month: "short" }).replace(".", "")}
                </time>
                <span>{name(r)}</span>
                <small>{days(r.left)}</small>
              </li>
            ))}
          </ol>
        </section>

        <section className="dash_card dash_card--wide dash_emissions">
          <div>
            <h2>{tx.emissions}</h2>
            {emissionRows.length > 1 && <p className="dash_card__hint">{tx.emissionsHint}</p>}
            <div className="dash_pick">
              {emissionRows.map((p) => {
                const [level, word] = limitStatus(p.share);
                return (
                  <button type="button" key={p.id} aria-pressed={p.id === current.id} onClick={() => setPicked(p.id)}>
                    <span className="dash_rows__top"><span>{name(p)}</span><b>{fmt(p.share * 100, 0)} %</b></span>
                    <span className={`dash_meter${level === "warn" ? " dash_meter--warn" : ""}`}><i style={{ width: `${Math.min(100, p.share * 100)}%` }} /></span>
                    <span className="dash_rows__sub">
                      <Status level={level}>{word}</Status>
                      <span>{fmt(p.total, 2)} {tx.t}, {tx.limit} {fmt(p.limit)} {tx.t}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <h3>{name(current)} {tx.monthly}</h3>
            <MonthChart key={`${current.id}-${site}`} rows={months} fmt={fmt} label={`${name(current)} ${tx.monthly}`} unit={tx.t} tx={tx} />
          </div>
        </section>

        <section className="dash_card dash_card--wide">
          <h2>{tx.waste}</h2>
          <ul className="dash_bars">
            {wasteRows.map((w) => (
              <li key={w.id}>
                <span>{name(w)}{w.hazardous && <small>{tx.hazardous}</small>}</span>
                <span className="dash_bars__track"><i style={{ width: `calc((100% - 52px) * ${w.total / wasteMax})` }} /><b>{fmt(w.total)}</b></span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="dash__cta">
        <h2>{tx.ctaTitle}</h2>
        <p>{tx.ctaText}</p>
        <Link to="/contact_me" className="dash__cta-btn">{tx.cta}</Link>
      </section>
    </main>
  );
};

export default Dashboard;
