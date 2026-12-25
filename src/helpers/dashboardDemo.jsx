// Вигадані дані для демо-дашборда (сторінка #/dashboard). Жодного справжнього підприємства тут немає.
// Строки рахуються від сьогоднішнього дня, тому демо не застаріває. Тексти — ua / en / ru.

export const WARN_DAYS = 90; // дозвіл: коли час готувати нові документи
export const WARN_SHARE = 0.85; // викиди: з якої частки ліміту попереджати
export const SOON_DAYS = 30; // звіти й вимірювання: коли показувати в нагадуваннях

export const sites = [
  { id: "boiler", name: { ua: "Котельня", en: "Boiler house", ru: "Котельная" } },
  { id: "paint", name: { ua: "Дільниця фарбування", en: "Paint shop", ru: "Участок покраски" } },
  { id: "store", name: { ua: "Склад сировини", en: "Raw materials store", ru: "Склад сырья" } },
];

// викиди, т за кожен місяць від січня до грудня; limit — т на рік
export const pollutants = [
  {
    id: "nox",
    name: { ua: "Оксиди азоту", en: "Nitrogen oxides", ru: "Оксиды азота" },
    bySite: { boiler: { limit: 5.2, months: [0.62, 0.58, 0.47, 0.25, 0.08, 0.07, 0.07, 0.07, 0.1, 0.28, 0.46, 0.58] } },
  },
  {
    id: "co",
    name: { ua: "Оксид вуглецю", en: "Carbon monoxide", ru: "Оксид углерода" },
    bySite: { boiler: { limit: 7.6, months: [0.81, 0.77, 0.6, 0.33, 0.11, 0.09, 0.09, 0.09, 0.14, 0.36, 0.61, 0.75] } },
  },
  {
    id: "voc",
    name: { ua: "Леткі органічні сполуки", en: "Volatile organic compounds", ru: "Летучие органические соединения" },
    bySite: { paint: { limit: 3.1, months: [0.2, 0.21, 0.24, 0.25, 0.26, 0.24, 0.22, 0.2, 0.25, 0.27, 0.26, 0.24] } },
  },
  {
    id: "dust",
    name: { ua: "Пил", en: "Dust", ru: "Пыль" },
    bySite: {
      paint: { limit: 0.9, months: [0.03, 0.03, 0.04, 0.04, 0.04, 0.04, 0.03, 0.03, 0.04, 0.04, 0.04, 0.03] },
      store: { limit: 1.8, months: [0.05, 0.05, 0.07, 0.09, 0.1, 0.1, 0.11, 0.11, 0.09, 0.08, 0.06, 0.05] },
    },
  },
];

// left — скільки днів лишилося, term — на скільки років видано
export const permits = [
  { id: "air-boiler", site: "boiler", left: 68, term: 10, name: { ua: "Дозвіл на викиди: котельня", en: "Emission permit: boiler house", ru: "Разрешение на выбросы: котельная" } },
  { id: "water", site: null, left: 236, term: 5, name: { ua: "Дозвіл на спецводокористування", en: "Special water use permit", ru: "Разрешение на спецводопользование" } },
  { id: "air-store", site: "store", left: 1174, term: 10, name: { ua: "Дозвіл на викиди: склад", en: "Emission permit: store", ru: "Разрешение на выбросы: склад" } },
  { id: "air-paint", site: "paint", left: 2315, term: 10, name: { ua: "Дозвіл на викиди: фарбування", en: "Emission permit: paint shop", ru: "Разрешение на выбросы: покраска" } },
];

export const wastes = [
  { id: "metal", name: { ua: "Металобрухт", en: "Scrap metal", ru: "Металлолом" }, bySite: { boiler: 1.6, store: 12.8 } },
  { id: "pack", name: { ua: "Картон і плівка", en: "Cardboard and film", ru: "Картон и плёнка" }, bySite: { paint: 2.3, store: 7.1 } },
  { id: "paint", hazardous: true, name: { ua: "Залишки фарб", en: "Paint residues", ru: "Остатки красок" }, bySite: { paint: 2.1 } },
  { id: "oil", hazardous: true, name: { ua: "Відпрацьовані оливи", en: "Used oils", ru: "Отработанные масла" }, bySite: { boiler: 0.8, store: 0.3 } },
];

// ---------- Дати ----------
const DAY = 86400000;
const date = (y, m, d) => new Date(y, m, d, 12);
export const startOfToday = () => { const n = new Date(); return date(n.getFullYear(), n.getMonth(), n.getDate()); };
export const addDays = (from, days) => date(from.getFullYear(), from.getMonth(), from.getDate() + days);
export const daysBetween = (from, to) => Math.round((to - from) / DAY);

const nextOf = (today, list) => list.find((d) => d >= today);
const yearly = (today, month, day) => nextOf(today, [0, 1].map((i) => date(today.getFullYear() + i, month, day)));

// Справжні щорічні та квартальні строки: екоподаток — 40 днів після кварталу (п. 250.9 ПКУ),
// декларація про відходи — до 20 лютого (ст. 45 Закону № 2320-IX),
// звіт про дотримання умов дозволу — до 31 березня (Порядок, затв. ПКМУ № 58).
// Вимірювання на джерелах — вигаданий графік.
export const deadlines = (today) => {
  const y = today.getFullYear();
  const tax = nextOf(today, [[y, 1, 9], [y, 4, 10], [y, 7, 9], [y, 10, 9], [y + 1, 1, 9]].map((d) => date(...d)));
  return [
    { id: "measure", site: "paint", date: addDays(today, 17), name: { ua: "Вимірювання на джерелах викидів", en: "Measurements at emission sources", ru: "Измерения на источниках выбросов" } },
    { id: "tax", site: null, date: tax, name: { ua: "Декларація екологічного податку", en: "Environmental tax return", ru: "Декларация экологического налога" } },
    { id: "waste", site: null, date: yearly(today, 1, 20), name: { ua: "Декларація про відходи", en: "Waste declaration", ru: "Декларация об отходах" } },
    { id: "permit", site: null, date: yearly(today, 2, 31), name: { ua: "Звіт про дотримання умов дозволу", en: "Permit compliance report", ru: "Отчёт о соблюдении условий разрешения" } },
  ].sort((a, b) => a.date - b.date);
};

// ---------- Тексти сторінки ----------
export const dashboardText = {
  ua: {
    badge: "Демо, дані вигадані", back: "До кабінету", title: "Екологічний дашборд підприємства",
    intro: "Дозволи, звіти, викиди й відходи на одному екрані. Одразу видно, де все гаразд, а де час діяти.",
    company: "ТОВ «Приклад»", site: "Майданчик", all: "Усе підприємство",
    kAttention: "Потребують уваги", kPermits: "Чинні дозволи", kPeak: "Найближче до ліміту", kWaste: "Відходи за рік",
    of: "з", t: "т", ofLimit: "ліміту",
    attention: "Що зробити найближчим часом", calm: "Термінових справ немає.",
    aPermit: "Час готувати документи на новий дозвіл", aLimit: "Викиди наближаються до річного ліміту",
    permits: "Строки дії дозволів", until: "до", ok: "Чинний", soon: "Скоро закінчиться",
    reports: "Календар звітності",
    emissions: "Викиди за 12 місяців порівняно з лімітом", emissionsHint: "Натисніть на речовину, щоб побачити її по місяцях.",
    near: "Близько до ліміту", fine: "У межах ліміту", over: "Понад ліміт", limit: "ліміт", monthly: "по місяцях, т", table: "Показати таблицею",
    month: "Місяць", tons: "Тонни",
    waste: "Відходи за рік, т", hazardous: "небезпечні",
    ctaTitle: "Такий дашборд можна зробити для будь-якого підприємства",
    ctaText: "Склад показників визначається під дозволи, джерела викидів і звіти конкретного об'єкта. Нагадування можуть надходити на пошту або в Telegram.",
    cta: "Обговорити задачу",
  },
  en: {
    badge: "Demo, made-up data", back: "Back to the room", title: "Environmental dashboard for a business",
    intro: "Permits, reports, emissions and waste on one screen. It shows at once what is fine and what needs action.",
    company: "Example LLC", site: "Site", all: "Whole company",
    kAttention: "Need attention", kPermits: "Valid permits", kPeak: "Closest to its limit", kWaste: "Waste per year",
    of: "of", t: "t", ofLimit: "of the limit",
    attention: "What to do soon", calm: "Nothing urgent.",
    aPermit: "Time to prepare documents for a new permit", aLimit: "Emissions are approaching the yearly limit",
    permits: "Permit validity", until: "until", ok: "Valid", soon: "Expires soon",
    reports: "Reporting calendar",
    emissions: "Emissions over 12 months against the limit", emissionsHint: "Select a substance to see it by month.",
    near: "Close to the limit", fine: "Within the limit", over: "Over the limit", limit: "limit", monthly: "by month, t", table: "Show as a table",
    month: "Month", tons: "Tonnes",
    waste: "Waste per year, t", hazardous: "hazardous",
    ctaTitle: "A dashboard like this can be built for any business",
    ctaText: "The set of indicators is chosen to fit the permits, emission sources and reports of a particular site. Reminders can go to email or Telegram.",
    cta: "Discuss a task",
  },
  ru: {
    badge: "Демо, данные вымышлены", back: "В кабинет", title: "Экологический дашборд предприятия",
    intro: "Разрешения, отчёты, выбросы и отходы на одном экране. Сразу видно, где всё в порядке, а где пора действовать.",
    company: "ООО «Пример»", site: "Площадка", all: "Всё предприятие",
    kAttention: "Требуют внимания", kPermits: "Действующие разрешения", kPeak: "Ближе всего к лимиту", kWaste: "Отходы за год",
    of: "из", t: "т", ofLimit: "лимита",
    attention: "Что сделать в ближайшее время", calm: "Срочных дел нет.",
    aPermit: "Пора готовить документы на новое разрешение", aLimit: "Выбросы приближаются к годовому лимиту",
    permits: "Сроки действия разрешений", until: "до", ok: "Действует", soon: "Скоро закончится",
    reports: "Календарь отчётности",
    emissions: "Выбросы за 12 месяцев в сравнении с лимитом", emissionsHint: "Нажмите на вещество, чтобы увидеть его по месяцам.",
    near: "Близко к лимиту", fine: "В пределах лимита", over: "Выше лимита", limit: "лимит", monthly: "по месяцам, т", table: "Показать таблицей",
    month: "Месяц", tons: "Тонны",
    waste: "Отходы за год, т", hazardous: "опасные",
    ctaTitle: "Такой дашборд можно сделать для любого предприятия",
    ctaText: "Состав показателей определяется под разрешения, источники выбросов и отчёты конкретного объекта. Напоминания могут приходить на почту или в Telegram.",
    cta: "Обсудить задачу",
  },
};

export const dayWords = {
  ua: { one: "день", few: "дні", many: "днів", other: "дня" },
  en: { one: "day", other: "days" },
  ru: { one: "день", few: "дня", many: "дней", other: "дня" },
};
