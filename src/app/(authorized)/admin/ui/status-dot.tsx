import { FC, PropsWithChildren } from 'react';

import { cn } from '@/shared/utils/cn';

const TONES = {
  success: { dot: 'bg-green-500', text: 'text-zinc-300' },
  warning: { dot: 'bg-amber-500', text: 'text-amber-300' },
  danger: { dot: 'bg-red-500', text: 'text-red-300' },
  neutral: { dot: 'bg-zinc-500', text: 'text-zinc-400' },
};

/** Стан запису: кольорова крапка й слово. */
export const StatusDot: FC<PropsWithChildren<{ tone: keyof typeof TONES; className?: string }>> = ({
  tone,
  className,
  children,
}) => (
  <span className={cn('inline-flex items-baseline gap-2', TONES[tone].text, className)}>
    <span aria-hidden className={cn('size-2 shrink-0 -translate-y-px rounded-full', TONES[tone].dot)} />
    <span>{children}</span>
  </span>
);
