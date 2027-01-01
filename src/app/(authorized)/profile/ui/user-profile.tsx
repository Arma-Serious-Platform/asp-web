'use client';

import { observer } from 'mobx-react-lite';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { parseAsString, parseAsStringEnum, useQueryState } from 'nuqs';
import { CSSProperties, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import { UserAdminActionsModals } from '@/app/(authorized)/admin/users';
import { ROUTES } from '@/shared/config/routes';
import { SquadRole, User } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';

import { ProfileTab, SETTINGS_SECTIONS } from '../model/profile-tab';
import { UserProfileState } from '../state/user-profile.state';
import { ChangeAvatarModal } from './change-avatar';
import { ChangeNicknameModal } from './change-nickname';
import { InviteToSquadModal } from './invite-to-squad';
import { ProfileChat } from './profile-chat';
import { EmptyState } from './profile-elements';
import { ProfileHero } from './profile-hero';
import { ProfileOverview } from './profile-overview';
import { ProfileSettings } from './profile-settings';
import { ProfileSkeleton } from './profile-skeleton';
import {
  BUTTON_CLASS_NAME,
  getSideTheme,
  PAGE_GUTTER_CLASS_NAME,
  PAGE_WIDTH_CLASS_NAME,
} from '@/shared/ui/design-system';
import { ProfileTabs } from './profile-tabs';
import { Stats } from './stats';
import { UserSquad } from './user-squad';

type UserProfileProps = {
  model: UserProfileState;
  userIdOrNickname?: string;
};

/** Запрошення для гравця без загону або заявки для тих, хто керує загоном. */
const getSquadCount = (user: User) => {
  const { squad } = user;

  if (!squad) return (user.squadInvites ?? []).filter(invite => invite.status === 'PENDING').length;
  if (squad.leader?.id !== user.id && user.squadRole !== SquadRole.SUBLEADER) return 0;

  return (
    squad.joinRequests?.filter((request: { status: string }) => request.status === 'PENDING').length ??
    squad._count?.joinRequests ??
    0
  );
};

const UserProfile = observer(({ userIdOrNickname, model }: UserProfileProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tab, setTab] = useQueryState(
    'tab',
    parseAsStringEnum<ProfileTab>(Object.values(ProfileTab)).withDefault(ProfileTab.PROFILE),
  );
  const [chatUserId, setChatUserId] = useQueryState('userId', parseAsString);
  const settingsSection = SETTINGS_SECTIONS.includes(tab) ? tab : undefined;
  const ownTab = settingsSection ? ProfileTab.SETTINGS : tab;
  // Other players' profiles only have the overview and stats tabs.
  const activeTab = model.isOwnProfile || tab === ProfileTab.STATS ? ownTab : ProfileTab.PROFILE;
  const { user } = model;
  const theme = getSideTheme(user?.squad?.side?.type);

  useEffect(() => {
    model.init(userIdOrNickname ?? undefined);
  }, [model, userIdOrNickname]);

  useEffect(() => {
    if (!model.isOwnProfile || searchParams.get('steam') !== 'linked') {
      return;
    }

    toast.success('Steam успішно підключено');

    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete('steam');

    const nextQuery = nextParams.toString();
    router.replace(nextQuery ? `${ROUTES.user.profile}?${nextQuery}` : ROUTES.user.profile);
  }, [model.isOwnProfile, router, searchParams]);

  const userId = user?.id;
  const { canModerateOtherUser, revision } = model;
  const [chatTop, setChatTop] = useState<number>();

  // Чат на комп'ютері займає весь екран під вкладками: сторінка доїжджає до них, а прокручуються лише повідомлення.
  useEffect(() => {
    if (activeTab !== ProfileTab.CHAT || !userId) return;

    // Шапка може підрости після завантаження (дата реєстрації), тому місце уточнюється, доки гравець сам не гортає.
    let isMovedByUser = false;
    const stop = () => {
      isMovedByUser = true;
    };
    const place = () => {
      const tabs = document.getElementById('profile-tabs');
      if (!tabs || !window.matchMedia('(width >= 48rem)').matches) return;

      const headerHeight = document.querySelector('header')?.offsetHeight ?? 0;
      setChatTop(headerHeight + tabs.offsetHeight + 22);
      if (!isMovedByUser)
        window.scrollTo({ top: tabs.getBoundingClientRect().top + window.scrollY - headerHeight, behavior: 'instant' });
    };
    const hero = document.getElementById('profile-tabs')?.previousElementSibling;
    const observer = new ResizeObserver(() => place());
    if (hero) observer.observe(hero);
    window.addEventListener('resize', place);
    // Після першого відкриття сторінки Next.js сам повертає її нагору, тому місце ставиться ще раз.
    const timer = window.setTimeout(place, 400);
    const events = ['wheel', 'touchstart', 'keydown'] as const;
    events.forEach(name => window.addEventListener(name, stop, { passive: true }));

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener('resize', place);
      events.forEach(name => window.removeEventListener(name, stop));
    };
  }, [activeTab, userId]);

  // The header shows the sign-up date from the history, so it is loaded on every tab.
  useEffect(() => {
    if (userId) void model.history.load(userId);
  }, [model, userId, revision]);

  useEffect(() => {
    if (userId && canModerateOtherUser) void model.warnings.load(userId);
    else model.warnings.reset();
  }, [canModerateOtherUser, model, userId, revision]);

  const refreshOwnUser = () => model.init(undefined, { refresh: true });

  const refreshOtherUser = () => {
    if (!model.isOwnProfile && userIdOrNickname) {
      void model.init(userIdOrNickname, { refresh: true });
    }
  };

  const handleChangeNicknameSuccess = (nextUser: User) => {
    model.otherUser = nextUser;
    model.revision += 1;

    if (userIdOrNickname !== nextUser.nickname) {
      router.replace(ROUTES.user.profileById(nextUser.nickname));
    }
  };

  const handleSteamDisconnected = async () => {
    await refreshOwnUser();
    await model.stats.load(model.user?.id, {
      silent: true,
      force: true,
      hasSteam: Boolean(model.user?.steamId),
    });
  };

  return (
    <>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-black/45">
        <div className={cn('absolute inset-x-0 top-0 h-[56.25rem]', theme.light)} />
      </div>

      {model.isOwnProfile && (
        <>
          <ChangeAvatarModal model={model.avatar} autoInputClick />
          <ChangeNicknameModal model={model.nickname} user={user ?? null} onSuccess={refreshOwnUser} />
        </>
      )}

      {!model.isOwnProfile && user && <InviteToSquadModal model={model.invite} user={user} />}

      {!model.isOwnProfile && user && (
        <UserAdminActionsModals
          model={model.adminActions}
          onBanSuccess={refreshOtherUser}
          onUnbanSuccess={refreshOtherUser}
          onChangeNicknameSuccess={handleChangeNicknameSuccess}
          onChangeRoleSuccess={refreshOtherUser}
          onIssueWarningSuccess={refreshOtherUser}
          onWarningRemoved={refreshOtherUser}
          onSetUserAchievementsSuccess={(_, achievements) => model.setUserAchievements(achievements)}
        />
      )}

      <div className={cn(PAGE_GUTTER_CLASS_NAME, 'pt-3 pb-10 sm:pt-4 lg:pb-14')}>
        <div className={PAGE_WIDTH_CLASS_NAME}>
          {user ? (
            <>
              <ProfileHero
                model={model}
                user={user}
                onMessage={() =>
                  router.push(`${ROUTES.user.profile}?tab=${ProfileTab.CHAT}&userId=${encodeURIComponent(user.id)}`)
                }
              />

              <ProfileTabs
                tab={activeTab}
                isOwnProfile={model.isOwnProfile}
                squadCount={model.isOwnProfile ? getSquadCount(user) : 0}
                activeClassName={theme.border}
                countClassName={theme.text}
                onChange={nextTab => void setTab(nextTab)}
              />

              <div
                id="profile-panel"
                role="tabpanel"
                aria-labelledby={`profile-tab-${activeTab}`}
                style={chatTop ? ({ '--profile-chat-top': `${chatTop}px` } as CSSProperties) : undefined}>
                {activeTab === ProfileTab.PROFILE && (
                  <ProfileOverview model={model} user={user} onOpenStats={() => void setTab(ProfileTab.STATS)} />
                )}
                {activeTab === ProfileTab.STATS && (
                  <Stats key={user.id} model={model.stats} user={user} isOwnProfile={model.isOwnProfile} />
                )}
                {activeTab === ProfileTab.SQUAD && <UserSquad user={user} onSquadChanged={refreshOwnUser} />}
                {activeTab === ProfileTab.CHAT && (
                  <ProfileChat
                    initialUserId={chatUserId ?? undefined}
                    activeClassName={theme.active}
                    onInitialUserHandled={() => {
                      setChatUserId(null);
                    }}
                  />
                )}
                {activeTab === ProfileTab.SETTINGS && (
                  <ProfileSettings
                    model={model}
                    user={user}
                    section={settingsSection}
                    onSteamDisconnected={handleSteamDisconnected}
                  />
                )}
              </div>
            </>
          ) : model.notFound ? (
            <EmptyState title="Гравця не знайдено" description="Можливо, позивний змінився або посилання неправильне.">
              <Button asChild className={BUTTON_CLASS_NAME}>
                <Link href={ROUTES.squads}>До загонів</Link>
              </Button>
            </EmptyState>
          ) : model.failed ? (
            <EmptyState title="Не вдалося завантажити профіль" description="Перевірте з’єднання та спробуйте ще раз.">
              <Button className={BUTTON_CLASS_NAME} onClick={() => void model.init(userIdOrNickname)}>
                Спробувати ще раз
              </Button>
            </EmptyState>
          ) : (
            <ProfileSkeleton />
          )}
        </div>
      </div>
    </>
  );
});

export { UserProfile };
