import { ListIcon, SearchIcon, XIcon } from 'lucide-react';
import { FC, useEffect, useRef, useState } from 'react';

import { Button } from '@/shared/ui/atoms/button';
import { FIELD_CLASS_NAME, FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import type { RulesChapter } from '../lib/rule-content';

type RulesNavProps = {
  chapters: RulesChapter[];
  query: string;
  isSearching: boolean;
  activeChapterId: string;
  onQueryChange: (query: string) => void;
  onChooseChapter: (id: string) => void;
};

/** Пошук і зміст. На комп'ютері завжди ліворуч, на телефоні закріплені зверху, а зміст відкривається кнопкою. */
export const RulesNav: FC<RulesNavProps> = ({
  chapters,
  query,
  isSearching,
  activeChapterId,
  onQueryChange,
  onChooseChapter,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const closeOutside = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };

    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  // Зміст може не вміститися по висоті: тримає позначений розділ на видноті, не чіпаючи саму сторінку.
  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector('[aria-current]');
    if (!list || !link) return;

    const listRect = list.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    if (linkRect.top >= listRect.top && linkRect.bottom <= listRect.bottom) return;

    list.scrollTop += linkRect.top - listRect.top - (listRect.height - linkRect.height) / 2;
  }, [activeChapterId, isOpen]);

  return (
    <div
      ref={rootRef}
      className={cn(
        'sticky top-16 z-20 -mx-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2 bg-[#111413] px-3 py-2 sm:-mx-4 sm:px-4',
        'lg:top-20 lg:mx-0 lg:flex lg:max-h-[calc(100dvh-96px)] lg:flex-col lg:gap-2.5 lg:bg-transparent lg:p-0 xl:top-28 xl:max-h-[calc(100dvh-128px)]',
      )}>
      <div role="search" className="relative shrink-0">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-zinc-400" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          aria-label="Пошук у правилах"
          placeholder="Пошук у правилах"
          autoComplete="off"
          enterKeyHint="search"
          className={cn(
            FIELD_CLASS_NAME,
            'appearance-none pr-11 pl-10.5 placeholder-shown:pr-3 [&::-webkit-search-cancel-button]:hidden',
          )}
          // Відкритий зміст закрив би собою результати пошуку.
          onFocus={() => setIsOpen(false)}
          onChange={event => onQueryChange(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter') event.currentTarget.blur();
            if (event.key === 'Escape') onQueryChange('');
          }}
        />
        {query && (
          <button
            type="button"
            aria-label="Очистити пошук"
            className={cn(
              'absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-lg text-zinc-300 transition-colors hover:text-white',
              FOCUS_RING_CLASS_NAME,
            )}
            onClick={() => {
              onQueryChange('');
              inputRef.current?.focus();
            }}>
            <XIcon className="size-4.5" />
          </button>
        )}
      </div>

      <Button
        ref={toggleRef}
        variant="soft"
        size="md"
        aria-expanded={isOpen}
        aria-controls="rules-chapters"
        className="aria-expanded:bg-lime-700 lg:hidden"
        onClick={() => setIsOpen(!isOpen)}>
        <ListIcon className="size-4.5" />
        Розділи
      </Button>

      <nav
        ref={listRef}
        id="rules-chapters"
        aria-label="Розділи правил"
        className={cn(
          'absolute inset-x-0 top-full max-h-[calc(100dvh-124px)] overflow-y-auto overscroll-contain rounded-b-2xl bg-[#111413] px-2 pt-1 pb-3 shadow-[0_24px_40px_rgba(0,0,0,0.6)] [scrollbar-color:rgba(255,255,255,0.2)_transparent] [scrollbar-width:thin] sm:px-3',
          'lg:static lg:block lg:max-h-none lg:min-h-0 lg:overscroll-auto lg:rounded-2xl lg:bg-white/5.5 lg:p-1.5 lg:shadow-none',
          !isOpen && 'hidden',
        )}>
        {chapters.map(chapter => (
          <a
            key={chapter.id}
            href={`#${chapter.id}`}
            data-slot="button"
            aria-current={chapter.id === activeChapterId || undefined}
            className={cn(
              'grid min-h-11 grid-cols-[26px_minmax(0,1fr)_auto] items-center gap-x-1.5 rounded-[9px] px-2.5 py-2 leading-[1.22] text-zinc-300 transition-colors hover:bg-white/8 hover:text-white focus-visible:ring-inset',
              'aria-[current=true]:bg-lime-700/50 aria-[current=true]:font-semibold aria-[current=true]:text-white',
              'lg:min-h-0 lg:items-baseline lg:py-1.75 lg:[@media(max-height:720px)]:py-[3.5px] lg:[@media(max-height:720px)]:text-[15px] lg:[@media(max-height:720px)]:leading-[1.16]',
              FOCUS_RING_CLASS_NAME,
            )}
            onClick={() => {
              setIsOpen(false);
              onChooseChapter(chapter.id);
            }}>
            <span className="font-bold text-lime-400 tabular-nums">{chapter.id}</span>
            <span>{chapter.title}</span>
            {isSearching && (
              <span aria-label={`Знайдено ${chapter.rules.length}`} className="font-bold text-white tabular-nums">
                {chapter.rules.length}
              </span>
            )}
          </a>
        ))}
        {!chapters.length && <p className="p-2.5 text-zinc-400">Немає розділів</p>}
      </nav>
    </div>
  );
};
