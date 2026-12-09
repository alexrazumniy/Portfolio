// Реальні проєкти для сторінки «Мої проєкти» та карти.
// Тексти трьома мовами: ua, en, ru. coords — [широта, довгота].

const ecoProjectsList = [
  {
    id: 1,
    year: "2025–2026",
    coords: [50.02331, 36.17556],
    tags: ["ОВД", "Дозвіл на викиди", "ЕОЛ+"],
    title: {
      ua: "Логістично-складський комплекс: від ОВД до дозволу на викиди",
      en: "Logistics & warehouse complex: from EIA to an air emission permit",
      ru: "Логистический складской комплекс: от ОВОС до разрешения на выбросы",
    },
    location: { ua: "Харків, Холодногірський район", en: "Kharkiv, Kholodnohirskyi district", ru: "Харьков, Холодногорский район" },
    role: {
      ua: "Повний екологічний супровід: розрахунки, документи, погодження",
      en: "Full environmental support: calculations, documents, approvals",
      ru: "Полное экологическое сопровождение: расчёты, документы, согласования",
    },
    description: {
      ua: "Залізничний термінал з перевантаженням щебеню, відсіву, зерна й пелет та контейнерною котельнею. Поруч — Смарагдова мережа «Дергачівський ліс», тож кожна цифра мала бути бездоганною.",
      en: "A rail terminal handling crushed stone, grain and pellets, with a container boiler house. It borders the Emerald Network site “Dergachivskyi forest”, so every number had to be flawless.",
      ru: "Ж/д терминал с перевалкой щебня, отсева, зерна и пеллет и контейнерной котельной. Рядом — Изумрудная сеть «Дергачёвский лес», так что каждая цифра должна была быть безупречной.",
    },
    steps: {
      ua: ["Процедура ОВД і висновок з ОВД", "Інвентаризація джерел викидів і розрахунки", "Моделювання розсіювання в ЕОЛ+", "Контроль на межі СЗЗ з лабораторією", "Заходи на період НМУ"],
      en: ["EIA procedure and EIA conclusion", "Emission source inventory and calculations", "Dispersion modelling in EOL+", "Sanitary zone monitoring with a lab", "Measures for adverse weather (NMU)"],
      ru: ["Процедура ОВОС и заключение", "Инвентаризация источников выбросов и расчёты", "Моделирование рассеивания в ЕОЛ+", "Контроль на границе СЗЗ с лабораторией", "Мероприятия на период НМУ"],
    },
    result: {
      ua: "Висновок з ОВД і дозвіл на викиди отримано",
      en: "EIA conclusion and emission permit obtained",
      ru: "Заключение ОВОС и разрешение на выбросы получены",
    },
  },
  {
    id: 2,
    year: "2026",
    coords: [50.04203, 36.30897],
    tags: ["Дозвіл на викиди", "Котельня", "ЖКГ"],
    title: {
      ua: "Комунальна котельня: обґрунтовуючі документи для дозволу",
      en: "Municipal boiler house: supporting documents for an emission permit",
      ru: "Коммунальная котельная: обосновывающие документы для разрешения",
    },
    location: { ua: "Харківщина", en: "Kharkiv region", ru: "Харьковщина" },
    role: {
      ua: "Обстеження, розрахунки викидів, пакет документів",
      en: "Site survey, emission calculations, document package",
      ru: "Обследование, расчёты выбросов, пакет документов",
    },
    description: {
      ua: "Газові котли, що гріють будинки громади. Виїзд на об'єкт, фото паспортів обладнання, розрахунок викидів і повний пакет обґрунтовуючих документів за наказом № 448.",
      en: "Gas boilers heating the community's homes. Site visit, equipment passports, emission calculations and a full supporting document package under Order No. 448.",
      ru: "Газовые котлы, которые греют дома громады. Выезд на объект, паспорта оборудования, расчёт выбросов и полный пакет обосновывающих документов по приказу № 448.",
    },
    steps: {
      ua: ["Виїзд і обстеження котельні", "Розрахунок викидів від котлів", "Обґрунтовуючі документи", "Повідомлення про намір"],
      en: ["Site visit and survey", "Boiler emission calculations", "Supporting documents", "Notice of intent"],
      ru: ["Выезд и обследование котельной", "Расчёт выбросов от котлов", "Обосновывающие документы", "Сообщение о намерении"],
    },
    result: {
      ua: "Документи підготовлено",
      en: "Documents prepared",
      ru: "Документы подготовлены",
    },
  },
];

export { ecoProjectsList };
