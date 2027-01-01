import Image from 'next/image';
import Link from 'next/link';
import { FC, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { SquadModel } from '@/entities/squad/squad.model';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { ROUTES } from '@/shared/config/routes';
import { Specialization, SquadRole, User } from '@/shared/sdk/types';
import { cn } from '@/shared/utils/cn';

import { CARD_CLASS_NAME, FOCUS_RING_CLASS_NAME, getSideTheme } from '@/shared/ui/design-system';

const SpecializationIcon: FC<{ specialization: Specialization; size: number; alt?: string; className?: string }> = ({
  specialization,
  size,
  alt = '',
  className,
}) => {
  const url = specialization.icon?.url;

  if (!url) {
    return (
      <span
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        title={alt || undefined}
        className={cn('flex items-center justify-center', className)}>
        <span className="size-1/2 rounded-full" style={{ backgroundColor: specialization.color || '#84cc16' }} />
      </span>
    );
  }

  return (
    <Image
      src={url}
      alt={alt}
      title={alt || undefined}
      width={size}
      height={size}
      unoptimized={url.startsWith('http:')}
      className={cn('rounded-full object-contain', className)}
    />
  );
};

const getSpecializations = (member: User) => (member.specializations ?? []) as Specialization[];

/** Боєць підходить, якщо має хоча б одну з обраних спеціалізацій. Без вибору підходять усі. */
const matchesSelection = (member: User, selectedIds: string[]) =>
  selectedIds.length === 0 || getSpecializations(member).some(({ id }) => selectedIds.includes(id));

/** Скільки плиток спеціалізацій видно на телефоні, поки список не розгорнуто. */
const PHONE_SPECIALIZATIONS = 8;

const EXPAND_BUTTON_CLASS_NAME = cn(
  'min-h-11 w-full cursor-pointer rounded-lg font-semibold focus-visible:ring-inset sm:hidden',
  FOCUS_RING_CLASS_NAME,
);

type RosterSize = 'lg' | 'md' | 'sm';

type RosterGroupProps = {
  title: string;
  members: User[];
  /** Що вищий ранг, то більший портрет. */
  size?: RosterSize;
  /** Скільки бійців видно на телефоні, поки групу не розгорнуто. */
  phoneLimit: number;
  selectedIds: string[];
  titleClassName: string;
  className?: string;
  getRole?: (member: User) => string;
};

const ITEM_CLASS_NAME: Record<RosterSize, string> = { lg: 'lg:w-37', md: 'lg:w-25', sm: 'lg:w-24' };

const PORTRAIT_CLASS_NAME: Record<RosterSize, string> = {
  lg: 'w-14 sm:w-full lg:w-25',
  md: 'w-full lg:w-21',
  sm: 'w-full lg:w-17',
};

const RosterGroup: FC<RosterGroupProps> = ({
  title,
  members,
  size = 'sm',
  phoneLimit,
  selectedIds,
  titleClassName,
  className,
  getRole,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const visibleMembers = members.filter(member => matchesSelection(member, selectedIds));

  if (!visibleMembers.length) return null;

  const toggle = () => {
    flushSync(() => setIsExpanded(!isExpanded));

    // Після згортання довгої групи повертаємо до її початку, а не лишаємо внизу сторінки.
    const section = sectionRef.current;
    if (isExpanded && section && section.getBoundingClientRect().top < 0) {
      section.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  };

  const isLarge = size === 'lg';
  // Знайдених за спеціалізацією показуємо одразу всіх.
  const isLimited = selectedIds.length === 0 && visibleMembers.length > phoneLimit;

  return (
    <section
      ref={sectionRef}
      className={cn(
        CARD_CLASS_NAME,
        'min-w-0 scroll-mt-20 p-3 sm:p-4 lg:px-5 lg:pt-3.5 only:col-span-full lg:only:flex-1',
        className,
      )}>
      <h3 className={cn('text-lg leading-tight font-semibold', titleClassName)}>
        {title} {!isLarge && <span className="font-normal text-zinc-300">{visibleMembers.length}</span>}
      </h3>
      <ul
        className={cn(
          'mt-2.5 grid gap-x-2 gap-y-3 sm:grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))] lg:flex lg:flex-wrap',
          isLarge ? 'grid-cols-2' : 'grid-cols-4',
        )}>
        {visibleMembers.map((member, index) => {
          const specializations = getSpecializations(member);
          const avatar = member.avatar?.url;

          return (
            <li
              key={member.id}
              className={cn(
                'min-w-0',
                ITEM_CLASS_NAME[size],
                isLimited && !isExpanded && index >= phoneLimit && 'max-sm:hidden',
              )}>
              <Link
                href={ROUTES.user.profileById(member.nickname)}
                title={member.nickname}
                className={cn(
                  cn('group rounded-xl', FOCUS_RING_CLASS_NAME),
                  isLarge ? 'flex gap-2 sm:block' : 'block',
                )}>
                <Image
                  src={avatar || '/images/avatar.jpg'}
                  alt=""
                  width={108}
                  height={108}
                  unoptimized={avatar?.startsWith('http:')}
                  className={cn(
                    'aspect-square h-auto shrink-0 self-start rounded-xl bg-neutral-900 object-cover transition duration-300 group-hover:-translate-y-0.5 motion-reduce:transition-none',
                    PORTRAIT_CLASS_NAME[size],
                    !avatar && 'brightness-60 saturate-50',
                  )}
                />
                <span className="block min-w-0">
                  <UserNicknameText
                    link={false}
                    user={{ ...member, squad: null }}
                    className={cn(
                      'block truncate text-sm leading-tight font-semibold',
                      isLarge ? 'sm:mt-1.5 lg:text-lg lg:leading-tight' : 'mt-1.5 lg:text-[0.9375rem]',
                    )}
                  />
                  {getRole && <span className="block text-sm leading-tight text-zinc-300">{getRole(member)}</span>}
                  {specializations.length > 0 && (
                    <span className="mt-1 flex flex-wrap gap-0.5">
                      {specializations.map(specialization => (
                        <SpecializationIcon
                          key={specialization.id}
                          specialization={specialization}
                          size={20}
                          alt={specialization.name}
                          className={cn(
                            'size-4.5 lg:size-5',
                            selectedIds.length > 0 && !selectedIds.includes(specialization.id) && 'opacity-35',
                          )}
                        />
                      ))}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {isLimited && (
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={toggle}
          className={cn(EXPAND_BUTTON_CLASS_NAME, 'mt-1', titleClassName)}>
          {isExpanded ? 'Згорнути' : `Показати всіх ${visibleMembers.length}`}
        </button>
      )}
    </section>
  );
};

/** Склад загону: спеціалізації з кількістю бійців і портрети за рангом. */
export const SquadRoster: FC<{ squad: SquadModel; specializations: Specialization[] }> = ({
  squad,
  specializations,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [areSpecializationsExpanded, setAreSpecializationsExpanded] = useState(false);
  const theme = getSideTheme(squad.sideType);

  const members = squad.membersSortedByRole;
  const leaderId = squad.data.leader?.id;
  const leader = members.find(member => member.id === leaderId) ?? (squad.data.leader as User | null);
  const everyone = [...(leader ? [leader] : []), ...members.filter(member => member.id !== leaderId)];
  const byRole = (role: SquadRole) =>
    everyone.filter(member => member.id !== leaderId && (member.squadRole ?? SquadRole.MEMBER) === role);

  const stats = specializations
    .map(specialization => ({
      specialization,
      count: everyone.filter(member =>
        (member.specializations as Specialization[] | undefined)?.some(({ id }) => id === specialization.id),
      ).length,
    }))
    .sort((a, b) => b.count - a.count || a.specialization.name.localeCompare(b.specialization.name, 'uk'));

  const hasSelection = selectedIds.length > 0;
  const toggleSpecialization = (id: string) =>
    setSelectedIds(current => (current.includes(id) ? current.filter(item => item !== id) : [...current, id]));

  const groupProps = { selectedIds, titleClassName: theme.text };

  return (
    // Під час фільтрування список коротшає: запас висоти не дає сторінці стрибнути вгору.
    <section className={cn(hasSelection && 'min-h-screen')}>
      <div className="flex flex-col sm:min-h-11 sm:flex-row sm:items-center sm:gap-3">
        <h2 className="text-2xl font-bold tracking-tight lg:text-3xl">Склад загону</h2>
        {stats.some(({ count }) => count > 0) && (
          <div className="flex min-h-8 items-center gap-3">
            {hasSelection ? (
              <>
                <p aria-live="polite" className="text-zinc-300">
                  Знайдено: {everyone.filter(member => matchesSelection(member, selectedIds)).length}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className={cn('-my-1.5 min-h-11 cursor-pointer font-semibold hover:underline', theme.text)}>
                  Показати всіх
                </button>
              </>
            ) : (
              <p className="text-zinc-300">Оберіть одну або кілька спеціалізацій</p>
            )}
          </div>
        )}
      </div>

      {stats.length > 0 && (
        <div
          className={cn(
            CARD_CLASS_NAME,
            'mt-1.5 grid grid-cols-4 gap-0.5 p-1.5 sm:grid-cols-7 sm:gap-1 xl:grid-flow-col xl:auto-cols-fr xl:grid-cols-none',
          )}>
          {stats.map(({ specialization, count }, index) => {
            const isActive = selectedIds.includes(specialization.id);

            return (
              <button
                key={specialization.id}
                type="button"
                aria-pressed={isActive}
                disabled={count === 0}
                onClick={() => toggleSpecialization(specialization.id)}
                className={cn(
                  'min-w-0 cursor-pointer flex-wrap content-center items-center justify-center gap-x-1.5 gap-y-0.5 rounded-xl px-0.5 py-1.5 transition-colors max-sm:min-h-15 sm:flex-col sm:flex-nowrap sm:justify-start sm:py-2',
                  FOCUS_RING_CLASS_NAME,
                  'focus-visible:ring-inset disabled:cursor-default disabled:opacity-30',
                  isActive ? theme.active : 'enabled:hover:bg-white/10',
                  !areSpecializationsExpanded && !isActive && index >= PHONE_SPECIALIZATIONS
                    ? 'hidden sm:flex'
                    : 'flex',
                )}>
                <SpecializationIcon specialization={specialization} size={36} className="size-7 sm:size-9" />
                <span className="text-xl leading-none font-bold tabular-nums sm:mt-1 sm:text-[1.375rem] sm:leading-none">
                  {count}
                </span>
                <span className="text-center text-[0.8125rem] leading-[1.1] text-balance text-zinc-200 max-sm:min-h-[2.2em] max-sm:w-full">
                  {specialization.name}
                </span>
              </button>
            );
          })}
          {stats.length > PHONE_SPECIALIZATIONS && (
            <button
              type="button"
              aria-expanded={areSpecializationsExpanded}
              onClick={() => setAreSpecializationsExpanded(!areSpecializationsExpanded)}
              className={cn(EXPAND_BUTTON_CLASS_NAME, 'col-span-full', theme.text)}>
              {areSpecializationsExpanded ? 'Згорнути' : 'Усі спеціалізації'}
            </button>
          )}
        </div>
      )}

      <div className="mt-2.5 flex flex-col gap-2.5 empty:hidden sm:max-lg:grid sm:max-lg:grid-cols-2 lg:mt-3 lg:flex-row lg:flex-wrap lg:gap-3">
        <RosterGroup
          {...groupProps}
          title="Командування"
          size="lg"
          phoneLimit={8}
          className="lg:max-w-full"
          members={[...(leader ? [leader] : []), ...byRole(SquadRole.SUBLEADER)]}
          getRole={member => (member.id === leaderId ? 'Командир' : SquadModel.roleLabels[SquadRole.SUBLEADER])}
        />
        <RosterGroup
          {...groupProps}
          title="Штаб"
          size="md"
          phoneLimit={8}
          members={byRole(SquadRole.HQ)}
          className="lg:min-w-80 lg:flex-1"
        />
      </div>
      <div className="mt-2.5 flex flex-col gap-2.5 empty:hidden lg:mt-3 lg:flex-row lg:gap-3">
        <RosterGroup
          {...groupProps}
          title="Учасники"
          phoneLimit={4}
          members={byRole(SquadRole.MEMBER)}
          className="lg:flex-1"
        />
        <RosterGroup
          {...groupProps}
          title="Рекрути"
          phoneLimit={4}
          members={byRole(SquadRole.RECRUIT)}
          className="lg:not-only:max-w-[34%]"
        />
      </div>
    </section>
  );
};
