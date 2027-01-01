import { FC, useState } from 'react';

import type { PlayerStatsTrend } from '@/shared/sdk/stats/stats.schemas';
import { cn } from '@/shared/utils/cn';

import { formatMonth, formatNumber, pluralize } from '../model/stats-format';
import {
  BLOCK_CLASS_NAME,
  CONTROL_HEIGHT_CLASS_NAME,
  HEADING_CLASS_NAME,
  SEGMENT_CLASS_NAME,
  SideTheme,
} from '@/shared/ui/design-system';

type MetricKey = Exclude<keyof PlayerStatsTrend, 'month'>;

const METRICS: { key: MetricKey; label: string }[] = [
  { key: 'missions', label: 'Місії' },
  { key: 'kills', label: 'Вбивства' },
  { key: 'deaths', label: 'Смерті' },
  { key: 'killAssists', label: 'Допомога' },
  { key: 'kd', label: 'KD' },
  { key: 'medicalPoints', label: 'Медицина' },
];

const MONTH_FACTS: { key: MetricKey; forms: [string, string, string] }[] = [
  { key: 'missions', forms: ['місія', 'місії', 'місій'] },
  { key: 'kills', forms: ['вбивство', 'вбивства', 'вбивств'] },
  { key: 'deaths', forms: ['смерть', 'смерті', 'смертей'] },
  { key: 'killAssists', forms: ['допомога', 'допомоги', 'допомог'] },
  { key: 'medicalPoints', forms: ['мед. очко', 'мед. очки', 'мед. очок'] },
];

/** Коли місяців більше, підписи над усіма стовпчиками вже не вміщаються. */
const LABELED_MONTHS_LIMIT = 9;

export const StatsMonths: FC<{ trend: PlayerStatsTrend[]; theme: SideTheme; className?: string }> = ({
  trend,
  theme,
  className,
}) => {
  const [metric, setMetric] = useState<MetricKey>('kills');
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

  const months = [...trend].sort((first, second) => first.month.localeCompare(second.month));
  const selected = months.find(({ month }) => month === selectedMonth) ?? months[months.length - 1];
  const max = Math.max(...months.map(item => item[metric]), 0);
  const isCrowded = months.length > LABELED_MONTHS_LIMIT;
  const metricLabel = METRICS.find(({ key }) => key === metric)?.label;

  return (
    <section className={cn(BLOCK_CLASS_NAME, 'min-w-0', className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
        <h2 className={HEADING_CLASS_NAME}>По місяцях</h2>
        <div
          role="group"
          aria-label="Показник"
          className="grid gap-0.5 max-sm:w-full max-sm:grid-cols-3 sm:-mr-2 sm:flex">
          {METRICS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              aria-pressed={metric === key}
              className={cn(
                SEGMENT_CLASS_NAME,
                CONTROL_HEIGHT_CLASS_NAME,
                'px-1 text-[15px] sm:px-2.5',
                metric === key && cn('text-white', theme.active),
              )}
              onClick={() => setMetric(key)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div
        role="group"
        aria-label={`${metricLabel} по місяцях`}
        className="mt-1 flex h-31 gap-0.5 border-b border-white/10 sm:mt-2 sm:h-32">
        {months.map(item => {
          const isSelected = item === selected;

          return (
            <button
              key={item.month}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${formatMonth(item.month)}: ${formatNumber(item[metric])}`}
              className="flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-end rounded-t-lg outline-none hover:bg-white/4 focus-visible:ring-2 focus-visible:ring-lime-500 focus-visible:ring-inset"
              onClick={() => setSelectedMonth(item.month)}
              onFocus={() => setSelectedMonth(item.month)}
              onPointerEnter={event => event.pointerType !== 'touch' && setSelectedMonth(item.month)}>
              {(isSelected || !isCrowded) && (
                <span className={cn('whitespace-nowrap', isSelected ? 'font-bold' : 'font-semibold text-zinc-300')}>
                  {formatNumber(item[metric])}
                </span>
              )}
              <i
                className={cn(
                  'w-[min(1.75rem,74%)] shrink-0 rounded-t transition-[height] duration-300 motion-reduce:transition-none',
                  isSelected ? theme.bar : theme.softBar,
                )}
                style={{ height: `max(2px, calc((100% - 1.625rem) * ${max > 0 ? item[metric] / max : 0}))` }}
              />
            </button>
          );
        })}
      </div>
      <div aria-hidden className="mt-1.5 flex gap-0.5 text-[13px] text-zinc-400 sm:text-sm">
        {months.map(({ month }, index) => (
          <span key={month} className="flex min-w-0 flex-1 justify-center whitespace-nowrap">
            {(!isCrowded || (months.length - 1 - index) % 4 === 0) && formatMonth(month, 'MMMM').slice(0, 3)}
          </span>
        ))}
      </div>

      <p aria-live="polite" className="mt-2.5 flex flex-wrap gap-x-4.5 gap-y-0.5 text-zinc-300">
        <strong className="text-white first-letter:uppercase">{formatMonth(selected.month)}</strong>
        {MONTH_FACTS.map(({ key, forms }) => (
          <span key={key}>
            <b className="text-white">{formatNumber(selected[key])}</b> {pluralize(selected[key], forms)}
          </span>
        ))}
        <span>
          KD <b className="text-white">{formatNumber(selected.kd)}</b>
        </span>
      </p>
    </section>
  );
};
