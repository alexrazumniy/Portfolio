// «Кабінети» на сторінці «Послуги»: двері-картки в каруселі.
// Тексти — ua / en / ru.
const servicesDoors = [
  {
    no: "101",
    icon: "🏭",
    title: { ua: "Дозвіл на викиди", en: "Emission permit", ru: "Разрешение на выбросы" },
    lead: {
      ua: "Документи для отримання чи переоформлення дозволу на викиди стаціонарними джерелами.",
      en: "Documents to obtain or renew a permit for emissions from stationary sources.",
      ru: "Документы для получения или переоформления разрешения на выбросы стационарными источниками.",
    },
    items: {
      ua: ["Обстеження майданчика та джерел викидів", "Розрахунки викидів і розсіювання", "Обґрунтовуючі документи, повідомлення про намір", "Супровід до отримання дозволу"],
      en: ["Site and emission source survey", "Emission and dispersion calculations", "Justifying documents, notice of intent", "Support until the permit is issued"],
      ru: ["Обследование площадки и источников выбросов", "Расчёты выбросов и рассеивания", "Обосновывающие документы, уведомление о намерении", "Сопровождение до получения разрешения"],
    },
    result: { ua: "Дозвіл отримано", en: "Permit obtained", ru: "Разрешение получено" },
  },
  {
    no: "102",
    icon: "📋",
    title: { ua: "Інвентаризація джерел", en: "Source inventory", ru: "Инвентаризация источников" },
    lead: {
      ua: "Облік усіх джерел викидів підприємства та їхніх характеристик.",
      en: "A full record of a site's emission sources and their parameters.",
      ru: "Учёт всех источников выбросов предприятия и их характеристик.",
    },
    items: {
      ua: ["Виїзд і опис джерел", "Карта-схема майданчика", "Координати центроїду та джерел", "Звіт з інвентаризації"],
      en: ["Site visit and source description", "Site layout map", "Centroid and source coordinates", "Inventory report"],
      ru: ["Выезд и описание источников", "Карта-схема площадки", "Координаты центроида и источников", "Отчёт по инвентаризации"],
    },
    result: { ua: "Звіт складено", en: "Report done", ru: "Отчёт составлен" },
  },
  {
    no: "103",
    icon: "🌳",
    title: { ua: "Оцінка впливу на довкілля", en: "Environmental impact assessment", ru: "Оценка воздействия на окружающую среду" },
    lead: {
      ua: "Перевірка, чи підлягає діяльність ОВД, і супровід процедури.",
      en: "Checking whether an activity needs an EIA and guiding the procedure.",
      ru: "Проверка, подлежит ли деятельность ОВОС, и сопровождение процедуры.",
    },
    items: {
      ua: ["Чи потрібна ОВД: категорії та критерії", "Повідомлення про плановану діяльність", "Звіт з ОВД", "Громадське обговорення"],
      en: ["Is an EIA needed: categories and criteria", "Notice of planned activity", "EIA report", "Public consultation"],
      ru: ["Нужна ли ОВОС: категории и критерии", "Уведомление о планируемой деятельности", "Отчёт по ОВОС", "Общественное обсуждение"],
    },
    result: { ua: "Висновок з ОВД", en: "EIA conclusion", ru: "Заключение ОВОС" },
  },
  {
    no: "104",
    icon: "♻️",
    title: { ua: "Відходи", en: "Waste", ru: "Отходы" },
    lead: {
      ua: "Порядок у поводженні з відходами — від обліку до звітності.",
      en: "Order in waste handling, from records to reporting.",
      ru: "Порядок в обращении с отходами — от учёта до отчётности.",
    },
    items: {
      ua: ["Декларація про відходи", "Інвентаризація та коди відходів", "Інструкції й журнали обліку", "План управління відходами"],
      en: ["Waste declaration", "Waste inventory and codes", "Instructions and record logs", "Waste management plan"],
      ru: ["Декларация об отходах", "Инвентаризация и коды отходов", "Инструкции и журналы учёта", "План управления отходами"],
    },
    result: { ua: "Декларацію подано", en: "Declaration filed", ru: "Декларация подана" },
  },
  {
    no: "105",
    icon: "🔬",
    title: { ua: "Моніторинг і звітність", en: "Monitoring and reporting", ru: "Мониторинг и отчётность" },
    lead: {
      ua: "Регулярний контроль і звіти, щоб перевірки проходили спокійно.",
      en: "Regular control and reports, so inspections go smoothly.",
      ru: "Регулярный контроль и отчёты, чтобы проверки проходили спокойно.",
    },
    items: {
      ua: ["Плани й звіти післяпроєктного моніторингу", "Контроль джерел викидів", "Звіти до ПКМУ № 58", "Розрахунок екоподатку"],
      en: ["Post-project monitoring plans and reports", "Emission source control", "Regulatory reports", "Environmental tax calculation"],
      ru: ["Планы и отчёты послепроектного мониторинга", "Контроль источников выбросов", "Отчёты по ПКМУ № 58", "Расчёт экологического налога"],
    },
    result: { ua: "Звіт подано", en: "Report filed", ru: "Отчёт подан" },
  },
  {
    no: "106",
    icon: "🗺️",
    title: { ua: "Екологічні вебінструменти", en: "Eco web tools", ru: "Экологические веб-инструменты" },
    lead: {
      ua: "Сайти, інтерактивні карти та дашборди для проєктів, громад і ГО.",
      en: "Websites, interactive maps and dashboards for projects, communities and NGOs.",
      ru: "Сайты, интерактивные карты и дашборды для проектов, громад и ОО.",
    },
    items: {
      ua: ["Карта об'єктів чи проєктів", "Дашборд якості повітря", "Сайт для громади чи ГО"],
      en: ["Map of sites or projects", "Air quality dashboard", "Website for a community or NGO"],
      ru: ["Карта объектов или проектов", "Дашборд качества воздуха", "Сайт для громады или ОО"],
    },
    result: { ua: "Запущено", en: "Launched", ru: "Запущено" },
  },
];

export default servicesDoors;
