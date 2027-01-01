'use client';

import { CameraIcon, PencilIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import Image from 'next/image';
import Link from 'next/link';
import { FC, useEffect, useState } from 'react';

import {
  getUserAdminActionsAvailability,
  hasAnyUserAdminAction,
  UserAdminActionsButtons,
} from '@/app/(authorized)/admin/users';
import { squadsPageState } from '@/app/squads/state/squads-page.state';
import { SquadModel } from '@/entities/squad/squad.model';
import { UserModel } from '@/entities/user/user.model';
import { ROUTES } from '@/shared/config/routes';
import { Achievement, Specialization, SquadRole, User, UserRole, UserStatus } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { Popover } from '@/shared/ui/moleculas/popover';
import { cn } from '@/shared/utils/cn';

import { formatDay } from '../model/stats-format';
import { UserProfileState } from '../state/user-profile.state';
import { ProfileAchievements } from './profile-achievements';
import { hasSocials, SocialLinks, SpecializationList } from './profile-elements';
import { ACTION_CLASS_NAME, getSideTheme, SOFT_BUTTON_CLASS_NAME } from '@/shared/ui/design-system';
import { HERO_ROLE_COLORS } from './profile-styles';

const HERO_ACTION_CLASS_NAME = cn(ACTION_CLASS_NAME, 'max-sm:flex-auto max-sm:px-3.5');

/** Тег і позивний одного розміру. Довгий напис менший, щоб на телефоні вміщався у два рядки. */
const getNicknameClassName = (length: number) => {
  if (length < 16) return 'text-[length:min(8vw,1.875rem)] sm:text-[length:clamp(2rem,2.8vw,2.5rem)]';
  if (length < 28) return 'text-[length:min(6.5vw,1.625rem)] sm:text-[length:clamp(1.75rem,2.4vw,2.125rem)]';
  return 'text-[length:min(5.5vw,1.375rem)] sm:text-[length:clamp(1.5rem,2vw,1.75rem)]';
};

type HeroSquadInfo = {
  href?: string;
  logo?: string;
  name: string;
  tag: string;
  role: string;
  textClassName: string;
};

const useHeroSquad = (user: User): HeroSquadInfo | null => {
  const squad = user.squad;
  // Для чужого профілю API віддає лише тег і сторону, решта є у списку загонів.
  const listed = squadsPageState.squads.data.find(item => item.data.tag === squad?.tag);
  const isListNeeded = Boolean(squad && !squad.id);

  useEffect(() => {
    if (isListNeeded && squadsPageState.squads.data.length === 0) {
      void squadsPageState.squads.init().catch(console.error);
    }
  }, [isListNeeded]);

  if (!squad) return null;

  const id = squad.id ?? listed?.id;
  const isLeader = (squad.leader?.id ?? squad.leaderId) === user.id;

  return {
    href: id ? ROUTES.squadById(id) : undefined,
    logo: squad.logo?.url ?? listed?.data.logo?.url,
    name: squad.name ?? listed?.data.name ?? squad.tag,
    tag: !isLeader && user.squadRole === SquadRole.RECRUIT ? `[~${squad.tag}~]` : `[${squad.tag}]`,
    role: isLeader ? 'Лідер' : SquadModel.roleLabels[user.squadRole ?? SquadRole.MEMBER],
    textClassName: getSideTheme(squad.side?.type).text,
  };
};

/** Загін праворуч від позивного, на вужчих екранах під ним. */
const HeroSquadCard: FC<{ squad: HeroSquadInfo | null }> = ({ squad }) => {
  const placeClassName =
    'col-span-2 mt-3 min-w-0 sm:col-span-1 sm:col-start-2 sm:mt-2.5 sm:justify-self-start lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:max-w-75 lg:self-center';

  if (!squad) return <p className={cn(placeClassName, 'text-zinc-400 lg:pr-1')}>Без загону</p>;

  const className = cn(
    placeClassName,
    'group/squad flex items-center gap-3 rounded-2xl bg-white/5.5 py-2 pr-4 pl-2 max-sm:w-full lg:gap-3.5 lg:py-2.5 lg:pr-4.5 lg:pl-2.5',
  );
  const content = (
    <>
      {squad.logo && (
        <Image
          src={squad.logo}
          alt=""
          width={72}
          height={72}
          unoptimized={squad.logo.startsWith('http:')}
          className="size-9 shrink-0 object-contain sm:size-11 lg:size-18"
        />
      )}
      <span className="min-w-0">
        <span className="block leading-tight font-semibold wrap-anywhere group-hover/squad:underline sm:text-lg">
          {squad.name}
        </span>
        <span className={cn('block text-[15px]', squad.textClassName)}>
          {squad.tag} · {squad.role}
        </span>
      </span>
    </>
  );

  return squad.href ? (
    <Link href={squad.href} className={cn(className, 'transition-colors hover:bg-white/10')}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
};

const HeroRoles: FC<{ roles: UserRole[] }> = ({ roles }) => {
  const [main, ...rest] = UserModel.sortRolesByPriority(roles.filter(role => role !== UserRole.USER));
  if (!main) return null;

  return (
    <>
      <p className={cn('mt-1 text-[1.0625rem] leading-tight font-semibold sm:text-xl', HERO_ROLE_COLORS[main])}>
        {UserModel.roleLabels[main]}
      </p>
      {rest.length > 0 && (
        <p className="mt-0.5 max-w-3xl leading-snug text-zinc-300">
          {rest.map((role, index) => (
            <span key={role} className="mr-1 inline-block">
              {UserModel.roleLabels[role]}
              {index < rest.length - 1 && ','}
            </span>
          ))}
        </p>
      )}
    </>
  );
};

const HeroStatus: FC<{ user: User }> = ({ user }) =>
  user.status === UserStatus.INVITED ? (
    <p className="mt-1 font-semibold text-blue-300">{UserModel.getStatusText(user.status)}</p>
  ) : null;

export const ProfileHero: FC<{
  model: UserProfileState;
  user: User;
  onMessage: () => void;
}> = observer(({ model, user, onMessage }) => {
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);
  const { isOwnProfile } = model;
  const squad = model.squadToInvite;
  const isInvited = model.invite.invitedUserIds.includes(user.id);
  const signedUpAt = user.createdAt ?? model.history.signedUpAt;
  const avatar = user.avatar?.url || '/images/avatar.jpg';
  const hasAdminActions = !isOwnProfile && hasAnyUserAdminAction(getUserAdminActionsAvailability(user));
  const heroSquad = useHeroSquad(user);
  const hasAchievements = Boolean(user.achievements?.length);

  return (
    <section className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3.5 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-6 lg:grid-cols-[8rem_minmax(0,1fr)_auto]">
      <div className="group/avatar relative aspect-square w-full self-start sm:row-span-2">
        <Image
          src={avatar}
          alt=""
          width={64}
          height={64}
          unoptimized={avatar.startsWith('http:')}
          className="pointer-events-none absolute inset-0 size-full scale-110 rounded-2xl object-cover opacity-45 blur-3xl saturate-150"
        />
        <Image
          src={avatar}
          alt={`Аватар ${user.nickname}`}
          width={128}
          height={128}
          loading="eager"
          unoptimized={avatar.startsWith('http:')}
          className="absolute inset-0 size-full rounded-2xl object-cover"
        />
        {/* Рідко потрібна дія: на комп'ютері з'являється при наведенні, на дотиковому екрані це значок у куті. */}
        {isOwnProfile && (
          <Button
            variant="secondary"
            aria-label="Змінити аватар"
            title="Змінити аватар"
            onClick={() => model.avatar.modal.open()}
            className="absolute right-1.5 bottom-1.5 size-9 gap-1.5 rounded-full border-transparent bg-black/75 p-0 text-[15px] font-semibold transition-opacity hover:border-transparent hover:bg-black [@media(hover:hover)]:right-2 [@media(hover:hover)]:bottom-2 [@media(hover:hover)]:left-2 [@media(hover:hover)]:h-9 [@media(hover:hover)]:w-auto [@media(hover:hover)]:rounded-lg [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/avatar:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100">
            <CameraIcon className="size-4.5" />
            <span className="hidden [@media(hover:hover)]:inline">Змінити</span>
          </Button>
        )}
      </div>

      {/* На телефоні спеціалізації й кнопки займають усю ширину під аватаром. */}
      <div
        className={cn(
          'min-w-0 max-sm:contents sm:col-start-2 sm:row-start-1',
          hasAchievements ? 'sm:self-end' : 'sm:row-span-2 sm:self-center',
        )}>
        <div className="min-w-0 self-center">
          <h1
            className={cn(
              'leading-tight font-extrabold tracking-tight',
              getNicknameClassName(user.nickname.length + (heroSquad?.tag.length ?? 0)),
            )}>
            {heroSquad &&
              (heroSquad.href ? (
                <Link
                  href={heroSquad.href}
                  title={`Загін ${heroSquad.name}`}
                  className={cn('hover:underline', heroSquad.textClassName)}>
                  {heroSquad.tag}
                </Link>
              ) : (
                <span className={heroSquad.textClassName}>{heroSquad.tag}</span>
              ))}
            {heroSquad && ' '}
            <span className={cn('wrap-anywhere', HERO_ROLE_COLORS[UserModel.getPrimaryDisplayRole(user.roles)])}>
              {user.nickname}
            </span>
            {isOwnProfile && (
              <button
                type="button"
                aria-label="Змінити позивний"
                title="Змінити позивний"
                onClick={() => model.nickname.modal.open()}
                className="ml-1 inline-grid size-9 -translate-y-0.5 cursor-pointer place-items-center rounded-lg align-middle text-zinc-400 transition-colors outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-lime-500">
                <PencilIcon className="size-5" />
              </button>
            )}
          </h1>
          <HeroRoles roles={user.roles ?? []} />
          <HeroStatus user={user} />
          {/* Місце під дату є одразу, щоб шапка не стрибала. */}
          {(signedUpAt || model.history.loader.isLoading) && (
            <p className="mt-0.5 min-h-6 text-[15px] text-zinc-400">
              {signedUpAt && `На проєкті з ${formatDay(signedUpAt)}`}
            </p>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2.5 max-sm:col-span-2 sm:mt-2">
          <SpecializationList
            specializations={user.specializations as Specialization[] | undefined}
            className="gap-x-3.5 gap-y-1 sm:gap-x-5"
            iconClassName="size-6 sm:size-7"
          />
          <div className="flex flex-wrap gap-2 max-sm:w-full">
            {!isOwnProfile && (
              <Button className={HERO_ACTION_CLASS_NAME} onClick={onMessage}>
                Написати
              </Button>
            )}
            {squad && (
              <Button
                variant="secondary"
                disabled={isInvited}
                className={cn(SOFT_BUTTON_CLASS_NAME, HERO_ACTION_CLASS_NAME)}
                onClick={() => model.invite.visibility.open({ squad })}>
                {isInvited ? 'Запрошення надіслано' : 'Запросити до загону'}
              </Button>
            )}
            {hasAdminActions && (
              <Popover
                open={isAdminMenuOpen}
                onChange={setIsAdminMenuOpen}
                className="bg-neutral-900"
                trigger={
                  <Button variant="secondary" className={cn(SOFT_BUTTON_CLASS_NAME, HERO_ACTION_CLASS_NAME)}>
                    Дії адміністратора
                  </Button>
                }>
                {/* Кожна дія відкриває власне вікно, тому меню за нею закривається. */}
                <div onClick={() => setIsAdminMenuOpen(false)}>
                  <UserAdminActionsButtons
                    user={user}
                    model={model.adminActions}
                    variant="ghost"
                    className="gap-0.5 [&_button]:h-11 [&_button]:text-base"
                  />
                </div>
              </Popover>
            )}
            {hasSocials(user) && <SocialLinks socials={user} />}
          </div>
        </div>
      </div>

      <ProfileAchievements
        key={user.id}
        achievements={user.achievements as Achievement[] | undefined}
        ringClassName={getSideTheme(user.squad?.side?.type).ring}
      />

      <HeroSquadCard squad={heroSquad} />
    </section>
  );
});
