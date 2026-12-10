import { UserRole } from '@/shared/sdk/types';

/** Ті самі кольори ролей, що й на всьому сайті, але світліші: на темному фоні напис має читатися. */
export const HERO_ROLE_COLORS: Record<UserRole, string> = {
  [UserRole.OWNER]: 'text-red-600',
  [UserRole.SERVER_ADMIN]: 'text-orange-500',
  [UserRole.UVK]: 'text-emerald-500',
  [UserRole.TECH_ADMIN]: 'text-purple-400',
  [UserRole.GAME_ADMIN]: 'text-red-400',
  [UserRole.MINI_ADMIN]: 'text-blue-400',
  [UserRole.MISSION_REVIEWER]: 'text-amber-200',
  [UserRole.USER]: 'text-white',
};
