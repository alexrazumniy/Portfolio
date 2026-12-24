// Отримані дозволи на викиди: лише те, що видно на титульних аркушах.
// Дані замовників, адреси, реквізити, підписи, печатки й номери на зображеннях замазано.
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
const g3 = o("Об'єкт III групи", "Group III facility", "Объект III группы");
const g2 = o("Об'єкт II групи", "Group II facility", "Объект II группы");
const obj = o("Об'єкт", "Facility", "Объект");

const unlimited = (d) => o(`необмежений, з ${d}`, `unlimited, from ${d}`, `неограниченный, с ${d}`);
const tenYears = (a, b) => o(`10 років: ${a} — ${b}`, `10 years: ${a} — ${b}`, `10 лет: ${a} — ${b}`);

const permits = [
  { type: fuel, region: regionOf.kharkiv,
    authority: o("Департамент захисту довкілля та природокористування Харківської обласної державної адміністрації", "Environmental Protection and Nature Management Department, Kharkiv Regional State Administration", "Департамент защиты окружающей среды и природопользования Харьковской ОГА"),
    term: unlimited("22.12.2021"),
    sanitary: o("Головне управління Держпродспоживслужби в Харківській області", "State Service on Food Safety and Consumer Protection, Kharkiv region office", "Главное управление Госпродпотребслужбы в Харьковской области") },
  { type: fuel, region: regionOf.odesa,
    authority: o("Департамент екології та природних ресурсів Одеської обласної державної адміністрації", "Ecology and Natural Resources Department, Odesa Regional State Administration", "Департамент экологии и природных ресурсов Одесской ОГА"),
    term: tenYears("30.11.2015", "30.11.2025"),
    sanitary: o("Головне управління держсанепідслужби в Одеській області", "State Sanitary and Epidemiological Service, Odesa region office", "Главное управление госсанэпидслужбы в Одесской области") },
  { type: fuel, region: regionOf.kyiv,
    authority: o("Департамент екології та природних ресурсів Київської обласної державної адміністрації (територіальний орган Мінприроди)", "Ecology and Natural Resources Department, Kyiv Regional State Administration (Ministry of Environment territorial body)", "Департамент экологии и природных ресурсов Киевской ОГА (территориальный орган Минприроды)"),
    term: tenYears("07.12.2015", "07.12.2025"),
    sanitary: o("Головне управління Держсанепідслужби у Київській області", "State Sanitary and Epidemiological Service, Kyiv region office", "Главное управление Госсанэпидслужбы в Киевской области") },
  { type: fuel, region: regionOf.kyiv,
    authority: o("Департамент екології та природних ресурсів Київської обласної державної адміністрації (територіальний орган Мінприроди)", "Ecology and Natural Resources Department, Kyiv Regional State Administration (Ministry of Environment territorial body)", "Департамент экологии и природных ресурсов Киевской ОГА (территориальный орган Минприроды)"),
    term: tenYears("27.07.2015", "27.07.2025"),
    sanitary: o("Головне управління Держсанепідслужби у Київській області", "State Sanitary and Epidemiological Service, Kyiv region office", "Главное управление Госсанэпидслужбы в Киевской области") },
  { type: fuel, region: regionOf.kharkiv,
    authority: o("Департамент екології та природних ресурсів Харківської обласної державної адміністрації", "Ecology and Natural Resources Department, Kharkiv Regional State Administration", "Департамент экологии и природных ресурсов Харьковской ОГА"),
    term: unlimited("28.07.2015"),
    sanitary: o("Головне управління Держсанепідслужби у Харківській області", "State Sanitary and Epidemiological Service, Kharkiv region office", "Главное управление Госсанэпидслужбы в Харьковской области") },
  { type: fuel, region: regionOf.lviv,
    authority: o("Департамент екології та природних ресурсів Львівської обласної державної адміністрації", "Ecology and Natural Resources Department, Lviv Regional State Administration", "Департамент экологии и природных ресурсов Львовской ОГА"),
    term: o("необмежений; умови та обсяги викидів — на 7 аркушах додатка", "unlimited; emission conditions and volumes — 7-sheet annex", "неограниченный; условия и объёмы выбросов — на 7 листах приложения"),
    sanitary: o("Головне управління Держсанепідслужби у Львівській області", "State Sanitary and Epidemiological Service, Lviv region office", "Главное управление Госсанэпидслужбы во Львовской области") },
  { type: g3, region: regionOf.vinnytsia,
    authority: o("Управління розвитку територій та інфраструктури Вінницької обласної військової адміністрації", "Territorial and Infrastructure Development Department, Vinnytsia Regional Military Administration", "Управление развития территорий и инфраструктуры Винницкой ОВА"),
    term: unlimited("24.05.2024"), sanitary: null },
  { type: obj, region: regionOf.kharkiv,
    authority: o("Департамент екології та природних ресурсів Харківської обласної державної адміністрації", "Ecology and Natural Resources Department, Kharkiv Regional State Administration", "Департамент экологии и природных ресурсов Харьковской ОГА"),
    term: unlimited("16.10.2018"),
    sanitary: o("Головне управління Держпродспоживслужби в Харківській області", "State Service on Food Safety and Consumer Protection, Kharkiv region office", "Главное управление Госпродпотребслужбы в Харьковской области") },
  { type: fuel, region: regionOf.sumy,
    authority: o("Департамент екології та охорони природних ресурсів Сумської обласної державної адміністрації", "Ecology and Natural Resources Protection Department, Sumy Regional State Administration", "Департамент экологии и охраны природных ресурсов Сумской ОГА"),
    term: o("необмежений", "unlimited", "неограниченный"),
    sanitary: o("ГУ Держпродспоживслужби в Сумській області", "State Service on Food Safety and Consumer Protection, Sumy region office", "ГУ Госпродпотребслужбы в Сумской области") },
  { type: g3, region: regionOf.kyiv,
    authority: o("Департамент екології та природних ресурсів Київської обласної державної (військової) адміністрації", "Ecology and Natural Resources Department, Kyiv Regional State (Military) Administration", "Департамент экологии и природных ресурсов Киевской ОГА (ОВА)"),
    term: o("необмежений, з 23.10.2025", "unlimited, from 23.10.2025", "неограниченный, с 23.10.2025"), sanitary: null },
  { type: g2, region: regionOf.kharkiv,
    authority: o("Департамент захисту довкілля та природокористування Харківської обласної військової адміністрації", "Environmental Protection and Nature Management Department, Kharkiv Regional Military Administration", "Департамент защиты окружающей среды и природопользования Харьковской ОВА"),
    term: tenYears("26.11.2026", "26.11.2036"),
    sanitary: o("Головне управління Держпродспоживслужби в Харківській області (висновок щодо можливості видачі дозволу)", "State Service on Food Safety and Consumer Protection, Kharkiv region office (conclusion on permit issuance)", "Главное управление Госпродпотребслужбы в Харьковской области (заключение о возможности выдачи разрешения)") },
  { type: g2, region: regionOf.poltava,
    authority: o("Департамент екології та природних ресурсів Полтавської обласної військової адміністрації", "Ecology and Natural Resources Department, Poltava Regional Military Administration", "Департамент экологии и природных ресурсов Полтавской ОВА"),
    term: tenYears("05.08.2026", "05.08.2036"), sanitary: null },
  { type: g3, region: regionOf.ivfr,
    authority: o("Управління екології та природних ресурсів Івано-Франківської обласної державної адміністрації", "Ecology and Natural Resources Department, Ivano-Frankivsk Regional State Administration", "Управление экологии и природных ресурсов Ивано-Франковской ОГА"),
    term: unlimited("23.05.2024"), sanitary: null },
  { type: g3, region: regionOf.ivfr,
    authority: o("Управління екології та природних ресурсів Івано-Франківської обласної державної адміністрації", "Ecology and Natural Resources Department, Ivano-Frankivsk Regional State Administration", "Управление экологии и природных ресурсов Ивано-Франковской ОГА"),
    term: unlimited("20.07.2026"), sanitary: null },
  { type: g3, region: regionOf.vinnytsia,
    authority: o("Управління розвитку територій та інфраструктури Вінницької обласної військової адміністрації", "Territorial and Infrastructure Development Department, Vinnytsia Regional Military Administration", "Управление развития территорий и инфраструктуры Винницкой ОВА"),
    term: unlimited("24.05.2024"), sanitary: null },
  { type: g3, region: regionOf.khmelnytskyi,
    authority: o("Департамент природних ресурсів та екології Хмельницької обласної державної (військової) адміністрації", "Natural Resources and Ecology Department, Khmelnytskyi Regional State (Military) Administration", "Департамент природных ресурсов и экологии Хмельницкой ОГА (ОВА)"),
    term: unlimited("28.05.2024"),
    sanitary: o("Головне управління Держпродспоживслужби в Хмельницькій області", "State Service on Food Safety and Consumer Protection, Khmelnytskyi region office", "Главное управление Госпродпотребслужбы в Хмельницкой области") },
].map((p, i) => ({ ...p, img: String(i + 1).padStart(2, "0") }));

export { permits };
