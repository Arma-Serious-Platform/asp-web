import dayjs from 'dayjs';
import {
  CalendarIcon,
  ClockIcon,
  CloudSunIcon,
  DownloadIcon,
  MapIcon,
  MessageSquareIcon,
  UserCheckIcon,
  UsersIcon,
} from 'lucide-react';
import Image from 'next/image';
import { FC, ReactNode } from 'react';

import { getMessageText, MessageContent } from '@/entities/comment/lexical-message';
import { MissionAuthorsText } from '@/entities/mission/mission-authors-text';
import { MissionModel } from '@/entities/mission/mission.model';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { ROUTES } from '@/shared/config/routes';
import { Mission, MissionType, MissionVersion, State } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { Select } from '@/shared/ui/atoms/select';
import { cn } from '@/shared/utils/cn';

import {
  BUTTON_CLASS_NAME,
  CARD_CLASS_NAME,
  EYEBROW_CLASS_NAME,
  SOFT_BUTTON_CLASS_NAME,
  TEXT_BUTTON_CLASS_NAME,
} from '@/shared/ui/design-system';
import { CollapsibleContent } from './collapsible-content';

const LONG_NAME_LENGTH = 40;
const TAG_CLASS_NAME = 'rounded-md bg-white/8 px-2 py-0.5 text-sm font-semibold';

const Fact: FC<{ icon: ReactNode; label: string; children: ReactNode }> = ({ icon, label, children }) => (
  <div className="flex min-w-0 items-start gap-2.5">
    <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center text-lime-400 [&>svg]:size-5">
      {icon}
    </span>
    <div className="min-w-0">
      <dt className="text-sm leading-tight text-zinc-400">{label}</dt>
      <dd className="leading-snug font-semibold wrap-anywhere">{children}</dd>
    </div>
  </div>
);

type MissionHeaderProps = {
  mission: Mission;
  version?: MissionVersion;
  onSelectVersion: (versionId: string) => void;
  /** `null`, поки коментарі завантажуються. */
  commentsCount: number | null;
  onOpenComments: () => void;
};

/** Шапка: усе головне про місію в одній картці — обкладинка, назва, автори, дані версії та файл. */
export const MissionHeader: FC<MissionHeaderProps> = ({
  mission,
  version,
  onSelectVersion,
  commentsCount,
  onOpenComments,
}) => {
  const image = mission.image?.url;
  const file = version?.file;

  return (
    <section
      aria-label="Місія"
      className={cn(
        CARD_CLASS_NAME,
        'mt-3.5 grid grid-cols-[minmax(0,1fr)] gap-4 rounded-[1.375rem] p-3.5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-7 xl:grid-cols-[27.5rem_minmax(0,1fr)_18.75rem] 2xl:grid-cols-[30.875rem_minmax(0,1fr)_18.75rem]',
      )}>
      <div className="relative aspect-2/1 self-center overflow-hidden rounded-[0.875rem] bg-neutral-900">
        <Image
          src={image || '/images/logo.webp'}
          alt=""
          fill
          loading="eager"
          sizes="(min-width: 1536px) 494px, (min-width: 1280px) 440px, (min-width: 768px) 40vw, 100vw"
          className={image ? 'object-cover' : 'object-contain p-7 opacity-50'}
          unoptimized={!image?.startsWith('https')}
        />
      </div>

      <div className="flex min-w-0 flex-col px-1 md:px-0 md:py-1">
        <div className="flex flex-wrap gap-1">
          <span className={TAG_CLASS_NAME}>{MissionModel.missionTypeLabels[mission.missionType]}</span>
          {mission.missionObjective && (
            <span className={TAG_CLASS_NAME}>{MissionModel.missionObjectiveLabels[mission.missionObjective]}</span>
          )}
          {mission.state === State.ARCHIVED && <span className={cn(TAG_CLASS_NAME, 'text-amber-300')}>Архів</span>}
        </div>
        <h1
          className={cn(
            'mt-2 leading-[1.04]! font-extrabold tracking-tight wrap-anywhere',
            mission.name.length > LONG_NAME_LENGTH
              ? 'text-[1.75rem] sm:text-[2.125rem]'
              : 'text-[2.125rem] sm:text-[2.75rem]',
          )}>
          {mission.name}
        </h1>
        <MissionAuthorsText
          mission={mission}
          className="mt-1.5 text-[17px] wrap-anywhere text-zinc-300 [&_.text-neutral-400]:text-white [&_a]:whitespace-normal!"
          userClassName="font-semibold text-white"
        />

        <dl className="mt-auto grid grid-cols-2 gap-x-5 gap-y-3 pt-4.5 sm:grid-cols-[repeat(3,auto)]">
          {mission.island && (
            <Fact icon={<MapIcon />} label="Карта">
              {mission.island.name}
            </Fact>
          )}
          {version?.inGameTime && (
            <Fact icon={<ClockIcon />} label="Ігровий час">
              {dayjs(version.inGameTime).format('HH:mm')}
            </Fact>
          )}
          {version?.weather && (
            <Fact icon={<CloudSunIcon />} label="Погода">
              {version.weather}
            </Fact>
          )}
          {version?.reviewer && (
            <Fact icon={<UserCheckIcon />} label="Перевіряючий">
              <UserNicknameText
                user={version.reviewer}
                className="whitespace-normal! [&_.text-neutral-400]:text-white"
              />
            </Fact>
          )}
          {version && mission.missionType === MissionType.mini && version.minSlotsToPlay != null && (
            <Fact icon={<UsersIcon />} label="Мін. слотів для гри">
              {version.minSlotsToPlay}
            </Fact>
          )}
          {version && (
            <Fact icon={<CalendarIcon />} label="Останні зміни">
              {dayjs(version.updatedAt).format('DD.MM.YYYY HH:mm')}
            </Fact>
          )}
          {version && (
            <Fact
              icon={
                <span
                  className={cn('size-2.25 rounded-full bg-current', MissionModel.statusTextColors[version.status])}
                />
              }
              label="Статус">
              <span className={MissionModel.statusTextColors[version.status]}>
                {MissionModel.statusLabels[version.status]}
              </span>
            </Fact>
          )}
        </dl>
      </div>

      <div className="grid min-w-0 grid-cols-2 gap-2 border-white/10 max-xl:col-span-full max-xl:border-t max-xl:pt-3.5 xl:grid-rows-[1fr_auto_auto_1fr] xl:border-l xl:pl-7">
        {version && (
          <>
            <div className="col-span-2 xl:row-start-2">
              <Select
                title="Версія місії"
                required
                options={mission.missionVersions.map((item, index) => ({
                  value: item.id,
                  label: `${item.version}${index === 0 ? ' (остання)' : ''}, ${MissionModel.statusLabels[item.status].toLowerCase()}`,
                }))}
                value={version.id}
                onChange={versionId => versionId && onSelectVersion(versionId)}
              />
            </div>
            {file?.url && (
              <>
                <Button asChild className={cn(BUTTON_CLASS_NAME, 'min-w-0 px-2 xl:row-start-3')}>
                  <a href={file.url} download={file.filename ?? true}>
                    <DownloadIcon aria-hidden />
                    Завантажити
                  </a>
                </Button>
                <Button
                  asChild
                  variant="secondary"
                  className={cn(SOFT_BUTTON_CLASS_NAME, 'min-w-0 px-2 xl:row-start-3')}>
                  <a href={ROUTES.apmo(file.url)} target="_blank" rel="noopener noreferrer">
                    Відкрити в APMO
                  </a>
                </Button>
              </>
            )}
          </>
        )}
        {commentsCount !== null && (
          <button
            type="button"
            onClick={onOpenComments}
            className={cn(
              TEXT_BUTTON_CLASS_NAME,
              'col-span-2 flex items-center gap-1.5 self-end justify-self-end px-1 text-zinc-300 xl:row-start-4',
            )}>
            <MessageSquareIcon aria-hidden className="size-4 text-zinc-400" />
            {commentsCount > 0 ? (
              <>
                Коментарі: <b className="text-white">{commentsCount}</b>
              </>
            ) : (
              'Написати коментар'
            )}
          </button>
        )}
      </div>
    </section>
  );
};

/** Опис місії й зміни обраної версії: дрібно, одразу під шапкою. */
export const MissionAbout: FC<{ mission: Mission; version?: MissionVersion }> = ({ mission, version }) => {
  const hasDescription = Boolean(mission.description && getMessageText(mission.description).trim());
  const hasChangelog = Boolean(version?.changelog && getMessageText(version.changelog).trim());

  if (!hasDescription && !hasChangelog) return null;

  const blockClassName = 'min-w-0 rounded-2xl bg-white/4 px-4 py-3.5 sm:px-5 sm:py-4';
  const textClassName = 'text-[15px] leading-normal wrap-anywhere text-zinc-300 [&_p]:mb-2';

  return (
    <div
      className={cn(
        'mt-3 grid grid-cols-[minmax(0,1fr)] gap-3',
        hasDescription && hasChangelog && 'md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]',
      )}>
      {hasDescription && (
        <section className={blockClassName}>
          <h2 className={cn(EYEBROW_CLASS_NAME, 'mb-1.5')}>Опис</h2>
          <CollapsibleContent key={mission.id} collapsedClassName="max-h-[4.65em]" expandLabel="Читати далі">
            <MessageContent message={mission.description!} textOnly className={textClassName} />
          </CollapsibleContent>
        </section>
      )}
      {hasChangelog && (
        <section className={blockClassName}>
          <h2 className={cn(EYEBROW_CLASS_NAME, 'mb-1.5')}>Що змінилося у {version!.version}</h2>
          <CollapsibleContent key={version!.id} collapsedClassName="max-h-[4.65em]" expandLabel="Показати всі зміни">
            <MessageContent message={version!.changelog!} textOnly className={textClassName} />
          </CollapsibleContent>
        </section>
      )}
    </div>
  );
};
