import { lazy, Suspense, useEffect } from "react";
import { HashRouter as Router, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./components/pages/Home";
import Footer from "./components/Footer";
import Sidebar from "./components/Sidebar";
import PageTransition from "./components/PageTransition";
import ScrollTop from "./components/ScrollTop";
import PageNav from "./components/PageNav";

// Головна вантажиться одразу, решта сторінок — окремими шматками за потреби
// декоративні віджети (привітання, «минуле IT», візок) не потрібні для першого показу — вантажимо окремо
const Greeting = lazy(() => import("./components/fun/Greeting"));
const ItPast = lazy(() => import("./components/fun/ItPast"));
const TgCart = lazy(() => import("./components/fun/TgCart"));
const DoorTab = lazy(() => import("./components/fun/DoorTab"));
const SkyWidgets = lazy(() => import("./components/fun/SkyWidgets"));

const pages = {
  Portfolio: () => import("./components/pages/Portfolio"),
  Projectpage: () => import("./components/pages/Projectpage"),
  AboutMe: () => import("./components/pages/AboutMe"),
  EcoProjects: () => import("./components/pages/EcoProjects"),
  Services: () => import("./components/pages/Services"),
  ContactMe: () => import("./components/pages/ContactMe"),
  Map: () => import("./components/eco/ProjectsMap"),
};
// після нового деплою старі шматки сайту зникають із сервера: якщо сторінка була відкрита
// і не може довантажити розділ (наприклад, карту), один раз перезавантажуємо її
const reloadOnce = () => {
  if (sessionStorage.getItem("chunkReload")) return;
  sessionStorage.setItem("chunkReload", "1");
  window.location.reload();
};
window.addEventListener("vite:preloadError", (e) => { e.preventDefault(); reloadOnce(); });
setTimeout(() => sessionStorage.removeItem("chunkReload"), 10000);
const lazyRetry = (load) => lazy(() => load().catch((err) => { reloadOnce(); throw err; }));
const Portfolio = lazyRetry(pages.Portfolio);
const Projectpage = lazyRetry(pages.Projectpage);
const AboutMe = lazyRetry(pages.AboutMe);
const EcoProjects = lazyRetry(pages.EcoProjects);
const Services = lazyRetry(pages.Services);
const ContactMe = lazyRetry(pages.ContactMe);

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

const PageFallback = () => <main className="section page_loading" aria-busy="true" />;

// HashRouter, щоб сторінки відкривалися за прямим посиланням на GitHub Pages
const App = () => {
  usePrefetch();
  return (
    <div className="container">
      <Router>
        <Navbar />
        <Sidebar />
        <PageTransition>
          {(location) => (
            <Suspense fallback={<PageFallback />}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/eco_projects" element={<EcoProjects />} />
              <Route path="/services" element={<Services />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/project/:id" element={<Projectpage />} />
              <Route path="/about_me" element={<AboutMe />} />
              <Route path="/contact_me" element={<ContactMe />} />
            </Routes>
            </Suspense>
          )}
        </PageTransition>
        <PageNav />
        <Footer />
        <Suspense fallback={null}>
          <Greeting />
          <ItPast />
          <TgCart />
          <DoorTab />
          <SkyWidgets />
        </Suspense>
        <ScrollTop />
      </Router>
    </div>
  );
};

export default App;
