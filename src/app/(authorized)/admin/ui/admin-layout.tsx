'use client';

import { FC, PropsWithChildren, ReactNode } from 'react';
import { PlusIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { Button } from '@/shared/ui/atoms/button';
import { PAGE_GUTTER_CLASS_NAME, PAGE_WIDTH_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { Layout } from '@/widgets/layout';
import { AdminMenu, AdminMenuButton } from './admin-menu';
import { getAvailableSectionGroups } from './admin-sections';

type AdminLayoutProps = PropsWithChildren<{
  title: string;
  description?: string;
  /** Скільки записів у розділі. */
  total?: number;
  /** Головна дія розділу, зазвичай AddButton. */
  action?: ReactNode;
}>;

/** Каркас сторінок адмінки: меню розділів, заголовок, вміст. */
export const AdminLayout: FC<AdminLayoutProps> = observer(({ title, description, total = 0, action, children }) => {
  const groups = getAvailableSectionGroups();
  const hasMenu = groups.flat().length > 1;

  return (
    <Layout className="relative isolate flex-1">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-black/45" />
      <div className={cn(PAGE_GUTTER_CLASS_NAME, 'pt-6 pb-12 lg:pb-16')}>
        <div
          className={cn(
            PAGE_WIDTH_CLASS_NAME,
            'grid grid-cols-1 items-start gap-6',
            hasMenu && 'lg:grid-cols-[13.25rem_minmax(0,1fr)]',
          )}>
          {hasMenu && <AdminMenu groups={groups} />}

          <section aria-label={title} className="@container min-w-0">
            <div className="mb-3 flex min-h-11 items-center justify-between gap-2.5">
              <h1 className="flex min-w-0 items-baseline gap-2.5 text-[2rem] leading-[1.1] font-extrabold tracking-tight max-lg:items-center">
                {hasMenu && <AdminMenuButton groups={groups} title={title} />}
                <span className={cn(hasMenu && 'max-lg:hidden')}>{title}</span>
                {total > 0 && (
                  <span className="text-xl font-semibold tracking-normal text-zinc-400 tabular-nums">{total}</span>
                )}
              </h1>
              {action}
            </div>
            {description && <p className="-mt-2 mb-3 text-zinc-300">{description}</p>}
            {children}
          </section>
        </div>
      </div>
    </Layout>
  );
});

/** «Додати …». На телефоні лишається коротке слово, а на найвужчому лише плюс. */
export const AddButton: FC<{ children: string; onClick: () => void }> = ({ children, onClick }) => (
  <Button
    size="md"
    aria-label={children}
    className="max-[420px]:w-11 max-[420px]:px-0 max-[420px]:has-[>svg]:px-0"
    onClick={onClick}>
    <PlusIcon className="size-4.5" />
    <span className="max-sm:hidden">{children}</span>
    <span className="max-[420px]:hidden sm:hidden">{children.split(' ')[0]}</span>
  </Button>
);
