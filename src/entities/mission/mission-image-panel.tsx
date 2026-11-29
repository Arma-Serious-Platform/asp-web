'use client';

import { FC, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Button } from '@/shared/ui/atoms/button';
import { Card } from '@/shared/ui/atoms/card';
import {
  EyeIcon,
  DownloadIcon,
  CalendarIcon,
  InfoIcon,
  UserIcon,
  UserRoundCog,
  LandmarkIcon,
  MapIcon,
} from 'lucide-react';
import { Game } from '@/shared/sdk/types';
import { formatGameDate } from '@/shared/utils/date';
import { cn } from '@/shared/utils/cn';
import Link from 'next/link';
import { ROUTES } from '@/shared/config/routes';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { MissionAuthorsText } from '@/entities/mission/mission-authors-text';
import { MissionDetailsHeader } from '@/entities/mission/mission-details';
import { getMessageText, MessageContent } from '@/entities/comment/lexical-message';
import { session } from '../session/session.state';

export const MissionImagePanel: FC<{
  game: Game;
  showDescription?: boolean;
  descriptionMaxLength?: number;
}> = ({ game, showDescription = true, descriptionMaxLength }) => {
  const pathname = usePathname();
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const showHqLink = Boolean(game.planId) && !pathname.startsWith(ROUTES.hq.root);
  const showDetailsLink = session.isAuthorized;

  useEffect(() => {
    setIsDescriptionExpanded(false);
  }, [game.id]);

  const descriptionText = getMessageText(game.mission.description);
  const isDescriptionEmpty = !descriptionText || descriptionText === '—';
  const shouldCollapse =
    typeof descriptionMaxLength === 'number' &&
    descriptionMaxLength > 0 &&
    !isDescriptionEmpty &&
    descriptionText.length > descriptionMaxLength;
  const truncatedDescription =
    shouldCollapse && !isDescriptionExpanded ? `${descriptionText.slice(0, descriptionMaxLength).trimEnd()}…` : null;

  return (
    <div className="lg:w-2/5 flex flex-col gap-4">
      <MissionDetailsHeader game={game} className="lg:hidden" />
      <div className="relative w-full aspect-video overflow-hidden rounded-xl border border-white/10 bg-black/40 group">
        <img
          src={game.mission.image?.url || '/images/logo.webp'}
          alt={game.mission.name}
          className={cn(
            'h-full w-full transition-transform duration-300 group-hover:scale-105',
            game.mission.image?.url ? 'object-cover' : 'object-contain p-8',
          )}
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent" />

        {/* Image Overlay Info */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="flex items-center gap-2 text-white">
            <CalendarIcon className="size-4" />
            {game.date && <span className="text-sm font-semibold">{formatGameDate(game.date)}</span>}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 flex-wrap">
        {showDetailsLink && (
          <Button asChild variant="default" className="flex-1">
            <Link className="group" href={ROUTES.missions.id(game.mission.id)}>
              <EyeIcon className="size-4 text-white group-hover:text-white hover:text-white" />
              <span className="text-white">Переглянути</span>
            </Link>
          </Button>
        )}
        <Button asChild variant="outline" className="flex-1">
          <Link href={game.missionVersion.file?.url ?? ''} download={game.missionVersion.file?.filename ?? true}>
            <DownloadIcon className="size-4" />
            Завантажити
          </Link>
        </Button>
        {showHqLink && game.planId ? (
          <Button asChild variant="outline" className="flex-1">
            <Link href={ROUTES.hq.planById(game.planId)}>
              <LandmarkIcon className="size-4" />
              Штаб
            </Link>
          </Button>
        ) : null}
        {game.missionVersion.file?.url && (
          <Button asChild variant="outline" className="flex-1">
            <a
              href={ROUTES.apmo(game.missionVersion.file.url)}
              target="_blank"
              rel="noopener noreferrer">
              <MapIcon className="size-4" />
              Відкрити в APMO
            </a>
          </Button>
        )}
      </div>

      {/* Author & game admin */}
      <Card className="p-3">
        <div className="flex flex-col gap-2">
          <div className="flex items-start gap-3">
            <UserIcon className="mt-0.5 size-4 shrink-0 text-lime-500" />
            <div className="min-w-0">
              <MissionAuthorsText
                mission={game.mission}
                className="text-sm text-zinc-500"
                userClassName="text-zinc-200"
              />
            </div>
          </div>
          {game.admin && (
            <div className="flex items-start gap-3 border-t border-white/10 pt-2">
              <UserRoundCog className="mt-0.5 size-4 shrink-0 text-lime-500" />
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                  Ігровий адміністратор
                </div>
                <UserNicknameText user={game.admin} className="text-sm text-zinc-200" />
              </div>
            </div>
          )}
        </div>
      </Card>

      {showDescription && !isDescriptionEmpty && (
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <InfoIcon className="size-4 text-lime-500" />
            <span className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Опис сценарію</span>
          </div>
          {truncatedDescription ? (
            <p className="text-sm leading-relaxed text-zinc-200 whitespace-pre-wrap wrap-break-word">
              {truncatedDescription}
            </p>
          ) : (
            <MessageContent
              message={game.mission.description}
              textOnly
              className="text-sm leading-relaxed text-zinc-200"
            />
          )}
          {shouldCollapse && (
            <button
              type="button"
              className="mt-2 text-sm font-medium text-lime-400 hover:text-lime-300"
              onClick={() => setIsDescriptionExpanded(prev => !prev)}>
              {isDescriptionExpanded ? 'Сховати' : 'Більше'}
            </button>
          )}
        </Card>
      )}
    </div>
  );
};
