// Віконце в кабінеті, яке видно за прочиненими дверима: за ним — справжній краєвид (фото), що пасує до послуги.
// Нерухоме й однакового розміру; світло на нього «лягає» разом із відчиненням дверей (стилі — services.scss).
// Фото квадратні, з Pexels; джерела — у README.
import chimney from "../../assets/windows/1.webp";
import windmills from "../../assets/windows/2.webp";
import bins from "../../assets/windows/3.webp";
import windsock from "../../assets/windows/4.webp";
import city from "../../assets/windows/5.webp";

const views = { 1: chimney, 2: windmills, 3: bins, 4: windsock, 5: city };

const DoorWindow = ({ no, place = "door" }) => (
  <svg className={`door__window${place === "room" ? " room__window" : ""}`} viewBox="0 0 120 134" aria-hidden="true">
    <defs>
      <clipPath id={`dw-clip-${place}-${no}`}><rect x="9" y="9" width="102" height="102" /></clipPath>
    </defs>
    <rect x="1" y="1" width="118" height="118" rx="3" fill="var(--win-frame)" stroke="var(--win-edge)" />
    <g clipPath={`url(#dw-clip-${place}-${no})`}>
      <rect x="9" y="9" width="102" height="102" fill="var(--win-sky)" />
      <image className="door__view" href={views[no]} x="9" y="9" width="102" height="102" preserveAspectRatio="xMidYMid slice" />
    </g>
    {/* рама: хрестовина й підвіконня */}
    <path d="M60 9 V111 M9 34 H111" stroke="var(--win-edge)" strokeWidth="5" />
    <path d="M60 9 V111 M9 34 H111" stroke="var(--win-frame)" strokeWidth="3.4" />
    <rect x="9" y="9" width="102" height="102" fill="none" stroke="var(--win-edge)" />
    <rect x="-4" y="118" width="128" height="9" rx="2" fill="var(--win-frame)" stroke="var(--win-edge)" />
  </svg>
);

export default DoorWindow;
