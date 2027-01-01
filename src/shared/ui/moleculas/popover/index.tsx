'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { XIcon } from 'lucide-react';

import {
  POPUP_CLASS_NAME,
  POPUP_ICON_BUTTON_CLASS_NAME,
  SCROLL_CLASS_NAME,
  SHEET_CLASS_NAME,
} from '@/shared/ui/design-system/popup';
import { useDialogPortalTargetRef } from '@/shared/ui/organisms/dialog/portal-target-context';
import { cn } from '@/shared/utils/cn';
import { useIsSheet } from './use-is-sheet';

type PopoverContextValue = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isSheet: boolean;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
};

const PopoverContext = React.createContext<PopoverContextValue | null>(null);

const usePopover = () => {
  const context = React.useContext(PopoverContext);
  if (!context) throw new Error('Popover parts must be used inside PopoverRoot');

  return context;
};

function PopoverRoot({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  const [openState, setOpenState] = React.useState(defaultOpen);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const isSheet = useIsSheet();
  const open = openProp ?? openState;

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      setOpenState(next);
      onOpenChange?.(next);
    },
    [onOpenChange],
  );

  const context = React.useMemo(
    () => ({ open, onOpenChange: handleOpenChange, isSheet, triggerRef }),
    [open, handleOpenChange, isSheet],
  );

  return (
    <PopoverContext.Provider value={context}>
      <PopoverPrimitive.Root data-slot="popover" open={open} onOpenChange={handleOpenChange} {...props} />
    </PopoverContext.Provider>
  );
}

function PopoverTrigger(props: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} ref={usePopover().triggerRef} />;
}

function PopoverAnchor(props: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

/** Стрілки, Home і End переводять фокус між кнопками й посиланнями. У полях вони лишаються полю. */
const moveFocusByArrows = (event: React.KeyboardEvent<HTMLElement>) => {
  if (event.defaultPrevented || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  if ((event.target as HTMLElement).closest('input, textarea, select, [contenteditable="true"]')) return;

  const items = [...event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)')];
  if (!items.length) return;

  event.preventDefault();
  const index = items.indexOf(document.activeElement as HTMLElement);
  const last = items.length - 1;
  const next = {
    ArrowDown: index === last ? 0 : index + 1,
    ArrowUp: index <= 0 ? last : index - 1,
    Home: 0,
    End: last,
  };
  items[next[event.key as keyof typeof next]].focus();
};

/** Дія з меню відкрила вікно, і фокус уже в ньому. На кнопку меню під вікном його повертати не можна. */
const isFocusInNewWindow = (trigger: HTMLElement | null) => {
  const dialog = document.activeElement?.closest('[data-window]');

  return Boolean(dialog && !dialog.contains(trigger));
};

type PopoverContentProps = React.ComponentProps<typeof PopoverPrimitive.Content> & {
  /** Заголовок панелі на телефоні й назва вікна для програм читання з екрана. */
  title?: string;
  /** Кнопка поруч із заголовком панелі на телефоні. */
  sheetAction?: React.ReactNode;
  /** Класи самої панелі на телефоні, наприклад інша висота. */
  sheetClassName?: string;
  /** When set, popover mounts here instead of `document.body`. Inside dialogs, defaults to the open dialog content (so lists stay scrollable). */
  portalContainer?: HTMLElement | null;
};

/** На комп'ютері вікно біля кнопки, на телефоні панель знизу екрана.
 *  `data-[state=closed]:animate-none`: без цього Radix приймає ще не зіграну анімацію появи за анімацію зникнення,
 *  і вікно, закрите швидким другим кліком, лишається на екрані.
 *  Шар той самий, що й у DialogContent: вікно, відкрите з меню, має бути поверх нього. */
function PopoverContent({
  className,
  children,
  title,
  sheetAction,
  sheetClassName,
  align = 'center',
  sideOffset = 6,
  portalContainer,
  onOpenAutoFocus,
  onCloseAutoFocus,
  onKeyDown,
  ...props
}: PopoverContentProps) {
  const { open, onOpenChange, isSheet, triggerRef } = usePopover();
  const dialogPortalTargetRef = useDialogPortalTargetRef();
  const container = portalContainer ?? dialogPortalTargetRef?.current ?? undefined;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    moveFocusByArrows(event);
  };

  if (isSheet) {
    return (
      <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
        <DialogPrimitive.Portal container={container}>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 animate-[shade-in_180ms_ease-out] bg-black/60 motion-reduce:animate-none data-[state=closed]:animate-none" />
          <DialogPrimitive.Content
            data-slot="popover-content"
            data-sheet=""
            aria-describedby={undefined}
            className={cn(
              SHEET_CLASS_NAME,
              'fixed inset-x-0 bottom-0 z-50 flex max-h-[min(80dvh,620px)] animate-[sheet-in_220ms_cubic-bezier(0.16,1,0.3,1)] flex-col motion-reduce:animate-none data-[state=closed]:animate-none [@media(max-height:479px)]:max-h-[calc(100dvh-1rem)]',
              sheetClassName,
            )}
            onOpenAutoFocus={onOpenAutoFocus}
            // Дія з меню відкрила вікно, наприклад підтвердження: панель під ним уже не потрібна.
            onFocusOutside={event => {
              const dialog = (event.target as HTMLElement).closest('[data-window]');
              if (!dialog || dialog.contains(triggerRef.current)) return;
              onOpenChange(false);
            }}
            onCloseAutoFocus={event => {
              event.preventDefault();
              if (!isFocusInNewWindow(triggerRef.current)) triggerRef.current?.focus({ preventScroll: true });
            }}
            onKeyDown={handleKeyDown}>
            <div className="flex shrink-0 items-center justify-between gap-2 pt-2 pr-1.5 pb-0.5 pl-4.5">
              <DialogPrimitive.Title className="min-w-0 truncate text-xl leading-tight font-bold">
                {title ?? <span className="sr-only">Меню</span>}
              </DialogPrimitive.Title>
              {sheetAction && <span className="ml-auto shrink-0">{sheetAction}</span>}
              <DialogPrimitive.Close className={POPUP_ICON_BUTTON_CLASS_NAME} aria-label="Закрити">
                <XIcon className="size-5" />
              </DialogPrimitive.Close>
            </div>
            <div
              className={cn(
                'p-1.5 pb-3',
                className,
                SCROLL_CLASS_NAME,
                'min-h-0 w-full max-w-none min-w-0 rounded-none border-0 bg-transparent',
              )}>
              {children}
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    );
  }

  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        aria-label={title}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={12}
        className={cn(
          POPUP_CLASS_NAME,
          SCROLL_CLASS_NAME,
          'z-50 max-h-(--radix-popover-content-available-height) w-72 max-w-[calc(100vw-1.5rem)] animate-[popup-in_140ms_ease-out] p-1.5 motion-reduce:animate-none data-[state=closed]:animate-none',
          className,
        )}
        onOpenAutoFocus={onOpenAutoFocus}
        onCloseAutoFocus={event => {
          onCloseAutoFocus?.(event);
          if (isFocusInNewWindow(triggerRef.current)) event.preventDefault();
        }}
        onKeyDown={handleKeyDown}
        {...props}>
        {children}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}

const Popover: React.FC<{
  className?: string;
  disabled?: boolean;
  children: React.ReactNode;
  asChild?: boolean;
  trigger: React.ReactNode;
  title?: string;
  align?: PopoverContentProps['align'];
  open?: boolean;
  onChange?: (open: boolean) => void;
}> = ({ children, trigger, title, align, className, open, asChild = true, onChange, disabled }) => (
  <PopoverRoot open={open} onOpenChange={onChange}>
    <PopoverTrigger asChild={asChild} disabled={disabled}>
      {trigger}
    </PopoverTrigger>
    <PopoverContent title={title} align={align} className={className}>
      {children}
    </PopoverContent>
  </PopoverRoot>
);

export { PopoverRoot, PopoverTrigger, PopoverContent, PopoverAnchor, Popover, useIsSheet };
