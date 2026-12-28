'use client';

import { FC, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { Button } from '@/shared/ui/atoms/button';
import { CARD_CLASS_NAME, EMPTY_BLOCK_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { plural } from '@/shared/utils/plural';

import type { RuleSection } from '../data';
import { getPenaltyRuleIds, parseChapters } from '../lib/rule-content';
import { getSearchWords, searchRules } from '../lib/rule-search';
import { useActiveChapter } from '../lib/use-active-chapter';
import { useHash } from '../lib/use-hash';
import { HighlightedText } from './highlighted-text';
import { RuleCard } from './rule-card';
import { RulesNav } from './rules-nav';

const getRulesCountLabel = (count: number) => `${count} ${plural(count, 'правило', 'правила', 'правил')}`;

const RulesRenderer: FC<{ sections: RuleSection[] }> = ({ sections }) => {
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const hash = useHash();

  const chapters = useMemo(() => parseChapters(sections), [sections]);
  const penaltyRuleIds = useMemo(() => getPenaltyRuleIds(chapters), [chapters]);
  const words = useMemo(() => getSearchWords(query), [query]);
  const foundChapters = useMemo(() => searchRules(chapters, words), [chapters, words]);
  const { activeId, chooseChapter } = useActiveChapter(foundChapters.map(chapter => chapter.id));

  const isSearching = words.length > 0;
  const foundCount = foundChapters.reduce((count, chapter) => count + chapter.rules.length, 0);

  const changeQuery = (value: string) => {
    const root = rootRef.current;

    // Результати починаються зверху, навіть якщо шукали з середини сторінки.
    if (root && root.getBoundingClientRect().top < 0) root.scrollIntoView({ behavior: 'instant', block: 'start' });
    setQuery(value);
  };

  /** З результатів пошуку: спершу повертає всі правила, а далі до потрібного веде звичайне посилання. */
  const openRule = (id: string) => {
    if (!isSearching) return;

    flushSync(() => setQuery(''));
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  };

  return (
    <div
      ref={rootRef}
      className="mt-3.5 grid -scroll-mt-10 items-start gap-4.5 lg:mt-5.5 lg:-scroll-mt-6 lg:grid-cols-[330px_minmax(0,1fr)] lg:gap-7 xl:scroll-mt-2 2xl:grid-cols-[360px_minmax(0,1fr)] 2xl:gap-8">
      <RulesNav
        chapters={foundChapters}
        query={query}
        isSearching={isSearching}
        activeChapterId={activeId}
        onQueryChange={changeQuery}
        onChooseChapter={chooseChapter}
      />

      <div className="min-w-0">
        <div role="status">
          {isSearching && foundCount > 0 && (
            <div className="mb-5 flex min-h-13 flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl bg-white/9 py-1.5 pr-2 pl-4">
              <p className="min-w-0 wrap-anywhere">
                <b>Знайдено {getRulesCountLabel(foundCount)}</b> за запитом «{query.trim()}»
              </p>
              <Button variant="soft" size="md" onClick={() => changeQuery('')}>
                Показати всі
              </Button>
            </div>
          )}
          {isSearching && !foundCount && (
            <div className={EMPTY_BLOCK_CLASS_NAME}>
              <h2 className="text-[1.375rem] leading-tight font-bold">Нічого не знайдено</h2>
              <p className="mx-auto mt-1.5 mb-4 max-w-[52ch] text-zinc-300">
                Спробуйте інше слово або його частину, наприклад «техні» замість «технікою». Можна шукати й за номером
                правила.
              </p>
              <Button size="md" onClick={() => changeQuery('')}>
                Показати всі правила
              </Button>
            </div>
          )}
        </div>

        <div className="grid gap-8.5">
          {foundChapters.map(chapter => {
            const headingId = `rules-chapter-${chapter.id}`;
            const hasPenaltyColumn = chapter.rules.some(rule => rule.penalty);

            return (
              <section
                key={chapter.id}
                id={chapter.id}
                aria-labelledby={headingId}
                className="min-w-0 scroll-mt-7 lg:-scroll-mt-5 xl:scroll-mt-2">
                <header className="mb-2.5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2.75 px-0.5 md:gap-x-3.5 md:px-1">
                  <span
                    aria-hidden
                    className="text-[2.375rem] leading-[0.85] font-extrabold tracking-tighter text-lime-400 tabular-nums md:text-[2.875rem]">
                    {chapter.id}
                  </span>
                  <h2
                    id={headingId}
                    className="text-[1.3125rem] leading-[1.12] font-extrabold tracking-tight text-balance md:text-[1.625rem]">
                    <HighlightedText text={chapter.title} words={words} />
                  </h2>
                  <span className="whitespace-nowrap text-zinc-400 max-md:hidden">
                    {getRulesCountLabel(chapter.rules.length)}
                  </span>
                </header>
                <div className={cn(CARD_CLASS_NAME, 'overflow-hidden')}>
                  {chapter.rules.map(rule => (
                    <RuleCard
                      key={rule.id}
                      rule={rule}
                      words={words}
                      isLinked={!isSearching && hash === rule.id}
                      hasPenaltyColumn={hasPenaltyColumn}
                      penaltyRuleIds={penaltyRuleIds}
                      onOpenRule={openRule}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export { RulesRenderer };
