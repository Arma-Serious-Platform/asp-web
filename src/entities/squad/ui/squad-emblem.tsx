import { observer } from 'mobx-react-lite';
import Image from 'next/image';
import { FC } from 'react';

import { SideType, Squad } from '@/shared/sdk/types';
import { cn } from '@/shared/utils/cn';

import { checkDarkLogo, isDarkLogo } from '../lib/dark-logo';
import { checkLogoBounds, getLogoBounds, getTrimScale, getTrimStyle, TRIM_CLASS_NAME } from '../lib/logo-trim';
import { getSideTheme } from '@/shared/ui/design-system';

export const SquadEmblem: FC<{
  squad: Squad;
  /** Найбільший розмір на екрані, px. За ним next/image обирає файл. */
  size: number;
  alt?: string;
  eager?: boolean;
  /** Сторона, кольором якої світиться обрана емблема. */
  glowSide?: SideType;
  /** Прибирає прозорі поля файлу. На комп'ютері видима частина стає до цього краю, на телефоні — по центру. */
  trimTo?: 'left' | 'right';
  className?: string;
}> = observer(({ squad, size, alt = '', eager, glowSide, trimTo, className }) => {
  const src = squad.logo?.url || '/images/avatar.jpg';
  const isDark = isDarkLogo(src);
  const bounds = trimTo && getLogoBounds(src);
  // Після обрізання логотип більший, тож і файл потрібен більший.
  const imageSize = bounds ? Math.round(size * getTrimScale(bounds)) : size;

  return (
    <Image
      src={src}
      alt={alt}
      width={imageSize}
      height={imageSize}
      loading={eager ? 'eager' : 'lazy'}
      draggable={false}
      // Локальне сховище віддає файли по http, оптимізатор такі адреси не бере.
      unoptimized={src.startsWith('http:')}
      onLoad={event => {
        checkDarkLogo(src, event.currentTarget);
        if (trimTo) checkLogoBounds(src, event.currentTarget);
      }}
      onError={() => trimTo && checkLogoBounds(src)}
      style={bounds && trimTo && getTrimStyle(bounds, trimTo)}
      className={cn(
        'aspect-square rounded-xl object-contain',
        // Темний квадрат навколо круглої емблеми зливається з фоном сторінки.
        isDark && 'rounded-full mix-blend-lighten',
        isDark && !glowSide && 'mask-[radial-gradient(circle_closest-side,#000_88%,transparent)]',
        glowSide && (isDark ? ['brightness-115', getSideTheme(glowSide).halo] : getSideTheme(glowSide).glow),
        // Поки поля невідомі, логотип прихований, щоб не стрибав на очах.
        trimTo && (bounds ? TRIM_CLASS_NAME : 'opacity-0'),
        className,
      )}
    />
  );
});
