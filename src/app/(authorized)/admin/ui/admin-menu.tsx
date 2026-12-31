'use client';

import { FC, Fragment } from 'react';
import { ChevronDownIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { CARD_CLASS_NAME, FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { SCROLL_CLASS_NAME } from '@/shared/ui/design-system/popup';
import { Menu, MenuItem, MenuSeparator } from '@/shared/ui/moleculas/menu';
import { cn } from '@/shared/utils/cn';
import { AdminSection } from './admin-sections';

type AdminMenuProps = {
  groups: AdminSection[][];
};

/** Меню розділів ліворуч від сторінки. */
export const AdminMenu: FC<AdminMenuProps> = ({ groups }) => {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Розділи адмінки"
      className={cn(CARD_CLASS_NAME, SCROLL_CLASS_NAME, 'sticky top-20 max-h-[calc(100dvh-6rem)] p-1.5 max-lg:hidden')}>
      {groups.map((group, index) => (
        <Fragment key={group[0].href}>
          {index > 0 && <hr className="mx-2 my-1.5 h-px border-0 bg-white/10" />}
          {group.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              data-slot="button"
              href={href}
              aria-current={pathname === href ? 'page' : undefined}
              className={cn(
                'flex min-h-9.5 items-center gap-2.75 rounded-[9px] px-3 py-1 leading-tight text-zinc-300 transition-colors hover:bg-white/8 hover:text-white focus-visible:ring-inset aria-[current=page]:bg-lime-700/50 aria-[current=page]:font-semibold aria-[current=page]:text-white [&_svg]:text-zinc-400 aria-[current=page]:[&_svg]:text-lime-300',
                FOCUS_RING_CLASS_NAME,
              )}>
              <Icon aria-hidden className="size-4.75 shrink-0" />
              {label}
            </Link>
          ))}
        </Fragment>
      ))}
    </nav>
  );
};

/** Назва розділу, яка на телефоні й планшеті відкриває той самий список. */
export const AdminMenuButton: FC<AdminMenuProps & { title: string }> = ({ groups, title }) => {
  const pathname = usePathname();
  const Icon = groups.flat().find(section => section.href === pathname)?.icon;

  return (
    <Menu
      title="Розділи адмінки"
      align="start"
      sheetClassName="max-h-[90dvh]"
      trigger={
        <button
          type="button"
          aria-label={`Розділ: ${title}`}
          className={cn(
            'inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-xl bg-white/10 py-1 pr-3 pl-3.5 text-left text-[1.3125rem] leading-tight font-extrabold tracking-tight transition-colors hover:bg-white/16 sm:text-2xl lg:hidden',
            FOCUS_RING_CLASS_NAME,
          )}>
          {Icon && <Icon aria-hidden className="size-5.5 shrink-0 text-lime-300" />}
          {title}
          <ChevronDownIcon aria-hidden className="size-5.5 shrink-0 text-zinc-300" />
        </button>
      }>
      {groups.map((group, index) => (
        <Fragment key={group[0].href}>
          {index > 0 && <MenuSeparator />}
          {group.map(({ href, label, icon: SectionIcon }) => (
            <MenuItem key={href} href={href} icon={<SectionIcon />} isCurrent={pathname === href} isCompact>
              {label}
            </MenuItem>
          ))}
        </Fragment>
      ))}
    </Menu>
  );
};
