import { FC, Fragment } from 'react';

import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import { getPenaltyKind, type Penalty, type PenaltyKind } from '../lib/rule-content';
import { HighlightedText } from './highlighted-text';

const KIND_CLASS_NAME: Record<PenaltyKind, string> = {
  warning: 'bg-amber-500/20 text-amber-300',
  readOnly: 'bg-orange-500/24 text-orange-300',
  ban: 'bg-red-500/25 text-red-300',
};

const PenaltyName: FC<{ name: string; words: string[]; ruleId?: string; onOpenRule: (id: string) => void }> = ({
  name,
  words,
  ruleId,
  onOpenRule,
}) => {
  const kind = getPenaltyKind(name);
  const className = cn(
    'inline-flex min-h-8 items-center rounded-[7px] px-2.25 leading-tight font-semibold md:min-h-6.5',
    kind ? KIND_CLASS_NAME[kind] : 'bg-white/12 text-white',
  );
  const label = (
    <span>
      <HighlightedText text={name} words={words} />
    </span>
  );

  if (!ruleId) return <span className={className}>{label}</span>;

  return (
    <a
      href={`#${ruleId}`}
      data-slot="button"
      title={`Що це означає: правило ${ruleId}`}
      className={cn(className, 'transition-[filter] hover:brightness-125', FOCUS_RING_CLASS_NAME)}
      onClick={() => onOpenRule(ruleId)}>
      {label}
    </a>
  );
};

type PenaltyInfoProps = {
  penalty: Penalty;
  words: string[];
  /** Правила, які пояснюють види покарань. */
  penaltyRuleIds: Map<string, string>;
  onOpenRule: (id: string) => void;
};

export const PenaltyInfo: FC<PenaltyInfoProps> = ({ penalty, words, penaltyRuleIds, onOpenRule }) => (
  <dl className="col-span-full mt-2.5 rounded-[10px] bg-black/28 px-3 py-2.25 text-[15px] leading-snug text-zinc-300 md:col-span-1 md:mt-0 md:rounded-none md:bg-transparent md:p-0">
    <dt className="text-sm text-zinc-400">Покарання</dt>
    <dd className="mt-0.75 flex flex-wrap items-center gap-x-1.75 gap-y-1.25">
      {penalty.names.map((name, index) => (
        <Fragment key={name}>
          {index > 0 && <span>або</span>}
          <PenaltyName name={name} words={words} ruleId={penaltyRuleIds.get(name)} onOpenRule={onOpenRule} />
        </Fragment>
      ))}
    </dd>
    {penalty.size && (
      <>
        <dt className="mt-1.75 text-sm text-zinc-400">{penalty.sizeLabel}</dt>
        <dd>
          <HighlightedText text={penalty.size} words={words} />
        </dd>
      </>
    )}
  </dl>
);
