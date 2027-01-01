'use client';

import { PlayIcon } from 'lucide-react';
import { FC, useEffect, useRef } from 'react';

import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

type YoutubeVideoProps = {
  id: string;
  title: string;
  isPlaying: boolean;
  onPlay: () => void;
  className?: string;
  playClassName?: string;
};

const YoutubePlayer: FC<Pick<YoutubeVideoProps, 'id' | 'title'>> = ({ id, title }) => {
  const ref = useRef<HTMLIFrameElement>(null);

  // Обкладинка-кнопка щойно зникла: фокус переходить на плеєр, а не губиться.
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <iframe
      ref={ref}
      className="absolute inset-0 h-full w-full"
      src={`https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1`}
      title={title}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  );
};

/** Відео YouTube: спершу обкладинка, плеєр вантажиться лише після натискання. */
export const YoutubeVideo: FC<YoutubeVideoProps> = ({ id, title, isPlaying, onPlay, className, playClassName }) => {
  if (isPlaying) {
    return (
      <div className={cn('relative overflow-hidden bg-black', className)}>
        <YoutubePlayer id={id} title={title} />
      </div>
    );
  }

  return (
    <button
      type="button"
      aria-label={`Дивитися: ${title}`}
      onClick={onPlay}
      className={cn(
        'group/video relative block w-full cursor-pointer overflow-hidden bg-black',
        FOCUS_RING_CLASS_NAME,
        className,
      )}>
      <img
        className="absolute inset-0 h-full w-full object-cover opacity-85 transition-opacity group-hover/video:opacity-100"
        src={`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`}
        width={1280}
        height={720}
        loading="lazy"
        alt=""
      />
      <span
        className={cn(
          'absolute top-1/2 left-1/2 grid size-18 -translate-1/2 place-items-center rounded-full bg-lime-700/95 text-white transition-colors group-hover/video:bg-lime-600',
          playClassName,
        )}>
        <PlayIcon aria-hidden className="ml-[6%] size-[42%] fill-current" />
      </span>
    </button>
  );
};
