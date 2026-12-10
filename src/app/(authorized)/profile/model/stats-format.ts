import dayjs from 'dayjs';
import 'dayjs/locale/uk';

const numberFormat = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 2 });

export const formatNumber = (value: number) => numberFormat.format(value);

export const formatRatio = (value: number, total: number) =>
  formatNumber(total > 0 ? Math.round((value / total) * 10) / 10 : 0);

/** Форма слова для числа: 1 місія, 2 місії, 5 місій. */
export const pluralize = (count: number, [one, few, many]: [string, string, string]) => {
  const tens = count % 100;
  const units = count % 10;

  if (units === 1 && tens !== 11) return one;
  if (units >= 2 && units <= 4 && (tens < 12 || tens > 14)) return few;
  return many;
};

export const formatDay = (date: string | Date, format = 'D MMMM YYYY') => {
  const day = dayjs(date);
  return day.isValid() ? day.locale('uk').format(format) : '—';
};

export const formatPeriod = (from: string, to: string) => {
  if (from === to) return formatDay(from);
  const isSameYear = from.slice(0, 4) === to.slice(0, 4);
  return `${formatDay(from, isSameYear ? 'D MMMM' : undefined)} – ${formatDay(to)}`;
};

/** `YYYY-MM` у назву місяця. */
export const formatMonth = (month: string, format = 'MMMM YYYY') => formatDay(`${month}-01`, format);

/** Сервіс віддає зброю разом із боєприпасом: `СВД [10Птр. СВД 7Н1]`. */
export const parseWeapon = (weapon: string) => {
  const match = weapon.match(/^(.*\S)\s*\[([^[\]]*)\]$/);
  return match ? { name: match[1], ammo: match[2].trim() } : { name: weapon || 'Невідомо', ammo: '' };
};

/** `VTG_Black_Dawn_130_v7` складається з тегу, назви, кількості гравців і версії. */
export const getMissionTitle = (name: string) => {
  const title = name
    .replace(/^VTG_/i, '')
    .replace(/_\d+_v[\w.]+$/i, '')
    .replaceAll('_', ' ')
    .trim();
  return title || name || 'Без назви';
};

// Лише ті мапи, назву яких не можна скласти з коду.
const WORLD_TITLES: Record<string, string> = {
  abramia: 'Isla Abramia',
  chernarus: 'Чорнорусь',
  chernarus_a3: 'Чорнорусь',
  chernarus_summer: 'Чорнорусь (літо)',
  chernarus_winter: 'Чорнорусь (зима)',
  chernarusredux: 'Chernarus Redux',
  cup_chernarus_a3: 'Чорнорусь',
  enoch: 'Livonia',
  islapera: 'Isla Pera',
  ivanivkovasummer: 'Ivanivkova (літо)',
  ivanivokova: 'Ivanivkova',
  rhspkl: 'Prei Khmaoch Luong',
  sara: 'Sahrani',
  vt7: 'Virolahti',
  woodland_acr: 'Bystrica',
  zargabad: 'Zargabad',
};

export const getWorldTitle = (world: string) => {
  const code = world.toLowerCase();
  if (WORLD_TITLES[code]) return WORLD_TITLES[code];

  const season = code.match(/_(winter|summer)$/)?.[1];
  const title = code
    .replace(/^(cup|gc|juju|vtf|wl)_/, '')
    .replace(/_(a3|winter|summer)$/, '')
    .split('_')
    .filter(Boolean)
    .map(word => word[0].toUpperCase() + word.slice(1))
    .join(' ');

  if (!title) return 'Невідома мапа';
  return season ? `${title} (${season === 'winter' ? 'зима' : 'літо'})` : title;
};

const SIDE_TITLES: Record<string, string> = {
  WEST: 'Синя',
  EAST: 'Червона',
  GUER: 'Зелена',
  CIV: 'Цивільні',
};

export const getSideTitle = (side: string) => SIDE_TITLES[side.toUpperCase()] ?? (side || '—');
