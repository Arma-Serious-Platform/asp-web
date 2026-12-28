'use client';

import { FC, MouseEventHandler, PropsWithChildren } from 'react';
import NextLink from 'next/link';

import { ROUTES } from '@/shared/config/routes';
import { usePathname } from 'next/navigation';
import { cn } from '@/shared/utils/cn';

export const Link: FC<
  PropsWithChildren<{
    href: keyof typeof ROUTES | string;
    className?: string;
    activeClassName?: string;
    isActive?: boolean;
    onClick?: MouseEventHandler<HTMLAnchorElement>;
    /** "button": посилання має вигляд кнопки, тому колір тексту під курсором не міняється. */
    'data-slot'?: 'button';
  }>
> = ({ children, href, className, activeClassName, isActive, onClick, 'data-slot': dataSlot }) => {
  const pathname = usePathname();

  return (
    <NextLink
      data-slot={dataSlot}
      href={href}
      className={cn(className, {
        'text-text-primary': isActive || pathname === href,
        [activeClassName || '']: isActive || pathname === href,
      })}
      onClick={onClick}>
      {children}
    </NextLink>
  );
};
