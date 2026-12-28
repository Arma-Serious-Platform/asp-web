import { FC, PropsWithChildren } from 'react';

import { CARD_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { Layout } from '@/widgets/layout';

/** На телефоні картка вгорі, щоб її не закривала клавіатура, на більших екранах по центру. */
export const AUTH_MAIN_CLASS_NAME = 'flex flex-1 flex-col items-center px-3 pt-5 pb-8 sm:justify-center sm:px-4';

export const AuthPage: FC<PropsWithChildren> = ({ children }) => (
  <Layout className={cn('relative isolate', AUTH_MAIN_CLASS_NAME)}>
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-black/45" />
    {children}
  </Layout>
);

const CONTENT_CLASS_NAME = 'flex min-w-0 flex-col justify-center px-4 pt-5 pb-5.5';

export const AuthCard: FC<PropsWithChildren<{ className?: string }>> = ({ className, children }) => (
  <section className={cn(CARD_CLASS_NAME, CONTENT_CLASS_NAME, 'w-full max-w-130 sm:px-8 sm:pt-7 sm:pb-7.5', className)}>
    {children}
  </section>
);

/** Картка з двох частин. На вузькому екрані це дві окремі картки одна під одною. */
export const AuthSplitCard: FC<PropsWithChildren> = ({ children }) => (
  <div className="grid w-full max-w-130 grid-cols-[minmax(0,1fr)] gap-3 lg:max-w-250 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-0 lg:overflow-hidden lg:rounded-2xl lg:bg-white/5.5">
    {children}
  </div>
);

export const AuthSplitContent: FC<PropsWithChildren> = ({ children }) => (
  <section
    className={cn(
      CONTENT_CLASS_NAME,
      'max-lg:rounded-2xl max-lg:bg-white/5.5 sm:px-8 sm:pt-7 sm:pb-7.5 lg:min-h-117 lg:px-10 lg:pt-8.5 lg:pb-9',
    )}>
    {children}
  </section>
);

export const AuthTitle: FC<PropsWithChildren> = ({ children }) => (
  <h1 className="text-[1.6875rem] leading-[1.1] font-extrabold tracking-tight text-balance sm:text-3xl sm:leading-[1.1]">
    {children}
  </h1>
);

export const AuthText: FC<PropsWithChildren<{ className?: string }>> = ({ className, children }) => (
  <p className={cn('mt-1.5 text-base leading-[1.45] text-zinc-300', className)}>{children}</p>
);
