// «Кабінети» на сторінці «Послуги»: двері-картки в каруселі.
// Тексти — ua / en / ru.
const servicesDoors = [
  {
    no: "1",
    icon: "🏭",
    title: { ua: "Інвентаризація та дозвіл на викиди", en: "Source inventory and emission permit", ru: "Инвентаризация и разрешение на выбросы" },
    lead: {
      ua: "Облік джерел викидів підприємства та документи для отримання чи переоформлення дозволу.",
      en: "A record of a site's emission sources and the documents to obtain or renew an emission permit.",
      ru: "Учёт источников выбросов предприятия и документы для получения или переоформления разрешения.",
    },
    items: {
      ua: ["Збір вихідних даних про виробництво", "Виїзд на майданчик і опис джерел викидів", "Розрахунок викидів і розсіювання", "Обґрунтовуючі документи", "Повідомлення про намір отримати дозвіл", "Подання і супровід до отримання дозволу"],
      en: ["Collecting source data on the production", "Site visit and emission source description", "Emission and dispersion calculations", "Justifying documents", "Notice of intent to obtain a permit", "Submission and support until the permit is issued"],
      ru: ["Сбор исходных данных о производстве", "Выезд на площадку и описание источников выбросов", "Расчёт выбросов и рассеивания", "Обосновывающие документы", "Уведомление о намерении получить разрешение", "Подача и сопровождение до получения разрешения"],
    },
  },
  {
    no: "2",
    icon: "🌳",
    title: { ua: "Оцінка впливу на довкілля", en: "Environmental impact assessment", ru: "Оценка воздействия на окружающую среду" },
    lead: {
      ua: "Перевірка, чи підлягає діяльність ОВД, і супровід процедури.",
      en: "Checking whether an activity needs an EIA and guiding the procedure.",
      ru: "Проверка, подлежит ли деятельность ОВОС, и сопровождение процедуры.",
    },
    items: {
      ua: ["З'ясування, чи потрібна ОВД (категорії та критерії)", "Збір даних про об'єкт і стан довкілля", "Повідомлення про плановану діяльність", "Підготовка Звіту з ОВД", "Громадське обговорення та відповіді на зауваження", "Супровід до висновку з ОВД"],
      en: ["Finding out whether an EIA is needed (categories and criteria)", "Collecting data on the site and the environment", "Notice of planned activity", "Preparing the EIA report", "Public consultation and replies to comments", "Support until the EIA conclusion"],
      ru: ["Выяснение, нужна ли ОВОС (категории и критерии)", "Сбор данных об объекте и состоянии среды", "Уведомление о планируемой деятельности", "Подготовка отчёта по ОВОС", "Общественное обсуждение и ответы на замечания", "Сопровождение до заключения ОВОС"],
    },
  },
  {
    no: "3",
    icon: "♻️",
    title: { ua: "Відходи", en: "Waste", ru: "Отходы" },
    lead: {
      ua: "Порядок у поводженні з відходами — від обліку до звітності.",
      en: "Order in waste handling, from records to reporting.",
      ru: "Порядок в обращении с отходами — от учёта до отчётности.",
    },
    items: {
      ua: ["Інвентаризація відходів і підбір кодів", "Визначення небезпечних відходів", "Рекомендації щодо роздільного зберігання", "Інструкції та журнали обліку", "План управління відходами", "Декларація про відходи: підготовка й подання"],
      en: ["Waste inventory and code selection", "Identifying hazardous waste", "Advice on separate storage", "Instructions and record logs", "Waste management plan", "Waste declaration: preparation and filing"],
      ru: ["Инвентаризация отходов и подбор кодов", "Определение опасных отходов", "Рекомендации по раздельному хранению", "Инструкции и журналы учёта", "План управления отходами", "Декларация об отходах: подготовка и подача"],
    },
  },
  {
    no: "4",
    icon: "🔬",
    title: { ua: "Моніторинг і звітність", en: "Monitoring and reporting", ru: "Мониторинг и отчётность" },
    lead: {
      ua: "Регулярний контроль і звіти, щоб перевірки проходили спокійно.",
      en: "Regular control and reports, so inspections go smoothly.",
      ru: "Регулярный контроль и отчёты, чтобы проверки проходили спокойно.",
    },
    items: {
      ua: ["План післяпроєктного моніторингу", "Лабораторний контроль на джерелах викидів", "Акти перевірки ефективності ГОУ", "Перевірка виконання умов дозволу", "Звіти за ПКМУ № 58", "Розрахунок екоподатку", "Підготовка документів до перевірки"],
      en: ["Post-project monitoring plan", "Laboratory control at emission sources", "Gas treatment unit efficiency test reports", "Checking compliance with permit conditions", "Regulatory reports (Resolution No. 58)", "Environmental tax calculation", "Preparing documents for an inspection"],
      ru: ["План послепроектного мониторинга", "Лабораторный контроль на источниках выбросов", "Акты проверки эффективности ГОУ", "Проверка выполнения условий разрешения", "Отчёты по ПКМУ № 58", "Расчёт экологического налога", "Подготовка документов к проверке"],
    },
  },
  {
    no: "5",
    icon: "🗺️",
    // живий приклад: на нього ведуть екран комп'ютера на столі й друга кнопка на аркуші
    demo: { to: "/dashboard", label: { ua: "Відкрити демо дашборда", en: "Open the dashboard demo", ru: "Открыть демо дашборда" } },
    title: { ua: "Екологічні веб-інструменти", en: "Eco web tools", ru: "Экологические веб-инструменты" },
    lead: {
      ua: "Сайти, інтерактивні карти та дашборди для проєктів, громад і ГО.",
      en: "Websites, interactive maps and dashboards for projects, communities and NGOs.",
      ru: "Сайты, интерактивные карты и дашборды для проектов, громад и ОО.",
    },
    items: {
      ua: ["Обговорення задачі та даних", "Підготовка даних і структури", "Карта об'єктів чи проєктів", "Дашборд якості повітря", "Сайт для громади чи ГО, запуск", "Оновлення даних і підтримка після запуску"],
      en: ["Discussing the task and data", "Preparing the data and structure", "Map of sites or projects", "Air quality dashboard", "Website for a community or NGO, launch", "Data updates and support after launch"],
      ru: ["Обсуждение задачи и данных", "Подготовка данных и структуры", "Карта объектов или проектов", "Дашборд качества воздуха", "Сайт для громады или ОО, запуск", "Обновление данных и поддержка после запуска"],
    },
  },
];

export default servicesDoors;
