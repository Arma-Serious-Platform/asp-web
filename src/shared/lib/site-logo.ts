export const SITE_LOGO = '/images/logo.webp';
export const SITE_LOGO_WINTER = '/images/logo-winter.webp';

/** Грудень, січень, лютий (номер місяця 1–12). */
const WINTER_MONTHS = new Set([12, 1, 2]);

/**
 * Місяць рахуємо за київським часом, а не за часовим поясом сервера чи браузера:
 * так SSR і клієнт отримують однаковий результат і не виникає hydration mismatch.
 */
const getKyivMonth = (date: Date) =>
  Number(new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: 'Europe/Kyiv' }).format(date));

export const isWinterSeason = (date: Date = new Date()) => WINTER_MONTHS.has(getKyivMonth(date));

/** Логотип сайту з урахуванням сезону. Фавікон сюди навмисно не входить. */
export const getSiteLogo = (date: Date = new Date()) => (isWinterSeason(date) ? SITE_LOGO_WINTER : SITE_LOGO);
