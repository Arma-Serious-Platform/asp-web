import { ExternalLinkIcon, TriangleAlertIcon } from 'lucide-react';
import { FC, PropsWithChildren, ReactNode } from 'react';

import { Button, ButtonProps } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';

/** На телефоні широкий вміст кроку починається від краю картки, під номером. */
export const GUIDE_STEP_WIDE_CLASS_NAME = 'max-md:-ml-8.5';

/** Крок інструкції: номер, пояснення і дія праворуч або під текстом. */
export const GuideStep: FC<
  PropsWithChildren<{
    number: number;
    title: string;
    action?: ReactNode;
    /** Дія стоїть під текстом і на широкому екрані. */
    isActionBelow?: boolean;
  }>
> = ({ number, title, action, isActionBelow = false, children }) => (
  <li
    className={cn(
      'grid grid-cols-[26px_minmax(0,1fr)] items-start gap-x-2 gap-y-1 p-4 not-first:border-t not-first:border-white/8 md:gap-x-3.5 md:px-6 md:py-5',
      isActionBelow ? 'md:grid-cols-[34px_minmax(0,1fr)]' : 'md:grid-cols-[34px_minmax(0,1fr)_auto]',
    )}>
    <span aria-hidden className="text-[25px] leading-[26px] font-extrabold text-lime-400 tabular-nums md:text-[28px]">
      {number}
    </span>
    <div className="min-w-0 leading-normal text-zinc-200 [&_b]:text-white [&>p]:mt-1 [&>p]:max-w-[70ch]">
      <h3 className="text-xl leading-[26px] font-bold text-white">{title}</h3>
      {children}
    </div>
    {action && (
      <div
        className={cn(
          'mt-2.5 grid gap-2 max-md:col-span-full',
          isActionBelow ? 'md:col-start-2 md:justify-self-start' : 'md:mt-0 md:min-w-57.5 md:self-center',
        )}>
        {action}
      </div>
    )}
  </li>
);

export const GuideWarning: FC<PropsWithChildren> = ({ children }) => (
  <div
    className={cn(
      'mt-2.5 flex items-start gap-2.5 rounded-[10px] bg-amber-500/15 px-3.5 py-2 leading-snug text-amber-200 md:w-fit',
      GUIDE_STEP_WIDE_CLASS_NAME,
    )}>
    <TriangleAlertIcon aria-hidden className="mt-0.5 size-4.5 shrink-0 text-amber-400" />
    {children}
  </div>
);

export const GuideExternalLink: FC<PropsWithChildren<{ href: string; variant?: ButtonProps['variant'] }>> = ({
  href,
  variant = 'soft',
  children,
}) => (
  <Button asChild variant={variant} size="md">
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ExternalLinkIcon aria-hidden />
    </a>
  </Button>
);
