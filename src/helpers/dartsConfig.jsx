// Налаштування міні-гри «Дартс» у Вебісторії.
// Щоб поставити свою картинку в центр мішені: покладіть файл у src/assets/ (наприклад, darts-face.webp)
// і замініть TARGET_IMAGE = null на:
//   import face from "../assets/darts-face.webp";  export const TARGET_IMAGE = face;
import face from "../assets/darts-face.webp";
export const TARGET_IMAGE = face;
// радіус круглої картинки (частка мішені): зовнішні кільця лишаються видимими
export const FACE_R = 0.55;
export const DARTS_PER_ROUND = 5;
// очки за кільця, від центру назовні (радіус у частках від радіуса мішені)
export const RINGS = [
  { r: 0.12, points: 50 },
  { r: 0.3, points: 25 },
  { r: 0.55, points: 10 },
  { r: 0.8, points: 5 },
  { r: 1, points: 1 },
];
