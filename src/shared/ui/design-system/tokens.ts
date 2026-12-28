/**
 * Спільні класи нових сторінок: профілю, загонів, місій.
 * Нова сторінка бере звідси блоки, заголовки, кнопки й перемикачі, а не пише свої.
 */

/** Відступ сторінки від країв екрана: такий самий, як у шапки сайту. */
export const PAGE_GUTTER_CLASS_NAME = 'px-3 sm:px-4 lg:px-5';

/** Ширина вмісту сторінки: як у шапки сайту, 1280px, а з 1536px екрана 1536px. */
export const PAGE_WIDTH_CLASS_NAME = 'mx-auto w-full max-w-7xl 2xl:max-w-(--breakpoint-2xl)';

/** Висота будь-якого елемента керування: кнопки, поля, списку, групи перемикачів.
 *  Однакова, щоб в одному рядку нічого не стирчало: на телефоні під палець, на комп'ютері компактніша. */
export const CONTROL_HEIGHT_CLASS_NAME = 'h-11 sm:h-10';

/** Обведення елемента, на якому фокус клавіатури. */
export const FOCUS_RING_CLASS_NAME = 'outline-none focus-visible:ring-2 focus-visible:ring-lime-500';

/** Тло картки без відступів. */
export const CARD_CLASS_NAME = 'rounded-2xl bg-white/5.5';

/** Картка з вмістом. */
export const BLOCK_CLASS_NAME = `${CARD_CLASS_NAME} px-4 py-3.5 sm:px-5`;

/** Картка, у якій лише список рядків. */
export const LIST_CLASS_NAME = `${CARD_CLASS_NAME} px-4 py-1.5 sm:px-5 sm:py-1`;

/** Порожній стан: «нічого не знайдено», «ще немає». */
export const EMPTY_BLOCK_CLASS_NAME = `${CARD_CLASS_NAME} px-5 py-9 text-center`;

/** Відступ під вкладками і між картками. */
export const PANEL_CLASS_NAME = 'grid gap-2.5 pt-2.5';

/** Надзаголовок над заголовком блока: «Склад сторін», «Опис». */
export const EYEBROW_CLASS_NAME = 'text-[13px] leading-tight font-bold tracking-[0.14em] text-lime-400 uppercase';

/** Заголовок картки. */
export const HEADING_CLASS_NAME = 'text-[1.3125rem] leading-tight font-bold tracking-tight';

/** Кнопка. Те саме, що Button size="md". */
export const BUTTON_CLASS_NAME = `${CONTROL_HEIGHT_CLASS_NAME} rounded-lg px-4 text-base font-semibold has-[>svg]:px-4`;

/** Велика кнопка дії в шапці сторінки. */
export const ACTION_CLASS_NAME = `${CONTROL_HEIGHT_CLASS_NAME} rounded-lg px-5 text-base font-semibold has-[>svg]:px-5`;

/** Сіра кнопка. Те саме, що Button variant="soft" size="md". */
export const SOFT_BUTTON_CLASS_NAME = `${BUTTON_CLASS_NAME} border-transparent bg-white/10 text-white hover:border-transparent hover:bg-white/20`;

/** Квадратна сіра кнопка зі значком або логотипом соцмережі. */
export const ICON_BUTTON_CLASS_NAME =
  'size-11 shrink-0 rounded-lg border-transparent bg-white/10 px-0 hover:border-transparent hover:bg-white/20 has-[>svg]:px-0 sm:size-10 [&_img]:size-5 [&_svg:not([class*=size-])]:size-5';

/** Кнопка-посилання: «Показати ще», «Уся статистика». */
export const TEXT_BUTTON_CLASS_NAME = `min-h-11 sm:min-h-9 cursor-pointer self-start rounded-md text-left font-semibold hover:underline ${FOCUS_RING_CLASS_NAME}`;

/** Група перемикачів. */
export const SEGMENT_GROUP_CLASS_NAME = 'flex rounded-[10px] bg-black/35 p-0.75';

/** Висота перемикача в групі: разом з відступом групи дає CONTROL_HEIGHT_CLASS_NAME. */
export const SEGMENT_HEIGHT_CLASS_NAME = 'h-9.5 sm:h-8.5';

/** Перемикач у групі. Обраний отримує колір сторони (SIDE_THEME.active або .pressed) чи сірий SEGMENT_PRESSED_CLASS_NAME. */
export const SEGMENT_CLASS_NAME = `shrink-0 cursor-pointer rounded-lg font-semibold text-zinc-300 transition-colors hover:text-white focus-visible:ring-inset ${FOCUS_RING_CLASS_NAME}`;

/** Обраний перемикач без кольору сторони, позначений aria-pressed. */
export const SEGMENT_PRESSED_CLASS_NAME = 'aria-pressed:bg-white/16 aria-pressed:text-white';

/** Поле введення. */
export const FIELD_CLASS_NAME = `${CONTROL_HEIGHT_CLASS_NAME} w-full rounded-lg bg-white/8 px-3.5 text-base text-white transition-colors placeholder:text-zinc-400 hover:bg-white/14 ${FOCUS_RING_CLASS_NAME}`;

/** Список вибору (рідний select). */
export const SELECT_CLASS_NAME = `${FIELD_CLASS_NAME} cursor-pointer appearance-none pr-10 text-ellipsis scheme-dark [&>option]:bg-neutral-800`;
