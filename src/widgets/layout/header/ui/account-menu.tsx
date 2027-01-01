'use client';

import { FC, ReactNode, useState } from 'react';
import { ChevronDownIcon, LogOutIcon, MapIcon, ShieldUserIcon, UserIcon, UsersIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import NextLink from 'next/link';

import { session } from '@/entities/session/session.state';
import { UserModel } from '@/entities/user/user.model';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { ROUTES } from '@/shared/config/routes';
import { User } from '@/shared/sdk/types';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { Menu, MenuItem, MenuSeparator } from '@/shared/ui/moleculas/menu';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { cn } from '@/shared/utils/cn';

const getFirstAdminRoute = () => {
  if (session.canManageUsers) return ROUTES.admin.users;
  if (session.canManageWeekends) return ROUTES.admin.weekends;
  if (session.canManageNews) return ROUTES.admin.news;
  if (session.canManageIslands) return ROUTES.admin.islands;
  if (session.canManageServers) return ROUTES.admin.servers;
  if (session.canManageSquadsAndSides) return ROUTES.admin.squads;
  if (session.canManageRules) return ROUTES.admin.rules;
  if (session.canManageSpecializations) return ROUTES.admin.specializations;
  if (session.canManageAchievements) return ROUTES.admin.achievements;
  if (session.canManageApiKeys) return ROUTES.admin.apiKeys;
  if (session.canManageSsoClients) return ROUTES.admin.apps;
  if (session.canAccessBotNotifications) return ROUTES.admin.bots;

  return ROUTES.home;
};

/** Розділи акаунта, доступні цьому гравцеві. */
const getAccountLinks = (user: User) => {
  const links: ({ label: string; href: string; icon: ReactNode } | false)[] = [
    { label: 'Профіль', href: `${ROUTES.user.profile}?tab=profile`, icon: <UserIcon /> },
    Boolean(user.squad) && { label: 'Мій загін', href: `${ROUTES.user.profile}?tab=squad`, icon: <UsersIcon /> },
    Boolean(user._count?.missions) && {
      label: 'Мої місії',
      href: `${ROUTES.missions.root}?authorId=${user.id}`,
      icon: <MapIcon />,
    },
    session.isHasAdminPanelAccess && {
      label: 'Адміністрування',
      href: getFirstAdminRoute(),
      icon: <ShieldUserIcon />,
    },
  ];

  return links.filter(link => link !== false);
};

const AccountCard: FC<{ user: User; isSmall?: boolean; className?: string }> = ({ user, isSmall, className }) => (
  <div className={cn('flex items-center gap-3', isSmall && 'gap-2.5', className)}>
    <img
      src={user.avatar?.url || '/images/avatar.jpg'}
      alt=""
      width={44}
      height={44}
      className={cn('size-11 shrink-0 rounded-[10px] object-cover', isSmall && 'size-9 rounded-lg')}
    />
    <div className="min-w-0 leading-tight">
      <UserNicknameText
        user={user}
        link={false}
        className={cn('block text-lg font-bold whitespace-normal wrap-anywhere', isSmall && 'text-base leading-tight')}
      />
      <span className={cn('block text-[0.9375rem] text-zinc-300', isSmall && 'text-[0.8125rem]')}>
        {UserModel.getRoleText(user.roles)}
      </span>
    </div>
  </div>
);

const LogoutDialog: FC<{ open: boolean; onOpenChange: (open: boolean) => void }> = ({ open, onOpenChange }) => {
  const handleLogout = async () => {
    onOpenChange(false);
    await session.logout();
  };

  return (
    <ConfirmDialog
      danger
      open={open}
      onOpenChange={onOpenChange}
      title="Вийти з акаунта?"
      confirmLabel="Вийти"
      onConfirm={() => void handleLogout()}>
      <DialogLead>Щоб повернутися, потрібно буде увійти знову.</DialogLead>
    </ConfirmDialog>
  );
};

/** Кнопка з ім'ям у шапці та меню акаунта. */
export const AccountMenu: FC<{ className?: string }> = observer(({ className }) => {
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const user = session.user?.data;

  if (!session.isAuthorized || !user) return null;

  return (
    <>
      <Menu
        title="Мій акаунт"
        className="w-54 min-w-0"
        header={<AccountCard isSmall user={user} className="mx-1 mb-1.5 border-b border-white/10 px-1 pt-1.5 pb-2.5" />}
        trigger={
          <button
            type="button"
            className={cn(
              FOCUS_RING_CLASS_NAME,
              'group flex h-11 cursor-pointer items-center gap-2.5 rounded-[10px] pr-2.5 pl-1.5 text-base font-semibold text-white transition-colors hover:bg-white/10 focus-visible:ring-inset data-[state=open]:bg-white/10',
              className,
            )}>
            <img
              src={user.avatar?.url || '/images/avatar.jpg'}
              alt=""
              width={32}
              height={32}
              className="size-8 shrink-0 rounded-lg object-cover"
            />
            <UserNicknameText user={user} link={false} />
            <ChevronDownIcon
              aria-hidden
              className="size-4 text-zinc-300 transition-transform group-data-[state=open]:rotate-180"
            />
          </button>
        }>
        {getAccountLinks(user).map(link => (
          <MenuItem key={link.label} isSmall icon={link.icon} href={link.href}>
            {link.label}
          </MenuItem>
        ))}
        <MenuSeparator />
        <MenuItem danger isSmall icon={<LogOutIcon />} onSelect={() => setIsLogoutOpen(true)}>
          Вийти
        </MenuItem>
      </Menu>
      <LogoutDialog open={isLogoutOpen} onOpenChange={setIsLogoutOpen} />
    </>
  );
});

const TILE_CLASS_NAME = cn(
  FOCUS_RING_CLASS_NAME,
  'flex min-h-11.5 min-w-0 cursor-pointer items-center gap-2.5 rounded-[10px] bg-white/7 px-3 py-1.5 text-left text-base leading-tight font-semibold text-white transition-colors hover:bg-white/14 active:bg-white/14 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-zinc-300',
);

/** Акаунт у меню на телефоні: ті самі розділи, видимі одразу. Гостю показує вхід і реєстрацію. */
export const MobileAccount: FC<{ className?: string; onNavigate: () => void }> = observer(
  ({ className, onNavigate }) => {
    const [isLogoutOpen, setIsLogoutOpen] = useState(false);
    const user = session.user?.data;

    if (!session.isSessionReady) return null;

    if (!session.isAuthorized || !user) {
      return (
        <section aria-label="Акаунт" className={cn('grid grid-cols-2 gap-1.5 p-3.5', className)}>
          <NextLink
            data-slot="button"
            href={ROUTES.auth.login}
            onClick={onNavigate}
            className={cn(TILE_CLASS_NAME, 'justify-center bg-lime-700 hover:bg-lime-600 active:bg-lime-600')}>
            Увійти
          </NextLink>
          <NextLink
            data-slot="button"
            href={ROUTES.auth.signup}
            onClick={onNavigate}
            className={cn(TILE_CLASS_NAME, 'justify-center')}>
            Реєстрація
          </NextLink>
        </section>
      );
    }

    const links = getAccountLinks(user);

    return (
      <section aria-label="Акаунт" className={cn('p-2 pt-0', className)}>
        <AccountCard user={user} className="px-1.5 py-3" />
        <div className="grid grid-cols-2 gap-1.5">
          {links.map(link => (
            <NextLink
              key={link.label}
              data-slot="button"
              href={link.href}
              onClick={onNavigate}
              className={TILE_CLASS_NAME}>
              {link.icon}
              {link.label}
            </NextLink>
          ))}
          <button
            type="button"
            className={cn(
              TILE_CLASS_NAME,
              'text-red-300 [&_svg]:text-red-300',
              links.length % 2 === 0 && 'col-span-2 justify-center',
            )}
            onClick={() => setIsLogoutOpen(true)}>
            <LogOutIcon />
            Вийти
          </button>
        </div>
        <LogoutDialog open={isLogoutOpen} onOpenChange={setIsLogoutOpen} />
      </section>
    );
  },
);
