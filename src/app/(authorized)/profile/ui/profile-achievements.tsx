'use client';

import { ChevronUpIcon } from 'lucide-react';
import Image from 'next/image';
import { FC, useId, useState } from 'react';

import { Achievement } from '@/shared/sdk/types';
import { TooltipContent, TooltipPrimitive, TooltipProvider, TooltipTrigger } from '@/shared/ui/moleculas/tooltip';
import { cn } from '@/shared/utils/cn';

const PREVIEW_LIMIT = 8;

const TILE_CLASS_NAME =
  'flex size-10 sm:size-8 cursor-pointer items-center justify-center overflow-hidden rounded-lg outline-none focus-visible:ring-2';

const AchievementIcon: FC<{ url?: string | null; size: number; className: string }> = ({ url, size, className }) =>
  url ? (
    <Image
      src={url}
      alt=""
      width={size}
      height={size}
      unoptimized={url.startsWith('http:')}
      className={cn('shrink-0', className)}
    />
  ) : (
    <span
      aria-hidden
      className={cn('flex shrink-0 items-center justify-center bg-white/10 font-bold text-zinc-400', className)}>
      ?
    </span>
  );

/** Значки під позивним. Назва й опис відкриваються наведенням, клавіатурою або дотиком. */
export const ProfileAchievements: FC<{ achievements?: Achievement[] | null; ringClassName: string }> = ({
  achievements,
  ringClassName,
}) => {
  const headingId = useId();
  const [openId, setOpenId] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  if (!achievements?.length) return null;

  const canExpand = achievements.length > PREVIEW_LIMIT;
  const isWide = canExpand && isExpanded;
  const visible = canExpand && !isExpanded ? achievements.slice(0, PREVIEW_LIMIT - 1) : achievements;

  return (
    <div
      className={cn(
        'mt-2.5 max-sm:col-span-2 sm:mt-2',
        isWide
          ? 'sm:col-span-full sm:row-start-4 lg:row-start-3'
          : 'flex items-center gap-3 sm:col-start-2 sm:row-start-2 sm:self-start',
      )}>
      <h2 id={headingId} className="text-[13px] leading-tight font-semibold tracking-[0.2em] text-zinc-400 uppercase">
        Нагороди
      </h2>
      <TooltipProvider delay={0}>
        <ul aria-labelledby={headingId} className={cn('flex flex-wrap gap-2 sm:gap-1.5', isWide && 'mt-2')}>
          {visible.map(({ id, title, description, icon }) => (
            <li key={id}>
              <TooltipPrimitive
                open={openId === id}
                onOpenChange={open => setOpenId(current => (open ? id : current === id ? null : current))}>
                <TooltipTrigger
                  closeOnClick={false}
                  aria-label={description ? `${title}. ${description}` : title}
                  onClick={() => setOpenId(id)}
                  className={cn(
                    TILE_CLASS_NAME,
                    'bg-black/60 ring-1 ring-white/10 hover:ring-2 data-popup-open:ring-2',
                    ringClassName,
                  )}>
                  <AchievementIcon url={icon?.url} size={40} className="size-10 object-cover sm:size-8" />
                </TooltipTrigger>
                <TooltipContent
                  side="bottom"
                  align="start"
                  sideOffset={12}
                  className="flex w-max max-w-[min(21.25rem,calc(100vw-1.5rem))] items-center gap-3.5 rounded-2xl border-0 bg-[#202422] py-3.5 pr-4.5 pl-3.5 text-base text-white shadow-2xl [&>[data-side]]:size-3.5 [&>[data-side]]:translate-y-0! [&>[data-side]]:bg-[#202422]! [&>[data-side=bottom]]:-top-1.5! [&>[data-side=top]]:-bottom-1.5!">
                  <AchievementIcon
                    url={icon?.url}
                    size={64}
                    className="size-16 rounded-[10px] object-contain text-2xl"
                  />
                  <span className="min-w-0 wrap-anywhere">
                    <span className="block text-lg leading-tight font-bold">{title}</span>
                    {description && (
                      <span className="mt-0.5 block text-[15px] leading-snug text-zinc-300">{description}</span>
                    )}
                  </span>
                </TooltipContent>
              </TooltipPrimitive>
            </li>
          ))}
          {canExpand && (
            <li>
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-label={isExpanded ? 'Згорнути нагороди' : `Показати всі нагороди: ${achievements.length}`}
                className={cn(TILE_CLASS_NAME, 'bg-white/12 font-bold hover:bg-white/20', ringClassName)}
                onClick={() => setIsExpanded(value => !value)}>
                {isExpanded ? <ChevronUpIcon className="size-5" /> : `+${achievements.length - visible.length}`}
              </button>
            </li>
          )}
        </ul>
      </TooltipProvider>
    </div>
  );
};
