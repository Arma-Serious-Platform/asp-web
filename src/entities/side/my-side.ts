import { session } from '@/entities/session/session.state';
import { SideType } from '@/shared/sdk/types';

/** Чи це сторона загону користувача. Без загону або без сторони — ні. */
export const isMySide = (side?: { id: string } | null): boolean => {
  const mySide = session.user?.data.squad?.side;

  return Boolean(side && mySide && mySide.type !== SideType.UNASSIGNED && mySide.id === side.id);
};
