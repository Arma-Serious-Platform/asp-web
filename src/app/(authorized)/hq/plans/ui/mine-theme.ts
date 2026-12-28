import { SideType } from '@/shared/sdk/types';

/** Виділення загону користувача кольором його сторони. */
type MineTheme = { text: string; chip: string; row: string; pressed: string };

const MINE_THEME: Record<'BLUE' | 'RED', MineTheme> = {
  BLUE: {
    text: 'text-[#a3d0ff]',
    chip: 'bg-blue-500/42',
    row: 'bg-blue-500/17 xl:bg-blue-500/13 xl:shadow-[inset_3px_0_0_var(--color-blue-500)]',
    pressed: 'aria-pressed:bg-blue-500/42 aria-pressed:hover:bg-blue-500/55',
  },
  RED: {
    text: 'text-[#ffb3b3]',
    chip: 'bg-red-500/42',
    row: 'bg-red-500/17 xl:bg-red-500/13 xl:shadow-[inset_3px_0_0_var(--color-red-500)]',
    pressed: 'aria-pressed:bg-red-500/42 aria-pressed:hover:bg-red-500/55',
  },
};

export const getMineTheme = (side?: SideType | null) => MINE_THEME[side === SideType.RED ? 'RED' : 'BLUE'];
