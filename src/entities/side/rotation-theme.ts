import { SideType } from '@/shared/sdk/types';

/**
 * Приглушені кольори сторони ротації (Сторона 1 / Сторона 2).
 * Це не колір фракції в місії: синя Сторона 1 може грати за червону фракцію.
 */
type RotationTheme = {
  /** Тло та текст мітки. */
  badge: string;
  text: string;
  /** Обведення: виділяє сторону користувача. */
  edge: string;
};

const ROTATION_THEME: Record<'BLUE' | 'RED' | 'NEUTRAL', RotationTheme> = {
  BLUE: {
    badge: 'bg-[#182a47] text-[#a3d0ff]',
    text: 'text-[#a3d0ff]',
    edge: 'ring-1 ring-inset ring-blue-400/45',
  },
  RED: {
    badge: 'bg-[#471c21] text-[#ffb3b3]',
    text: 'text-[#ffb3b3]',
    edge: 'ring-1 ring-inset ring-red-400/45',
  },
  NEUTRAL: {
    badge: 'bg-[#2e2e31] text-zinc-200',
    text: 'text-zinc-200',
    edge: 'ring-1 ring-inset ring-zinc-300/40',
  },
};

export const getRotationTheme = (type?: SideType | null): RotationTheme =>
  type === SideType.BLUE || type === SideType.RED ? ROTATION_THEME[type] : ROTATION_THEME.NEUTRAL;
