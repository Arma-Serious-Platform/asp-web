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
  /** Класи панелі на телефоні, наприклад інша висота. */
  sheetClassName?: string;
}>;

/** Меню дій. */
export const Menu: FC<MenuProps> = ({ trigger, title, header, align = 'end', className, sheetClassName, children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const close = useMemo(() => () => setIsOpen(false), []);

  return (
    <PopoverRoot open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild aria-haspopup="menu">
        {trigger}
      </PopoverTrigger>
      <PopoverContent
        title={title}
        align={align}
        className={cn('w-max max-w-80 min-w-62', className)}
        sheetClassName={sheetClassName}>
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
  /** Сторінка, на якій людина вже є. */
  isCurrent?: boolean;
  /** Нижчий рядок на телефоні: довгий список уміщується без прокрутки. */
  isCompact?: boolean;
  /** Менший рядок на комп'ютері. На телефоні розмір звичайний, під палець. */
  isSmall?: boolean;
  onSelect?: () => void;
}>;

export const MenuItem: FC<MenuItemProps> = ({
  icon,
  danger,
  disabled,
  href,
  isCurrent,
  isCompact,
  isSmall,
  onSelect,
  children,
}) => {
  const close = useContext(MenuCloseContext);

  const className = cn(
    POPUP_ROW_CLASS_NAME,
    'gap-3 hover:bg-white/10 focus-visible:bg-white/10 disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-zinc-300',
    danger && 'text-red-300 hover:bg-red-600/26 focus-visible:bg-red-600/26 [&_svg]:text-red-300',
    isCurrent && 'bg-lime-700/50 font-semibold hover:bg-lime-700/60 focus-visible:bg-lime-700/60 [&_svg]:text-lime-300',
    isCompact && 'in-data-sheet:min-h-11',
    isSmall && 'min-h-8.5 gap-2.5 px-2.5 py-1 text-sm [&_svg]:size-4 in-data-sheet:[&_svg]:size-5',
  );

  const handleSelect = () => {
    close();
    onSelect?.();
  };

  if (href) {
    return (
      <Link
        role="menuitem"
        data-slot="button"
        href={href}
        aria-current={isCurrent ? 'page' : undefined}
        className={className}
        onClick={handleSelect}>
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

/** Квадратна кнопка в рядку списку: на телефоні більша, під палець. */
export const ROW_BUTTON_CLASS_NAME = 'size-11 rounded-[9px] sm:size-10';

/** Меню дій над рядком таблиці. */
export const RowMenu: FC<PropsWithChildren<{ title: string }>> = ({ title, children }) => (
  <Menu
    title={title}
    trigger={
      <Button size="icon" variant="soft" className={ROW_BUTTON_CLASS_NAME} aria-label={title}>
        <EllipsisIcon className="size-5" />
      </Button>
    }>
    {children}
  </Menu>
);
