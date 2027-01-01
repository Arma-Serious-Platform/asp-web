import { FC, PropsWithChildren, ReactNode } from 'react';

import { CARD_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

/** Прості записи плитками в кілька колонок, щоб менше гортати. */
export const TileList: FC<PropsWithChildren<{ isWide?: boolean }>> = ({ isWide, children }) => (
  <ul
    className={cn(
      'grid gap-2',
      isWide
        ? 'grid-cols-[repeat(auto-fill,minmax(min(100%,25rem),1fr))]'
        : 'grid-cols-[repeat(auto-fill,minmax(min(100%,18.75rem),1fr))]',
    )}>
    {children}
  </ul>
);

type TileProps = PropsWithChildren<{
  title: string;
  image?: ReactNode;
  actions: ReactNode;
}>;

export const Tile: FC<TileProps> = ({ title, image, actions, children }) => (
  <li
    className={cn(
      CARD_CLASS_NAME,
      'flex min-h-17 items-center gap-3 rounded-[14px] py-2 pr-2.5 pl-4 transition-colors hover:bg-white/8',
    )}>
    {image}
    <div className="min-w-0 flex-1 text-[0.9375rem] leading-snug text-zinc-400">
      <p className="text-[1.0625rem] leading-tight font-semibold wrap-anywhere text-white">{title}</p>
      {children}
    </div>
    <div className="flex shrink-0 gap-0.5 [&_button]:bg-transparent [&_button:hover]:bg-white/14">{actions}</div>
  </li>
);
