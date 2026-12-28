import { MissionGameSide, SideType } from '@/shared/sdk/types';

/** Кольори сторони. Основні насичені (500), як теги загонів на всьому сайті. */
export type SideTheme = {
  text: string;
  /** Напис, що має виділятися: обраний загін, позивний. Для нейтральної сторони білий. */
  strongText: string;
  /** Світло на фоні сторінки: йде з того боку, за який грає сторона. */
  light: string;
  /** Обраний пункт: перемикач, чат, власне повідомлення. */
  active: string;
  /** Обраний перемикач, позначений aria-pressed. */
  pressed: string;
  /** Тло заголовка сторони. */
  header: string;
  /** Колір, що згасає донизу: шапка картки сторони. Разом з bg-linear-to-b. */
  fade: string;
  /** Риска під відкритою вкладкою. */
  border: string;
  /** Стовпчики та смуги статистики. */
  bar: string;
  softBar: string;
  /** Обведення при наведенні й фокусі. */
  ring: string;
  /** Світіння за контуром емблеми. */
  glow: string;
  /** Те саме світіння для круглих емблем без власного контуру. */
  halo: string;
};

type SideKey = 'BLUE' | 'RED' | 'GREEN' | 'NEUTRAL';

export const SIDE_THEME: Record<SideKey, SideTheme> = {
  BLUE: {
    text: 'text-blue-500',
    strongText: 'text-blue-500',
    light: 'bg-[radial-gradient(70vw_680px_at_-5%_30%,rgba(59,130,246,0.48),transparent_72%)]',
    active: 'bg-blue-500/30',
    pressed: 'aria-pressed:bg-blue-500/50 aria-pressed:text-white',
    header: 'bg-blue-500/24',
    fade: 'from-blue-500/22',
    border: 'border-blue-500',
    bar: 'bg-blue-500',
    softBar: 'bg-blue-500/50',
    ring: 'hover:ring-blue-500 focus-visible:ring-blue-500 data-popup-open:ring-blue-500',
    glow: 'drop-shadow-[0_0_var(--glow-size)_rgba(59,130,246,0.9)]',
    halo: 'shadow-[0_0_18px_3px_rgba(59,130,246,0.9)]',
  },
  RED: {
    text: 'text-red-500',
    strongText: 'text-red-500',
    light: 'bg-[radial-gradient(70vw_680px_at_105%_30%,rgba(239,68,68,0.45),transparent_72%)]',
    active: 'bg-red-500/30',
    pressed: 'aria-pressed:bg-red-500/50 aria-pressed:text-white',
    header: 'bg-red-500/24',
    fade: 'from-red-500/22',
    border: 'border-red-500',
    bar: 'bg-red-500',
    softBar: 'bg-red-500/50',
    ring: 'hover:ring-red-500 focus-visible:ring-red-500 data-popup-open:ring-red-500',
    glow: 'drop-shadow-[0_0_var(--glow-size)_rgba(239,68,68,0.9)]',
    halo: 'shadow-[0_0_18px_3px_rgba(239,68,68,0.9)]',
  },
  GREEN: {
    text: 'text-green-500',
    strongText: 'text-green-500',
    light: 'bg-[radial-gradient(70vw_680px_at_50%_0%,rgba(34,197,94,0.4),transparent_72%)]',
    active: 'bg-green-500/30',
    pressed: 'aria-pressed:bg-green-500/50 aria-pressed:text-white',
    header: 'bg-green-500/24',
    fade: 'from-green-500/22',
    border: 'border-green-500',
    bar: 'bg-green-500',
    softBar: 'bg-green-500/50',
    ring: 'hover:ring-green-500 focus-visible:ring-green-500 data-popup-open:ring-green-500',
    glow: 'drop-shadow-[0_0_var(--glow-size)_rgba(34,197,94,0.9)]',
    halo: 'shadow-[0_0_18px_3px_rgba(34,197,94,0.9)]',
  },
  NEUTRAL: {
    text: 'text-zinc-300',
    strongText: 'text-white',
    light: 'bg-[radial-gradient(70vw_680px_at_-5%_30%,rgba(161,161,170,0.3),transparent_72%)]',
    active: 'bg-white/15',
    pressed: 'aria-pressed:bg-white/16 aria-pressed:text-white',
    header: 'bg-white/10',
    fade: 'from-white/10',
    border: 'border-zinc-400',
    bar: 'bg-zinc-300',
    softBar: 'bg-zinc-300/45',
    ring: 'hover:ring-zinc-300 focus-visible:ring-zinc-300 data-popup-open:ring-zinc-300',
    glow: 'drop-shadow-[0_0_var(--glow-size)_rgba(161,161,170,1)]',
    halo: 'shadow-[0_0_18px_3px_rgba(161,161,170,1)]',
  },
};

/** Кольори сторони загону або сторони в місії. Без сторони — нейтральні. */
export const getSideTheme = (side?: SideType | MissionGameSide | null): SideTheme =>
  side && side in SIDE_THEME ? SIDE_THEME[side as SideKey] : SIDE_THEME.NEUTRAL;
