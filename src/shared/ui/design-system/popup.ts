/**
 * Спільні класи всього, що відкривається поверх сторінки: списки, меню, календар, вікна.
 */

/** Тло списку, меню чи календаря на комп'ютері. */
export const POPUP_CLASS_NAME =
  'rounded-[14px] bg-[#262a29] text-white shadow-[0_18px_50px_rgba(0,0,0,0.7)] ring-1 ring-white/10 outline-none';

/** Те саме на телефоні: панель знизу екрана на всю ширину. */
export const SHEET_CLASS_NAME =
  'rounded-t-[20px] bg-[#262a29] pb-[env(safe-area-inset-bottom)] text-white outline-none';

/** Рядок списку або меню. На телефоні вищий, під палець. */
export const POPUP_ROW_CLASS_NAME =
  'flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-[9px] px-3 py-1.5 text-left text-base leading-tight wrap-anywhere outline-none in-data-sheet:min-h-12 in-data-sheet:text-[1.0625rem]';

/** Прокрутка всередині вікна або списку. */
export const SCROLL_CLASS_NAME =
  'overflow-y-auto overscroll-contain [scrollbar-color:rgba(255,255,255,0.25)_transparent] [scrollbar-width:thin]';

/** Квадратна кнопка вікна: «Закрити», «Прибрати». */
export const POPUP_ICON_BUTTON_CLASS_NAME =
  'grid size-11 shrink-0 cursor-pointer place-items-center rounded-[10px] text-zinc-300 transition-colors outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-lime-500 disabled:pointer-events-none disabled:opacity-40';

/** Червона кнопка незворотної дії. */
export const DANGER_BUTTON_CLASS_NAME =
  'border-red-600 bg-red-700 text-white hover:border-red-500 hover:bg-red-600 focus-visible:ring-red-400';
