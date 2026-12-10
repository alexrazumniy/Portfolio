// Налаштування міні-гри «Дартс» у Вебісторії.
// Картинка-«морда» на всю дошку: src/assets/darts-hippo.svg (оригінальний малюнок).
import face from "../assets/darts-hippo.svg"; // власний намальований бегемот
export const TARGET_IMAGE = face;
export const DARTS_PER_ROUND = 5;
// розміри в частках радіуса дошки
export const TARGET_R = 0.27; // мішень, що їздить по морді
export const BULL_R = 0.11; // червоне яблучко
export const DRIFT = 0.5; // як далеко мішень від'їжджає від центру
