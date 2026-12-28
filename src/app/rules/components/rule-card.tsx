import { CopyIcon } from 'lucide-react';
import { FC } from 'react';
import toast from 'react-hot-toast';

import { ROUTES } from '@/shared/config/routes';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import type { Rule } from '../lib/rule-content';
import { HighlightedText } from './highlighted-text';
import { PenaltyInfo } from './penalty-info';

const copyRule = async ({ id, source }: Rule) => {
  const link = `${window.location.origin}${ROUTES.rules}#${id}`;

  try {
    await navigator.clipboard.writeText(`${id}. ${source}\n${link}`);
    toast.success('Правило скопійовано');
  } catch {
    toast.error('Не вдалося скопіювати правило');
  }
};

type RuleCardProps = {
  rule: Rule;
  words: string[];
  /** Правило, на яке веде адреса сторінки. */
  isLinked: boolean;
  /** Місце під покарання праворуч. Немає, якщо в усьому розділі без покарань. */
  hasPenaltyColumn: boolean;
  penaltyRuleIds: Map<string, string>;
  onOpenRule: (id: string) => void;
};

export const RuleCard: FC<RuleCardProps> = ({
  rule,
  words,
  isLinked,
  hasPenaltyColumn,
  penaltyRuleIds,
  onOpenRule,
}) => (
  <article
    id={rule.id}
    aria-label={`Правило ${rule.id}`}
    className={cn(
      'grid scroll-mt-7 grid-cols-[max-content_minmax(0,1fr)_44px] gap-x-2 px-3.5 pt-3 pb-3.5 transition-colors duration-300',
      'md:gap-x-4.5 md:px-4.5 md:pt-3.75 md:pb-4 lg:-scroll-mt-5 xl:scroll-mt-2 2xl:gap-x-6 2xl:px-5.5',
      hasPenaltyColumn
        ? 'md:grid-cols-[48px_minmax(0,1fr)_220px] lg:grid-cols-[52px_minmax(0,1fr)_264px] 2xl:grid-cols-[56px_minmax(0,1fr)_330px]'
        : 'md:grid-cols-[52px_minmax(0,1fr)] 2xl:grid-cols-[56px_minmax(0,1fr)]',
      rule.isNested ? 'pt-0.5 md:pt-1' : 'not-first:border-t not-first:border-white/8',
      isLinked && 'bg-lime-600/20 shadow-[inset_3px_0_0_var(--color-lime-500)]',
    )}>
    <div className="contents md:flex md:flex-col md:items-start md:gap-0.5">
      <a
        href={`#${rule.id}`}
        data-slot="button"
        title={`Посилання на правило ${rule.id}`}
        className={cn(
          'col-start-1 row-start-1 -my-2.5 min-h-11 min-w-8.5 rounded-md py-2.5 leading-6 font-bold tabular-nums underline-offset-3 hover:underline md:my-0 md:min-h-0 md:py-0',
          rule.isNested ? 'text-zinc-300' : 'text-lime-400',
          FOCUS_RING_CLASS_NAME,
        )}
        onClick={() => onOpenRule(rule.id)}>
        <HighlightedText text={rule.id} words={words} />
      </a>
      <button
        type="button"
        aria-label={`Скопіювати правило ${rule.id}`}
        title="Скопіювати текст і посилання"
        className={cn(
          'col-start-3 row-start-1 -mt-2.5 -mr-3 -mb-2.5 grid size-11 cursor-pointer place-items-center rounded-lg text-zinc-400 transition-colors hover:bg-white/12 hover:text-white md:my-0 md:mr-0 md:-ml-2.25 md:size-8.5',
          FOCUS_RING_CLASS_NAME,
        )}
        onClick={() => copyRule(rule)}>
        <CopyIcon className="size-4" />
      </button>
    </div>

    <div className="contents md:block">
      {rule.title && (
        <h3 className="col-start-2 row-start-1 text-lg leading-6 font-bold text-pretty">
          <HighlightedText text={rule.title} words={words} />
        </h3>
      )}
      {rule.paragraphs.map((paragraph, index) => (
        <p
          key={index}
          className={cn(
            'col-span-full mt-1.5 leading-normal wrap-anywhere text-zinc-200 md:mt-2 md:first:mt-0 md:[h3+&]:mt-0.75',
            hasPenaltyColumn ? 'max-w-[82ch]' : 'max-w-[98ch]',
          )}>
          <HighlightedText text={paragraph} words={words} />
        </p>
      ))}
    </div>

    {rule.penalty && (
      <PenaltyInfo penalty={rule.penalty} words={words} penaltyRuleIds={penaltyRuleIds} onOpenRule={onOpenRule} />
    )}
  </article>
);
