# Сайт-візитка Олексія Розумного

Еколог-консультант: ОВД, дозволи на викиди, інвентаризація, відходи. Також тут ностальгічна «Вебісторія» колишніх фронтенд-проєктів.

- **Живий сайт:** https://alexrazumniy.pages.dev/
- **Робоча гілка:** `eco-portfolio`. Уся розробка йде тут.
- **Гілка `gh-pages`:** тут лежить лише зібраний сайт. Руками її не редагувати, вона перезаписується командою `npm run deploy`.

## Як запустити

Потрібен [Node.js](https://nodejs.org/) 18 або новіший.

```bash
npm install        # один раз після клонування або коли змінився package.json
npm run dev        # локальний сервер з автооновленням: http://localhost:5173
```

## Команди

| Команда | Що робить |
|---|---|
| `npm run dev` | Локальна розробка з миттєвим оновленням сторінки |
| `npm run build` | Збирає сайт у папку `dist/` |
| `npm run preview` | Показує зібраний `dist/` так, як його побачить відвідувач |
| `npm run deploy` | Збирає сайт і публікує його на GitHub Pages (гілка `gh-pages`) |
| `npm run build:single` | Робить один файл `portfolio-preview.html`, що відкривається подвійним кліком з диска |

### Як оновити сайт

```bash
git add -A
git commit -m "Що змінено"
git push                 # зберегти код у GitHub (гілка eco-portfolio)
npm run deploy           # опублікувати сайт; через ~1 хв він оновиться
```

## Стек

React 18, Vite 4, SCSS, react-router-dom 6 (HashRouter, щоб працювали прямі посилання на GitHub Pages), i18next (UA / RU / EN), Leaflet (карта). Звуки синтезуються в браузері через Web Audio, тож аудіофайлів немає.

## Де що лежить

```
index.html                  шаблон сторінки, підключення шрифтів (Unbounded, Manrope, Playfair Display)
vite.config.js              збірка: розбиття на шматки, режим single
scripts/build-single.mjs    склеює сайт в один HTML-файл
public/locales/             переклади інтерфейсу: ua / ru / en (translation.json)
archive/                    старі файли шаблону, які зараз не використовуються (на всяк випадок)

src/
  main.jsx, App.jsx         точка входу й маршрути (сторінки вантажаться ліниво)
  i18n.jsx                  налаштування перекладів
  components/
    pages/                  сторінки:
      Home.jsx                Головна
      EcoProjects.jsx         Екологія (карта, архів робіт)
      Services.jsx            Блок «Послуги» на сторінці «Екологія» (карусель дверей → кабінет)
      AboutMe.jsx             Про себе
      Portfolio.jsx           Вебісторія (стікери, плівка навичок)
      ContactMe.jsx           Контакти (форма)
      Dashboard.jsx           Демо дашборда підприємства (#/dashboard, вхід з кабінету вебінструментів; дані в helpers/dashboardDemo.jsx)
      Projectpage.jsx         сторінка окремого вебпроєкту
    eco/                    карта (ProjectsMap) і архів робіт
    Navbar, Sidebar, MobileMenu, Footer   меню, праве бокове меню, бургер, підвал
    HardParts.jsx           стікери «Що давалося найважче»
    SkillsFilm.jsx          кіноплівка з навичками
    ThemeToggler.jsx        палітра колірних тем
    utils/sound.jsx         усі звуки сайту
    context/ThemeProvider   мова, темна тема, колірна тема
  helpers/                  ДАНІ САЙТУ: тут правляться тексти й списки
    mapObjects.jsx            об'єкти на карті (тип, адреса, координати, рік, група, вид робіт)
    servicesDoors.jsx         послуги-кабінети: назва, опис, етапи, результат
    ecoProjectsList.jsx       проєкти на сторінці «Екологія»
    workArchive.jsx           стрічка архіву робіт
    projectsList.jsx          старі вебпроєкти
    contacts.jsx              телефон, пошта, соцмережі
  styles/
    styles.scss             глобальні змінні, теми, шрифти
    blocks/*.scss           стилі за блоками (services.scss, web_history.scss, eco.scss…)
  assets/                   картинки та іконки
```

### Типові правки

- **Додати об'єкт на карту:** новий рядок у `src/helpers/mapObjects.jsx`.
- **Змінити послугу чи її етапи:** `src/helpers/servicesDoors.jsx`. Поле `items` містить етапи, `result` описує, що отримує клієнт.
- **Змінити контакти:** `src/helpers/contacts.jsx`.
- **Змінити текст інтерфейсу:** `public/locales/<мова>/translation.json`.

## Захист

- `public/_headers`: політика безпеки. Новий зовнішній сервіс треба дописати туди.
- `src/helpers/copyGuard.js`: захист від копіювання і список власних адрес сайту.
- **Новий домен** треба дописати у `copyGuard.js` (`OWN_HOSTS`, `SITE_URL`) і в `canonical` в `index.html` ще до підключення.

## Продуктивність

- Головна вантажиться одразу. Решта сторінок і карта підвантажуються окремими шматками, а у вільний час браузер тихо завантажує їх наперед.
- React, переклади й Leaflet винесені в окремі файли, щоб довше лежати в кеші браузера.
- Картинки, крім фото на «Про себе», вантажаться ліниво. SVG стиснуті через `svgo`.

## Звуки

Записані звуки лежать у `src/assets/sounds/` (mp3, приведені до однакової гучності). Ліцензії CC0 (без зазначення авторства), крім звуків шестерень і дартсу з Oculus Audio Pack (CC BY 4.0, авторство зазначено нижче):

| Файл | Де звучить | Джерело |
| --- | --- | --- |
| switch-on.mp3, switch-off.mp3 | вимикач у кабінеті «Послуги» | SoundKit by Soundza (light-switch-click, light-switch-click-off), github.com/soundza/soundkit |
| pop.mp3 | стікер лопається | SoundKit by Soundza (cartoon-balloon-pop) |
| crumple.mp3 | стікер «жмакнули» | SoundKit by Soundza (paper-crumple) |
| page-flip.mp3 | аркуш з'являється в кабінеті | SoundKit by Soundza (book-page-flip) |
| door-creak.mp3 | двері кабінету, клік по старому вебпроєкту | Kenney RPG Audio (creak2), kenney.nl |
| dart-thunk.mp3 | дротик влучив у яблучко | Kenney RPG Audio (chop), kenney.nl, CC0 |

| gear-1.mp3, gear-2.mp3 | клацання шестерень лівої плівки | "Oculus Audio Pack 01" by Oculus VR, LLC (https://developers.meta.com/vr/downloads/package/oculus-audio-pack-1/), CC BY 4.0, фрагменти CLOCKTick_ClockCreepy (вирізано окремі «тік»/«так») |
| ouch.mp3 | дартс: «ай!» при влучанні | "Oculus Audio Pack 01" by Oculus VR, LLC, CC BY 4.0, фрагмент VOXMale_Male01Hurt_OS_03 |
| wood-crack.mp3 | дартс: дротик ламається | "Oculus Audio Pack 01" by Oculus VR, LLC, CC BY 4.0, фрагмент 0,28–0,60 с GOREBone_SkullCracking_OS_01 |

Решта звуків синтезується в браузері (src/components/utils/sound.jsx).

Судок на прихованій сторінці `#/obid`: модель на [three.js](https://threejs.org) (MIT), напис складено контурами шрифту Marck Script (SIL OFL).

## Фото

Фото з [Pexels](https://www.pexels.com/license/): безкоштовні для сайту, підпис автора не обов'язковий. Кадровано, частину трохи висвітлено.

| Файл | Де стоїть | Джерело |
| --- | --- | --- |
| backgrounds/barley.webp, barley-mobile.webp | фон першого екрана головної | https://www.pexels.com/photo/29719497/ |
| backgrounds/river.webp, river-mobile.webp | смуга з цитатою на головній | https://www.pexels.com/photo/11110846/ |
| backgrounds/meadow.webp, meadow-mobile.webp | «Обговоримо ваш проєкт?» на головній | https://www.pexels.com/photo/8175835/ |
| backgrounds/leaves.webp, leaves-mobile.webp | фон «Про себе» | https://www.pexels.com/photo/17645960/ |
| backgrounds/fields.webp, fields-mobile.webp | шапка «Екології» | https://www.pexels.com/photo/2794733/ |
| backgrounds/sea.webp, sea-mobile.webp | фон «Контактів» | https://www.pexels.com/photo/36012567/ |
| windows/1.webp | віконце кабінету 1 | https://www.pexels.com/photo/6055542/ |
| windows/2.webp | віконце кабінету 2 | https://www.pexels.com/photo/35254052/ |
| windows/3.webp | віконце кабінету 3 | https://www.pexels.com/photo/18396802/ |
| windows/4.webp | віконце кабінету 4 | https://www.pexels.com/photo/33979035/ |
| windows/5.webp | віконце кабінету 5 | https://www.pexels.com/photo/34607823/ |
