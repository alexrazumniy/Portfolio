// «Кабінети» на сторінці «Послуги»: двері-картки в каруселі.
// Тексти — ua / en / ru.
const servicesDoors = [
  {
    no: "1",
    icon: "🏭",
    title: { ua: "Дозвіл на викиди", en: "Emission permit", ru: "Разрешение на выбросы" },
    lead: {
      ua: "Документи для отримання чи переоформлення дозволу на викиди стаціонарними джерелами.",
      en: "Documents to obtain or renew a permit for emissions from stationary sources.",
      ru: "Документы для получения или переоформления разрешения на выбросы стационарными источниками.",
    },
    items: {
      ua: ["Виїзд на майданчик і опис джерел викидів", "Розрахунок викидів і розсіювання", "Обґрунтовуючі документи та повідомлення про намір", "Подання і супровід до отримання дозволу"],
      en: ["Site visit and emission source description", "Emission and dispersion calculations", "Justifying documents and notice of intent", "Submission and support until the permit is issued"],
      ru: ["Выезд на площадку и описание источников выбросов", "Расчёт выбросов и рассеивания", "Обосновывающие документы и уведомление о намерении", "Подача и сопровождение до получения разрешения"],
    },
    result: { ua: "Дозвіл отримано", en: "Permit obtained", ru: "Разрешение получено" },
  },
  {
    no: "2",
    icon: "📋",
    title: { ua: "Інвентаризація джерел", en: "Source inventory", ru: "Инвентаризация источников" },
    lead: {
      ua: "Облік усіх джерел викидів підприємства та їхніх характеристик.",
      en: "A full record of a site's emission sources and their parameters.",
      ru: "Учёт всех источников выбросов предприятия и их характеристик.",
    },
    items: {
      ua: ["Виїзд і опис: джерела, карта-схема майданчика, координати центроїда й джерел", "Звіт з інвентаризації"],
      en: ["Visit and description: sources, site layout map, centroid and source coordinates", "Inventory report"],
      ru: ["Выезд и описание: источники, карта-схема площадки, координаты центроида и источников", "Отчёт по инвентаризации"],
    },
    result: { ua: "Звіт складено", en: "Report done", ru: "Отчёт составлен" },
  },
  {
    no: "3",
    icon: "🌳",
    title: { ua: "Оцінка впливу на довкілля", en: "Environmental impact assessment", ru: "Оценка воздействия на окружающую среду" },
    lead: {
      ua: "Перевірка, чи підлягає діяльність ОВД, і супровід процедури.",
      en: "Checking whether an activity needs an EIA and guiding the procedure.",
      ru: "Проверка, подлежит ли деятельность ОВОС, и сопровождение процедуры.",
    },
    items: {
      ua: ["З'ясування, чи потрібна ОВД (категорії та критерії)", "Повідомлення про плановану діяльність", "Підготовка Звіту з ОВД", "Громадське обговорення та висновок з ОВД"],
      en: ["Finding out whether an EIA is needed (categories and criteria)", "Notice of planned activity", "Preparing the EIA report", "Public consultation and EIA conclusion"],
      ru: ["Выяснение, нужна ли ОВОС (категории и критерии)", "Уведомление о планируемой деятельности", "Подготовка отчёта по ОВОС", "Общественное обсуждение и заключение ОВОС"],
    },
    result: { ua: "Висновок з ОВД", en: "EIA conclusion", ru: "Заключение ОВОС" },
  },
  {
    no: "4",
    icon: "♻️",
    title: { ua: "Відходи", en: "Waste", ru: "Отходы" },
    lead: {
      ua: "Порядок у поводженні з відходами — від обліку до звітності.",
      en: "Order in waste handling, from records to reporting.",
      ru: "Порядок в обращении с отходами — от учёта до отчётности.",
    },
    items: {
      ua: ["Інвентаризація відходів і підбір кодів", "Інструкції та журнали обліку", "План управління відходами", "Декларація про відходи: підготовка й подання"],
      en: ["Waste inventory and code selection", "Instructions and record logs", "Waste management plan", "Waste declaration: preparation and filing"],
      ru: ["Инвентаризация отходов и подбор кодов", "Инструкции и журналы учёта", "План управления отходами", "Декларация об отходах: подготовка и подача"],
    },
    result: { ua: "Декларацію подано", en: "Declaration filed", ru: "Декларация подана" },
  },
  {
    no: "5",
    icon: "🔬",
    title: { ua: "Моніторинг і звітність", en: "Monitoring and reporting", ru: "Мониторинг и отчётность" },
    lead: {
      ua: "Регулярний контроль і звіти, щоб перевірки проходили спокійно.",
      en: "Regular control and reports, so inspections go smoothly.",
      ru: "Регулярный контроль и отчёты, чтобы проверки проходили спокойно.",
    },
    items: {
      ua: ["План післяпроєктного моніторингу", "Контроль джерел викидів", "Звіти за ПКМУ № 58", "Розрахунок екоподатку"],
      en: ["Post-project monitoring plan", "Emission source control", "Regulatory reports (Resolution No. 58)", "Environmental tax calculation"],
      ru: ["План послепроектного мониторинга", "Контроль источников выбросов", "Отчёты по ПКМУ № 58", "Расчёт экологического налога"],
    },
    result: { ua: "Звіт подано", en: "Report filed", ru: "Отчёт подан" },
  },
  {
    no: "6",
    icon: "🗺️",
    title: { ua: "Екологічні вебінструменти", en: "Eco web tools", ru: "Экологические веб-инструменты" },
    lead: {
      ua: "Сайти, інтерактивні карти та дашборди для проєктів, громад і ГО.",
      en: "Websites, interactive maps and dashboards for projects, communities and NGOs.",
      ru: "Сайты, интерактивные карты и дашборды для проектов, громад и ОО.",
    },
    items: {
      ua: ["Обговорення задачі та даних", "Карта об'єктів чи проєктів", "Дашборд якості повітря", "Сайт для громади чи ГО, запуск"],
      en: ["Discussing the task and data", "Map of sites or projects", "Air quality dashboard", "Website for a community or NGO, launch"],
      ru: ["Обсуждение задачи и данных", "Карта объектов или проектов", "Дашборд качества воздуха", "Сайт для громады или ОО, запуск"],
    },
    result: { ua: "Запущено", en: "Launched", ru: "Запущено" },
  },
];

export default servicesDoors;
