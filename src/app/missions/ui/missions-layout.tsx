import { FC, PropsWithChildren } from 'react';

import { cn } from '@/shared/utils/cn';
import { Layout } from '@/widgets/layout';
import { PAGE_GUTTER_CLASS_NAME, PAGE_WIDTH_CLASS_NAME } from '@/shared/ui/design-system';

/** Спільний фон і ширина списку місій та сторінки місії. */
export const MissionsLayout: FC<PropsWithChildren> = ({ children }) => (
  <Layout className="relative isolate flex-1">
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-black/45" />
    <div className={cn(PAGE_GUTTER_CLASS_NAME, 'pt-3.5 pb-10 sm:pt-5 lg:pb-14')}>
      <div className={PAGE_WIDTH_CLASS_NAME}>{children}</div>
    </div>
  </Layout>
);
