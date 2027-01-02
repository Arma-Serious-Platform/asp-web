'use client';

import dayjs from 'dayjs';
import { DownloadIcon, EyeIcon, MapIcon } from 'lucide-react';
import Link from 'next/link';
import { FC, ReactNode } from 'react';

import { MissionAuthorsText } from '@/entities/mission/mission-authors-text';
import { MissionModel } from '@/entities/mission/mission.model';
import { getRotationTheme } from '@/entities/side/rotation-theme';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { MissionCover } from '@/entities/weekend/ui/game-tile';
import { formatGameDay, GameSide } from '@/entities/weekend/weekend-games';
import { ROUTES } from '@/shared/config/routes';
import { Button } from '@/shared/ui/atoms/button';
import { CARD_CLASS_NAME, EYEBROW_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import { getPlanName, getPlanSides, HqPlan } from '../state/plan-helpers';

const LONG_NAME_LENGTH = 40;
/** Довгі ніки переносяться, посилання на телефоні вищі під палець. */
const NICKNAME_CLASS_NAME =
  '[&_.text-neutral-400]:text-white [&_a]:whitespace-normal! max-sm:[&_a]:-my-2.5 max-sm:[&_a]:inline-block max-sm:[&_a]:py-2.5';

const Fact: FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <div className="min-w-0">
    <dt className="text-sm leading-tight text-zinc-400">{label}</dt>
    <dd className="leading-[1.3] font-semibold wrap-anywhere">{children}</dd>
  </div>
);

const FactionChip: FC<{ side: GameSide; ally?: GameSide; isMine?: boolean }> = ({ side, ally, isMine = false }) => {
  const theme = getRotationTheme(side.rotation?.type);

  return (
    <span
      className={cn(
        'inline-flex min-h-7.5 min-w-0 items-center gap-2 rounded-lg px-2.5 py-0.75 leading-tight',
        isMine ? [theme.badge, theme.edge] : 'bg-black/28 text-zinc-300',
      )}>
      <span
        aria-hidden
        className={cn('size-2.25 shrink-0 rounded-full', MissionModel.resolveMissionSideColor(side.type).dot)}
      />
      <b className="min-w-0 font-semibold wrap-anywhere text-white">
        {side.name}
        {ally && ` + ${ally.name}`}
      </b>
      <span className={cn('shrink-0', isMine && 'font-bold')}>
        {isMine ? `Ви: ${side.role.toLowerCase()}` : side.role}
      </span>
    </span>
  );
};

/** Гра та місія одним блоком: хто грає, умови та файл. */
export const PlanHeader: FC<{ plan: HqPlan }> = ({ plan }) => {
  const { game } = plan;
  const { mission, missionVersion: version } = game;
  const { own, ally, enemy, enemyAlly } = getPlanSides(plan);
  const name = getPlanName(plan);
  const file = version.file;

  return (
    <section
      aria-label={name}
      className={cn(
        CARD_CLASS_NAME,
        'grid grid-cols-[minmax(0,1fr)] gap-x-5.5 gap-y-4 rounded-[1.25rem] p-3.5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:grid-cols-[23rem_minmax(0,1fr)_12.25rem] 2xl:grid-cols-[25rem_minmax(0,1fr)_14rem]',
      )}>
      <div className="relative aspect-2/1 self-center overflow-hidden rounded-[0.8125rem] bg-neutral-900 max-sm:hidden">
        <MissionCover
          url={mission?.image?.url}
          sizes="(min-width: 1536px) 400px, (min-width: 1280px) 368px, 40vw"
          placeholderClassName="p-7"
        />
      </div>

      <div className="min-w-0">
        <p className={EYEBROW_CLASS_NAME}>
          {formatGameDay(game.date)} · гра {game.position + 1}
        </p>
        <h2
          className={cn(
            'mt-0.75 leading-[1.06]! font-extrabold tracking-tight wrap-anywhere',
            name.length > LONG_NAME_LENGTH ? 'text-[1.6875rem]' : 'text-3xl sm:text-4xl',
          )}>
          {name}
        </h2>
        {mission && (
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.25">
            {mission.missionObjective && (
              <span className="rounded-md bg-white/9 px-2 text-sm leading-[1.6] font-semibold">
                {
                  MissionModel.missionObjectiveLabels[
                    mission.missionObjective as keyof typeof MissionModel.missionObjectiveLabels
                  ]
                }
              </span>
            )}
            <MissionAuthorsText
              mission={mission}
              className={cn('min-w-0 wrap-anywhere text-zinc-300', NICKNAME_CLASS_NAME)}
              userClassName="font-semibold text-white"
            />
          </div>
        )}
        <p className="mt-2.25 flex flex-wrap gap-1.5">
          <FactionChip side={own} ally={ally} isMine />
          <FactionChip side={enemy} ally={enemyAlly} />
        </p>
        <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:flex sm:flex-wrap sm:gap-x-6.5">
          {mission?.island?.name && <Fact label="Карта">{mission.island.name}</Fact>}
          <Fact label="Версія">{version.version}</Fact>
          {version.inGameTime && <Fact label="Ігровий час">{dayjs(version.inGameTime).format('HH:mm')}</Fact>}
          {version.weather && <Fact label="Погода">{version.weather.replace(/\.$/, '')}</Fact>}
          {game.admin && (
            <Fact label="Ігровий адміністратор">
              <span className={NICKNAME_CLASS_NAME}>
                <UserNicknameText user={game.admin} />
              </span>
            </Fact>
          )}
        </dl>
      </div>

      <div className="grid content-center gap-2 border-white/10 max-xl:col-span-full max-xl:grid-cols-[repeat(auto-fit,minmax(min(8.75rem,100%),1fr))] max-xl:border-t max-xl:pt-3.5 max-sm:[&>:last-child:nth-child(odd)]:col-span-full xl:border-l xl:pl-5">
        <Button asChild size="md" variant="soft" className="min-w-0 px-2">
          <Link href={ROUTES.missions.id(game.missionId)}>
            <EyeIcon aria-hidden />
            Сторінка місії
          </Link>
        </Button>
        {file?.url && (
          <>
            <Button asChild size="md" variant="soft" className="min-w-0 px-2">
              <a href={file.url} download={file.filename ?? true}>
                <DownloadIcon aria-hidden />
                Завантажити
              </a>
            </Button>
            <Button asChild size="md" variant="soft" className="min-w-0 px-2">
              <a href={ROUTES.apmo(file.url)} target="_blank" rel="noopener noreferrer">
                <MapIcon aria-hidden />
                Відкрити в APMO
              </a>
            </Button>
          </>
        )}
      </div>
    </section>
  );
};
