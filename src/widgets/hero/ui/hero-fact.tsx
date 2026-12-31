import { FC, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

/** Підписане значення: «Карта: Farabad». */
export const HeroFact: FC<{ label: string; title?: string; className?: string; children: ReactNode }> = ({
  label,
  title,
  className,
  children,
}) => (
  <div className={cn('min-w-0', className)}>
    <dt className="text-sm text-zinc-400">{label}</dt>
    <dd
      title={title}
      className="line-clamp-2 text-lg leading-tight font-bold wrap-anywhere tabular-nums md:text-[19px] lg:text-[21px]">
      {children}
    </dd>
  </div>
);
