import dayjs from 'dayjs';
import { EyeIcon, MilestoneIcon, UsersIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { FC } from 'react';

import { MissionAuthorsText } from '@/entities/mission/mission-authors-text';
import { formatSlotsWord } from '@/entities/mission/mission-slots';
import { MissionModel } from '@/entities/mission/mission.model';
import { ROUTES } from '@/shared/config/routes';
import { Mission, MissionGameSide, MissionType, State } from '@/shared/sdk/types';
import { cn } from '@/shared/utils/cn';

import { CARD_CLASS_NAME, getSideTheme } from '@/shared/ui/design-system';

const BADGE_CLASS_NAME =
  'inline-flex h-6 items-center gap-1.25 rounded-[7px] bg-neutral-950/80 px-2 text-[13px] font-semibold whitespace-nowrap backdrop-blur-xs';
const INFO_CLASS_NAME = 'h-lh truncate';

const CardSide: FC<{ label: string; name: string; sideType: MissionGameSide; slots: number }> = ({
  label,
  name,
  sideType,
  slots,
}) => (
  <li className="flex h-6.5 items-center justify-between gap-2.5 text-sm whitespace-nowrap" title={`${label}: ${name}`}>
    <span className="min-w-0 truncate">
      <span className="text-zinc-400">{label}: </span>
      <span className={cn('font-semibold', getSideTheme(sideType).text)}>{name}</span>
    </span>
    <span className="flex shrink-0 items-center gap-1.25 text-[15px] font-bold tabular-nums">
      <UsersIcon aria-hidden className="size-3.75 text-zinc-400" />
      {slots}
    </span>
  </li>
);

export const MissionCard: FC<{ mission: Mission }> = ({ mission }) => {
  const image = mission.image?.url;
  const version = mission.missionVersions?.at(-1);
  const sideLabels = MissionModel.getMissionSideRoleLabels(mission.missionObjective);
  const totalSlots = version ? MissionModel.getTotalSlots(version) : 0;
  /** Остання зміна: файл чи дані останньої версії, а без версій сама місія. */
  const updatedAt = dayjs(version?.updatedAt ?? mission.updatedAt);

  return (
    <article
      className={cn(
        CARD_CLASS_NAME,
        'group/card relative flex h-full flex-col p-2.5 transition-colors hover:bg-white/9',
      )}>
      <div className="relative aspect-2/1 overflow-hidden rounded-[11px] bg-black/35">
        <Image
          src={image || '/images/logo.webp'}
          alt=""
          fill
          sizes="(min-width: 1536px) 300px, (min-width: 1152px) 25vw, (min-width: 860px) 33vw, (min-width: 560px) 50vw, 100vw"
          className={image ? 'object-cover' : 'object-contain p-4 opacity-45'}
          unoptimized={!image?.startsWith('https')}
        />
        <div className="absolute inset-x-1.75 top-1.75 flex gap-1">
          <span className={BADGE_CLASS_NAME}>{MissionModel.missionTypeLabels[mission.missionType]}</span>
          {mission.state === State.ARCHIVED && <span className={BADGE_CLASS_NAME}>Архів</span>}
          {version?.status && (
            <span
              title={MissionModel.statusLabels[version.status]}
              className={cn(BADGE_CLASS_NAME, 'ml-auto min-w-0', MissionModel.statusTextColors[version.status])}>
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />
              <span className="truncate">{MissionModel.statusLabels[version.status]}</span>
            </span>
          )}
        </div>
        {mission.missionObjective && (
          <span className={cn(BADGE_CLASS_NAME, 'absolute right-1.75 bottom-1.75 max-w-[calc(100%-0.875rem)]')}>
            <span className="truncate">{MissionModel.missionObjectiveLabels[mission.missionObjective]}</span>
          </span>
        )}
      </div>

      {/* Кожен блок картки має сталу висоту: довгий текст обрізається, порожній лишає місце. Так усі картки однакові. */}
      <div className="flex flex-1 flex-col px-1 pt-3">
        <h2
          title={mission.name}
          className="line-clamp-2 h-[2lh] text-[1.1875rem] leading-[1.15] font-bold tracking-tight wrap-anywhere">
          {mission.name}
        </h2>

        <div className="mt-2 text-[13.5px] leading-[1.45] text-zinc-400">
          {/* Позивні лишаються окремими посиланнями поверх посилання всієї картки. */}
          <div className={INFO_CLASS_NAME}>
            <MissionAuthorsText
              mission={mission}
              className="truncate [&_.text-neutral-400]:text-white [&_a]:relative [&_a]:z-10"
              userClassName="font-medium text-white"
            />
          </div>
          <p className={INFO_CLASS_NAME}>
            {mission.island && (
              <>
                Карта: <span className="font-medium text-white">{mission.island.name}</span>
              </>
            )}
          </p>
          <p className={INFO_CLASS_NAME} title={`Останні зміни: ${updatedAt.format('DD.MM.YYYY HH:mm')}`}>
            Оновлено: <span className="font-medium text-white">{updatedAt.format('DD.MM.YYYY')}</span>
          </p>
        </div>

        {/* Слоти й версія в одному рядку, а якщо не вміщуються — версія переходить на наступний. */}
        <div className="mt-2.5 flex min-h-5.5 flex-wrap justify-between gap-x-2.5 gap-y-1 text-sm text-zinc-300 [&_svg]:size-4.25 [&_svg]:shrink-0 [&_svg]:text-zinc-400">
          {version && (
            <>
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <UsersIcon aria-hidden />
                <span>
                  {totalSlots} {formatSlotsWord(totalSlots)}
                  {mission.missionType === MissionType.mini && version.minSlotsToPlay != null && (
                    <span className="text-zinc-500"> · мін. {version.minSlotsToPlay}</span>
                  )}
                </span>
              </span>
              <span className="flex min-w-0 items-center gap-1.5">
                <MilestoneIcon aria-hidden />
                <span className="wrap-anywhere">{version.version}</span>
              </span>
            </>
          )}
        </div>

        <div className="mt-2.25 h-21 border-t border-white/10 pt-1.5">
          {version ? (
            <ul>
              <CardSide
                label={sideLabels.attack}
                name={version.attackSideName}
                sideType={version.attackSideType}
                slots={version.attackSideSlots}
              />
              <CardSide
                label={sideLabels.defense}
                name={version.defenseSideName}
                sideType={version.defenseSideType}
                slots={version.defenseSideSlots}
              />
              {version.friendlySideType && version.friendlySideName && version.friendlySideSlots != null && (
                <CardSide
                  label={MissionModel.getFriendlySideLabel(mission.missionObjective, version)}
                  name={version.friendlySideName}
                  sideType={version.friendlySideType}
                  slots={version.friendlySideSlots}
                />
              )}
            </ul>
          ) : (
            <p className="grid h-full place-items-center text-zinc-400">Версій ще немає</p>
          )}
        </div>

        <div className="min-h-3 flex-1" />
        <Link
          href={ROUTES.missions.id(mission.id)}
          data-slot="button"
          aria-label={`Переглянути місію «${mission.name}»`}
          className="flex h-10 items-center text-white justify-center gap-2 rounded-[10px] bg-white/10 text-[15px] font-semibold transition-colors outline-none group-hover/card:bg-lime-700 after:absolute after:inset-0 after:rounded-2xl focus-visible:ring-2 focus-visible:ring-lime-500">
          <EyeIcon aria-hidden className="size-4.25" />
          Переглянути
        </Link>
      </div>
    </article>
  );
};
