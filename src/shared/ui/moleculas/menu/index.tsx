'use client';

import { FC, PropsWithChildren, ReactNode, createContext, useContext, useMemo, useState } from 'react';
import { EllipsisIcon } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/shared/ui/atoms/button';
import { POPUP_ROW_CLASS_NAME } from '@/shared/ui/design-system/popup';
import { PopoverContent, PopoverRoot, PopoverTrigger } from '@/shared/ui/moleculas/popover';
import { cn } from '@/shared/utils/cn';

const MenuCloseContext = createContext<() => void>(() => undefined);

type MenuProps = PropsWithChildren<{
  /** Кнопка, що відкриває меню. */
  trigger: ReactNode;
  title: string;
  /** Блок над пунктами, наприклад хто увійшов. */
  header?: ReactNode;
  align?: 'start' | 'center' | 'end';
  className?: string;
}>;

/** Меню дій. */
export const Menu: FC<MenuProps> = ({ trigger, title, header, align = 'end', className, children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const close = useMemo(() => () => setIsOpen(false), []);

  return (
    <PopoverRoot open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild aria-haspopup="menu">
        {trigger}
      </PopoverTrigger>
      <PopoverContent title={title} align={align} className={cn('w-max max-w-80 min-w-62', className)}>
        <MenuCloseContext.Provider value={close}>
          {header}
          <div role="menu" aria-label={title}>
            {children}
          </div>
        </MenuCloseContext.Provider>
      </PopoverContent>
    </PopoverRoot>
  );
};

type MenuItemProps = PropsWithChildren<{
  icon?: ReactNode;
  /** Незворотна або небезпечна дія. */
  danger?: boolean;
  disabled?: boolean;
  href?: string;
  onSelect?: () => void;
}>;

export const MenuItem: FC<MenuItemProps> = ({ icon, danger, disabled, href, onSelect, children }) => {
  const close = useContext(MenuCloseContext);

  const className = cn(
    POPUP_ROW_CLASS_NAME,
    'gap-3 hover:bg-white/10 focus-visible:bg-white/10 disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-zinc-300',
    danger && 'text-red-300 hover:bg-red-600/26 focus-visible:bg-red-600/26 [&_svg]:text-red-300',
  );

  const handleSelect = () => {
    close();
    onSelect?.();
  };

  if (href) {
    return (
      <Link role="menuitem" data-slot="button" href={href} className={className} onClick={handleSelect}>
        {icon}
        {children}
      </Link>
    );
  }

  return (
    <button type="button" role="menuitem" disabled={disabled} className={className} onClick={handleSelect}>
      {icon}
      {children}
    </button>
  );
};

export const MenuSeparator: FC = () => <hr className="my-1.5 h-px border-0 bg-white/10" />;

/** Меню дій над рядком таблиці. */
export const RowMenu: FC<PropsWithChildren<{ title: string }>> = ({ title, children }) => (
  <Menu
    title={title}
    trigger={
      <Button size="icon" variant="soft" className="size-10 rounded-[9px]" aria-label={title}>
        <EllipsisIcon className="size-5" />
      </Button>
    }>
    {children}
  </Menu>
);
