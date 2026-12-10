import { observer } from 'mobx-react-lite';
import Image from 'next/image';
import { FC } from 'react';

import { SideType, Squad } from '@/shared/sdk/types';
import { cn } from '@/shared/utils/cn';

import { checkDarkLogo, isDarkLogo } from '../lib/dark-logo';
import { getSideTheme } from '@/shared/ui/design-system';

export const SquadEmblem: FC<{
  squad: Squad;
  /** Найбільший розмір на екрані, px. За ним next/image обирає файл. */
  size: number;
  alt?: string;
  eager?: boolean;
  /** Сторона, кольором якої світиться обрана емблема. */
  glowSide?: SideType;
  className?: string;
}> = observer(({ squad, size, alt = '', eager, glowSide, className }) => {
  const src = squad.logo?.url || '/images/avatar.jpg';
  const isDark = isDarkLogo(src);

  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      loading={eager ? 'eager' : 'lazy'}
      draggable={false}
      // Локальне сховище віддає файли по http, оптимізатор такі адреси не бере.
      unoptimized={src.startsWith('http:')}
      onLoad={event => checkDarkLogo(src, event.currentTarget)}
      className={cn(
        'aspect-square rounded-xl object-contain',
        // Темний квадрат навколо круглої емблеми зливається з фоном сторінки.
        isDark && 'rounded-full mix-blend-lighten',
        isDark && !glowSide && 'mask-[radial-gradient(circle_closest-side,#000_88%,transparent)]',
        glowSide && (isDark ? ['brightness-115', getSideTheme(glowSide).halo] : getSideTheme(glowSide).glow),
        className,
      )}
    />
  );
});
