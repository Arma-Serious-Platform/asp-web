import {
  AppWindowIcon,
  BotIcon,
  CalendarIcon,
  KeyRoundIcon,
  LucideIcon,
  MapPinIcon,
  MedalIcon,
  NewspaperIcon,
  ServerIcon,
  SwordIcon,
  TrophyIcon,
  UserIcon,
  UsersIcon,
} from 'lucide-react';

import { session } from '@/entities/session/session.state';
import { ROUTES } from '@/shared/config/routes';

export type AdminSection = {
  href: string;
  label: string;
  icon: LucideIcon;
  canAccess: () => boolean;
};

/** Розділи адмінки за змістом. Сторінка «Правила» навмисно не в меню. */
const SECTION_GROUPS: AdminSection[][] = [
  [
    { href: ROUTES.admin.users, label: 'Гравці', icon: UserIcon, canAccess: () => session.canManageUsers },
    { href: ROUTES.admin.squads, label: 'Загони', icon: UsersIcon, canAccess: () => session.canManageSquadsAndSides },
    { href: ROUTES.admin.sides, label: 'Сторони', icon: SwordIcon, canAccess: () => session.canManageSquadsAndSides },
  ],
  [
    { href: ROUTES.admin.weekends, label: 'Анонси', icon: CalendarIcon, canAccess: () => session.canManageWeekends },
    { href: ROUTES.admin.news, label: 'Новини', icon: NewspaperIcon, canAccess: () => session.canManageNews },
  ],
  [
    { href: ROUTES.admin.servers, label: 'Сервери', icon: ServerIcon, canAccess: () => session.canManageServers },
    { href: ROUTES.admin.islands, label: 'Острови', icon: MapPinIcon, canAccess: () => session.canManageIslands },
  ],
  [
    {
      href: ROUTES.admin.specializations,
      label: 'Спеціалізації',
      icon: MedalIcon,
      canAccess: () => session.canManageSpecializations,
    },
    {
      href: ROUTES.admin.achievements,
      label: 'Нагороди',
      icon: TrophyIcon,
      canAccess: () => session.canManageAchievements,
    },
  ],
  [
    {
      href: ROUTES.admin.bots,
      label: 'Боти-месенджери',
      icon: BotIcon,
      canAccess: () => session.canAccessBotNotifications,
    },
    { href: ROUTES.admin.apiKeys, label: 'API ключі', icon: KeyRoundIcon, canAccess: () => session.canManageApiKeys },
    { href: ROUTES.admin.apps, label: 'Додатки', icon: AppWindowIcon, canAccess: () => session.canManageSsoClients },
  ],
];

/** Розділи, доступні тому, хто дивиться. Викликайте всередині observer. */
export const getAvailableSectionGroups = () =>
  SECTION_GROUPS.map(group => group.filter(section => section.canAccess())).filter(group => group.length > 0);
