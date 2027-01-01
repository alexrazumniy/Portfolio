import { Suspense, useContext, useEffect } from "react";
import { HashRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ThemeContext } from "./components/context/ThemeProvider";

import Navbar from "./components/Navbar";
import Home from "./components/pages/Home";
import GamePage from "./components/pages/GamePage";
import NotFound from "./components/pages/NotFound";
import Footer from "./components/Footer";
import Sidebar from "./components/Sidebar";
import PageTransition from "./components/PageTransition";
import ScrollTop from "./components/ScrollTop";
import PageNav from "./components/PageNav";
import EdgeCalm from "./components/EdgeCalm";
import DoorTab from "./components/fun/DoorTab";
import { Guard, lazyDecor, lazyPage, restoreSpot } from "./helpers/safeLazy";

// Головна вантажиться одразу, решта сторінок — окремими шматками за потреби
// декоративні віджети (привітання, «минуле IT», візок) не потрібні для першого показу — вантажимо окремо
const Greeting = lazyDecor(() => import("./components/fun/Greeting"));
const ItPast = lazyDecor(() => import("./components/fun/ItPast"));
const TgCart = lazyDecor(() => import("./components/fun/TgCart"));
const SkyWidgets = lazyDecor(() => import("./components/fun/SkyWidgets"));

const pages = {
  Portfolio: () => import("./components/pages/Portfolio"),
  Games: () => import("./components/pages/Games"),
  Projectpage: () => import("./components/pages/Projectpage"),
  AboutMe: () => import("./components/pages/AboutMe"),
  EcoProjects: () => import("./components/pages/EcoProjects"),
  ContactMe: () => import("./components/pages/ContactMe"),
  Map: () => import("./components/eco/ProjectsMap"),
};
const Portfolio = lazyPage(pages.Portfolio);
const Games = lazyPage(pages.Games);
const Projectpage = lazyPage(pages.Projectpage);
const AboutMe = lazyPage(pages.AboutMe);
const EcoProjects = lazyPage(pages.EcoProjects);
const ContactMe = lazyPage(pages.ContactMe);
// прихована сторінка: у меню її немає, наперед не вантажимо
const LunchBox = lazyPage(() => import("./components/pages/LunchBox"));
// демо дашборда: вхід з кабінету вебінструментів, наперед не вантажимо
const Dashboard = lazyPage(() => import("./components/pages/Dashboard"));

// коли браузер вільний — тихо підвантажуємо інші сторінки, щоб перехід був миттєвим
const usePrefetch = () => {
  useEffect(() => {
    const conn = navigator.connection;
    // економія трафіку або повільний зв'язок — нічого наперед не вантажимо
    if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ""))) return;
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
    const run = () => idle(() => Object.values(pages).forEach((load) => load().catch(() => {})));
    if (document.readyState === "complete") run();
    else window.addEventListener("load", run, { once: true });
  }, []);
};

// незмінний об'єкт: новий на кожен рендер змушував би перенаправлення спрацьовувати повторно
const TO_DOORS = { toDoors: true };

const PageFallback = () => <main className="section page_loading" aria-busy="true" />;

const HOME = { ua: "На головну", ru: "На главную", en: "To the home page" };

// HashRouter, щоб сторінки відкривалися за прямим посиланням на GitHub Pages
const App = () => {
  usePrefetch();
  useEffect(restoreSpot, []);
  const { language } = useContext(ThemeContext);
  return (
    <div className="container">
      <Router>
        <Navbar />
        <Sidebar />
        <PageTransition>
          {(location) => (
            // збій однієї сторінки не зачіпає шапку, меню й інші сторінки
            <Guard key={location.pathname} kind="page" back={{ to: "/", label: HOME[language] || HOME.ua }}>
            <Suspense fallback={<PageFallback />}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/eco_projects" element={<EcoProjects />} />
              {/* окремої сторінки послуг немає: старі посилання ведуть до дверей у розділі «Екологія» */}
              <Route path="/services" element={<Navigate to="/eco_projects" replace state={TO_DOORS} />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/games" element={<Games />} />
              <Route path="/game/:id" element={<GamePage />} />
              <Route path="/project/:id" element={<Projectpage />} />
              <Route path="/about_me" element={<AboutMe />} />
              <Route path="/contact_me" element={<ContactMe />} />
              <Route path="/obid" element={<LunchBox />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
            </Guard>
          )}
        </PageTransition>
        <PageNav />
        <Footer />
        <Suspense fallback={null}>
          <Guard silent><Greeting /></Guard>
          <Guard silent><ItPast /></Guard>
          <Guard silent><TgCart /></Guard>
          <Guard silent><SkyWidgets /></Guard>
        </Suspense>
        <DoorTab fab />
        <ScrollTop />
        <EdgeCalm />
      </Router>
    </div>
  );
};

export default App;
