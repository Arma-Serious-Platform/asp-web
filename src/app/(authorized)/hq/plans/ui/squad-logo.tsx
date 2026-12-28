import { FC } from 'react';

import { cn } from '@/shared/utils/cn';

export const SquadLogo: FC<{ url?: string | null; className?: string }> = ({ url, className }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={url || '/images/avatar.jpg'}
    alt=""
    className={cn('size-6 shrink-0 object-contain', !url && 'rounded-full', className)}
  />
);
