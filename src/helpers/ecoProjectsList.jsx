// Екопроєкти для сторінки «Екопроєкти» та карти.
// УВАГА: нижче — приклади-заготовки. Замініть їх своїми проєктами.
// Тексти задаються трьома мовами: ua, en, ru. coords — [широта, довгота].

const ecoProjectsList = [
  {
    id: 1,
    year: "2025",
    coords: [49.9935, 36.2304],
    tags: ["ОВД", "EIA"],
    title: {
      ua: "Оцінка впливу на довкілля виробничого майданчика",
      en: "Environmental impact assessment of an industrial site",
      ru: "Оценка воздействия на окружающую среду производственной площадки",
    },
    location: { ua: "Харків", en: "Kharkiv", ru: "Харьков" },
    role: {
      ua: "Розробник звіту з ОВД",
      en: "EIA report author",
      ru: "Разработчик отчёта ОВОС",
    },
    description: {
      ua: "Підготовка повідомлення про плановану діяльність, звіту з ОВД та супровід громадського обговорення.",
      en: "Notice of planned activity, EIA report and support during public consultation.",
      ru: "Подготовка уведомления о планируемой деятельности, отчёта ОВОС и сопровождение общественного обсуждения.",
    },
    result: {
      ua: "Отримано позитивний висновок з ОВД",
      en: "Positive EIA conclusion obtained",
      ru: "Получено положительное заключение ОВОС",
    },
  },
  {
    id: 2,
    year: "2024",
    coords: [49.7128, 37.615],
    tags: ["Викиди", "Emissions"],
    title: {
      ua: "Дозвіл на викиди для котельні",
      en: "Emission permit for a boiler house",
      ru: "Разрешение на выбросы для котельной",
    },
    location: { ua: "Харківська область", en: "Kharkiv region", ru: "Харьковская область" },
    role: {
      ua: "Інвентаризація джерел, розрахунки викидів",
      en: "Source inventory, emission calculations",
      ru: "Инвентаризация источников, расчёты выбросов",
    },
    description: {
      ua: "Обґрунтовуючі документи для отримання дозволу на викиди забруднюючих речовин стаціонарними джерелами.",
      en: "Supporting documents for an air emission permit for stationary sources.",
      ru: "Обосновывающие документы для получения разрешения на выбросы загрязняющих веществ стационарными источниками.",
    },
    result: {
      ua: "Дозвіл отримано",
      en: "Permit granted",
      ru: "Разрешение получено",
    },
  },
  {
    id: 3,
    year: "2026",
    coords: [50.4501, 30.5234],
    tags: ["Моніторинг", "Web"],
    title: {
      ua: "Онлайн-карта якості повітря для громади",
      en: "Online air quality map for a community",
      ru: "Онлайн-карта качества воздуха для громады",
    },
    location: { ua: "Київ", en: "Kyiv", ru: "Киев" },
    role: {
      ua: "Ідея, збір даних, фронтенд",
      en: "Concept, data collection, frontend",
      ru: "Идея, сбор данных, фронтенд",
    },
    description: {
      ua: "Інтерактивна карта з даними датчиків та порадами для мешканців у дні з поганою якістю повітря.",
      en: "Interactive map with sensor data and tips for residents on days with poor air quality.",
      ru: "Интерактивная карта с данными датчиков и советами для жителей в дни с плохим качеством воздуха.",
    },
    result: {
      ua: "У розробці",
      en: "In progress",
      ru: "В разработке",
    },
  },
];

export { ecoProjectsList };
