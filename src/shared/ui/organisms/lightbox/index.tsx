'use client';

import { FC, PropsWithChildren, useEffect, useRef } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';

import { Dialog, DialogContent, DialogTitle } from '@/shared/ui/organisms/dialog';
import { cn } from '@/shared/utils/cn';

type LightboxProps = PropsWithChildren<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** Лічильник під знімком, наприклад «1 з 2». */
  position?: string;
  onPrevious?: () => void;
  onNext?: () => void;
}>;

const ARROW_CLASS_NAME =
  'absolute bottom-3 z-10 grid size-13 cursor-pointer place-items-center rounded-full bg-black/60 text-white transition-colors outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-lime-500 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2';

/** Перегляд фото й відео на весь екран. Стрілки на клавіатурі гортають, Escape закриває. */
export const Lightbox: FC<LightboxProps> = ({ open, onOpenChange, title, position, onPrevious, onNext, children }) => {
  const handlersRef = useRef({ onPrevious, onNext });
  handlersRef.current = { onPrevious, onNext };

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const handler = { ArrowLeft: handlersRef.current.onPrevious, ArrowRight: handlersRef.current.onNext }[event.key];
      if (!handler) return;

      event.preventDefault();
      handler();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        splitLayout
        fullScreenOnPhone
        aria-describedby={undefined}
        overlayClassName="bg-black/88 sm:p-0 [@media(max-height:479px)]:sm:p-0"
        className="h-full max-w-none rounded-none bg-transparent shadow-none max-sm:animate-none">
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <div
          className="grid min-h-0 flex-1 place-items-center px-2 pt-15 pb-19 sm:px-20 sm:py-14"
          onClick={event => {
            // Клік повз знімок закриває перегляд.
            if (event.target === event.currentTarget) onOpenChange(false);
          }}>
          {children}
        </div>
        {onPrevious && (
          <button
            type="button"
            aria-label="Попереднє"
            className={cn(ARROW_CLASS_NAME, 'left-3 sm:left-4')}
            onClick={onPrevious}>
            <ChevronLeftIcon className="size-7" />
          </button>
        )}
        {onNext && (
          <button
            type="button"
            aria-label="Наступне"
            className={cn(ARROW_CLASS_NAME, 'right-3 sm:right-4')}
            onClick={onNext}>
            <ChevronRightIcon className="size-7" />
          </button>
        )}
        {position && (
          <p
            aria-live="polite"
            className="pointer-events-none absolute inset-x-0 bottom-6.5 text-center text-base text-zinc-300 sm:bottom-4">
            {position}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
};

/** Знімок або відео всередині Lightbox. */
export const LIGHTBOX_MEDIA_CLASS_NAME = 'max-h-full max-w-full min-h-0 min-w-0 object-contain';
