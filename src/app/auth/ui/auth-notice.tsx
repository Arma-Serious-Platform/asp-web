import { TriangleAlertIcon } from 'lucide-react';
import { FC, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

import { AuthNotice } from '../lib/request-error';

export const NoticeBox: FC<AuthNotice & { role?: 'alert' | 'status'; className?: string }> = ({
  title,
  text,
  isWarning,
  role = 'alert',
  className,
}) => (
  <div
    role={role}
    className={cn(
      'grid grid-cols-[auto_minmax(0,1fr)] gap-2.5 rounded-[10px] px-3.5 py-2.75 text-[15.5px] leading-[1.4]',
      isWarning
        ? 'bg-amber-500/15 inset-shadow-[3px_0_0_var(--color-amber-500)]'
        : 'bg-red-500/16 inset-shadow-[3px_0_0_var(--color-red-500)]',
      className,
    )}>
    <TriangleAlertIcon aria-hidden className={cn('mt-px size-5', isWarning ? 'text-amber-400' : 'text-red-300')} />
    <div>
      <p className="font-bold">{title}</p>
      {text && <div>{text}</div>}
    </div>
  </div>
);

const RESULT_TONE = {
  success: 'bg-lime-700/45 text-lime-200',
  warning: 'bg-amber-500/20 text-amber-400',
  danger: 'bg-red-500/20 text-red-300',
} as const;

/** Значок підсумку: лист надіслано, акаунт підтверджено, посилання не діє. */
export const ResultIcon: FC<{ tone?: keyof typeof RESULT_TONE; children: ReactNode }> = ({
  tone = 'success',
  children,
}) => (
  <div
    aria-hidden
    className={cn('mb-3.5 grid size-15 place-items-center rounded-full [&_svg]:size-7', RESULT_TONE[tone])}>
    {children}
  </div>
);
