import { FC } from 'react';

import { cn } from '@/shared/utils/cn';

export const ProgressBar: FC<{ value: number; total: number; className?: string }> = ({ value, total, className }) => (
  <span aria-hidden className={cn('block h-1.25 overflow-hidden rounded-full bg-white/14', className)}>
    <span
      className={cn('block h-full rounded-full', value > total ? 'bg-amber-400' : 'bg-lime-500')}
      style={{ width: `${total > 0 ? Math.min(100, (value / total) * 100) : 0}%` }}
    />
  </span>
);
