// Фонове фото блока чи сторінки зі світлою (у темній темі темною) вуаллю, щоб текст легко читався.
// Батьківський блок має клас photo_bg_host. Джерела фото — у README.
const PhotoBg = ({ src, mobile, className = "", eager = false, speed }) => (
  <div className={`photo_bg ${className}`} aria-hidden="true">
    <picture className="photo_bg__picture" data-speed={speed}>
      <source media="(max-width: 700px)" srcSet={mobile} />
      <img src={src} alt="" loading={eager ? "eager" : "lazy"} decoding="async" />
    </picture>
  </div>
);

export default PhotoBg;
