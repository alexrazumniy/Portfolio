import { HashRouter as Router, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./components/pages/Home";
import Portfolio from "./components/pages/Portfolio";
import Projectpage from "./components/pages/Projectpage";
import AboutMe from "./components/pages/AboutMe";
import EcoProjects from "./components/pages/EcoProjects";
import Services from "./components/pages/Services";
import Footer from "./components/Footer";
import Sidebar from "./components/Sidebar";
import ContactMe from "./components/pages/ContactMe";
import PageTransition from "./components/PageTransition";

// HashRouter, щоб сторінки відкривалися за прямим посиланням на GitHub Pages
const App = () => {
  return (
    <div className="container">
      <Router>
        <Navbar />
        <Sidebar />
        <PageTransition>
          {(location) => (
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/eco_projects" element={<EcoProjects />} />
              <Route path="/services" element={<Services />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/project/:id" element={<Projectpage />} />
              <Route path="/about_me" element={<AboutMe />} />
              <Route path="/contact_me" element={<ContactMe />} />
            </Routes>
          )}
        </PageTransition>
        <Footer />
      </Router>
    </div>
  );
};

export default App;
