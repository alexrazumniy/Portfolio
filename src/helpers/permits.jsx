// Отримані дозволи на викиди: титульні аркуші й короткий підпис про об'єкт.
// Номер дозволу й дані замовника (назва, адреса, код) на зображеннях закрито; печатки органів і підписи видно.
// img — номер файла в src/assets/permits (01.webp …). Порядок збігається з масивом.
const o = (ua, en, ru) => ({ ua, en, ru });

const regionOf = {
  kharkiv: o("Харківська область", "Kharkiv region", "Харьковская область"),
  odesa: o("Одеська область", "Odesa region", "Одесская область"),
  kyiv: o("Київська область", "Kyiv region", "Киевская область"),
  lviv: o("Львівська область", "Lviv region", "Львовская область"),
  vinnytsia: o("Вінницька область", "Vinnytsia region", "Винницкая область"),
  sumy: o("Сумська область", "Sumy region", "Сумская область"),
  poltava: o("Полтавська область", "Poltava region", "Полтавская область"),
  ivfr: o("Івано-Франківська область", "Ivano-Frankivsk region", "Ивано-Франковская область"),
  khmelnytskyi: o("Хмельницька область", "Khmelnytskyi region", "Хмельницкая область"),
};

const fuel = o("АЗС", "Filling station", "АЗС");
const food = o("Заклад харчування", "Restaurant", "Заведение питания");
const boiler = o("Котельня", "Boiler house", "Котельная");
const logistics = o("Логістичний комплекс", "Logistics complex", "Логистический комплекс");
const industry = o("Промисловий майданчик", "Industrial site", "Промышленная площадка");

const permits = [
  { type: fuel, region: regionOf.kharkiv },
  { type: fuel, region: regionOf.odesa },
  { type: fuel, region: regionOf.kyiv },
  { type: fuel, region: regionOf.kyiv },
  { type: fuel, region: regionOf.kharkiv },
  { type: fuel, region: regionOf.lviv },
  { type: food, region: regionOf.vinnytsia },
  { type: industry, region: regionOf.kharkiv },
  { type: fuel, region: regionOf.sumy },
  { type: fuel, region: regionOf.kyiv },
  { type: logistics, region: regionOf.kharkiv },
  { type: boiler, region: regionOf.poltava },
  { type: food, region: regionOf.ivfr },
  { type: food, region: regionOf.ivfr },
  { type: food, region: regionOf.vinnytsia },
  { type: food, region: regionOf.khmelnytskyi },
].map((p, i) => ({ ...p, img: String(i + 1).padStart(2, "0") }));

export { permits };
