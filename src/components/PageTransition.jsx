import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { playSteps } from "./utils/sound.jsx";

// Плавне перемикання сторінок: стара тихо зникає, нова м'яко з'являється
const PageTransition = ({ children }) => {
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const [stage, setStage] = useState("in");

  useEffect(() => {
    if (location.pathname !== displayLocation.pathname) {
      setStage("out");
      playSteps();
    } else {
      // потрібна сторінка вже показана — вона не може лишитися прихованою (напр., після перенаправлення)
      setStage("in");
    }
  }, [location, displayLocation]);

  const handleAnimationEnd = () => {
    if (stage === "out") {
      window.scrollTo(0, 0);
      setDisplayLocation(location);
      setStage("in");
    }
  };

  return (
    <div className={`page page--${stage}`} onAnimationEnd={handleAnimationEnd}>
      {children(displayLocation)}
    </div>
  );
};

export default PageTransition;
