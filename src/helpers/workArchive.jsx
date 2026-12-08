// Архів робіт (узагальнено, без назв замовників). icon — емодзі.
const workArchive = [
  { icon: "⛽", ua: "Мережа АЗС", en: "Filling station network", ru: "Сеть АЗС", place: { ua: "Харків", en: "Kharkiv", ru: "Харьков" } },
  { icon: "🌾", ua: "Агропідприємство", en: "Agricultural company", ru: "Агропредприятие", place: { ua: "Барвінкове", en: "Barvinkove", ru: "Барвенково" } },
  { icon: "🌾", ua: "Зерновий комплекс", en: "Grain complex", ru: "Зерновой комплекс", place: { ua: "Шевченкове", en: "Shevchenkove", ru: "Шевченково" } },
  { icon: "🔥", ua: "Котельні громади", en: "Community boiler houses", ru: "Котельные громады", place: { ua: "Зміїв", en: "Zmiiv", ru: "Змиёв" } },
  { icon: "🏘️", ua: "Житлово-комунальне господарство", en: "Housing & utilities", ru: "ЖКХ", place: { ua: "Вільшани", en: "Vilshany", ru: "Ольшаны" } },
  { icon: "🏥", ua: "Поліклініка", en: "Outpatient clinic", ru: "Поликлиника", place: { ua: "Харків", en: "Kharkiv", ru: "Харьков" } },
  { icon: "🏥", ua: "Медичний центр", en: "Medical centre", ru: "Медицинский центр", place: { ua: "Харківщина", en: "Kharkiv region", ru: "Харьковщина" } },
  { icon: "🍫", ua: "Кондитерське виробництво", en: "Confectionery plant", ru: "Кондитерское производство", place: { ua: "Харків", en: "Kharkiv", ru: "Харьков" } },
  { icon: "🪵", ua: "Різка й сушіння деревини", en: "Timber cutting & drying", ru: "Резка и сушка древесины", place: { ua: "Харківщина", en: "Kharkiv region", ru: "Харьковщина" } },
  { icon: "🧪", ua: "Склад агрохімії", en: "Agrochemical warehouse", ru: "Склад агрохимии", place: { ua: "Харківщина", en: "Kharkiv region", ru: "Харьковщина" } },
  { icon: "🧴", ua: "Виробництво пластику", en: "Plastics manufacturing", ru: "Производство пластика", place: { ua: "Харків", en: "Kharkiv", ru: "Харьков" } },
  { icon: "🛢️", ua: "Нафтогазовидобування", en: "Oil & gas production", ru: "Нефтегазодобыча", place: { ua: "Україна", en: "Ukraine", ru: "Украина" } },
  { icon: "🚆", ua: "Залізничне господарство", en: "Railway facilities", ru: "Железнодорожное хозяйство", place: { ua: "Дніпро", en: "Dnipro", ru: "Днепр" } },
  { icon: "🏭", ua: "Промислове підприємство", en: "Industrial plant", ru: "Промышленное предприятие", place: { ua: "Горішні Плавні", en: "Horishni Plavni", ru: "Горишние Плавни" } },
  { icon: "🌡️", ua: "Теплопостачання", en: "Heat supply", ru: "Теплоснабжение", place: { ua: "Харків", en: "Kharkiv", ru: "Харьков" } },
  { icon: "🛣️", ua: "Дорожнє підприємство", en: "Road maintenance company", ru: "Дорожное предприятие", place: { ua: "Харківщина", en: "Kharkiv region", ru: "Харьковщина" } },
  { icon: "📉", ua: "Розрахунок збитків від викидів", en: "Air damage assessment", ru: "Расчёт ущерба от выбросов", place: { ua: "Енергетика", en: "Energy sector", ru: "Энергетика" } },
  { icon: "📋", ua: "Звіти про заходи (ПКМУ № 58)", en: "Reports under CMU Res. No. 58", ru: "Отчёты о мероприятиях (ПКМУ № 58)", place: { ua: "Різні замовники", en: "Various clients", ru: "Разные заказчики" } },
];

export { workArchive };
