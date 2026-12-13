// Налаштування міні-гри «Дартс» у Вебісторії.
// Картинка-«морда» на всю дошку: src/assets/darts-face.webp; запасний власний малюнок — darts-hippo.svg.
import face from "../assets/darts-face.webp"; // бегемотик, якого надіслав власник сайту
export const TARGET_IMAGE = face;
export const DARTS_PER_ROUND = 10;
// розміри в частках радіуса дошки
export const TARGET_R = 0.2; // мішень, що їздить по морді
export const BULL_R = 0.075; // червоне яблучко
export const DRIFT = 0.5; // як далеко мішень від'їжджає від центру
