'use client';

import { useParams } from 'next/navigation';
import { PropsWithChildren } from 'react';

import { PAGE_GUTTER_CLASS_NAME, PAGE_WIDTH_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { Layout } from '@/widgets/layout';

import { HqPlans } from './ui/hq-plans';

/** Штаб живе в layout: перехід між планами не завантажує сторінку заново і не розриває з'єднання. */
export default function HqPlansLayout({ children }: PropsWithChildren) {
  const { id } = useParams<{ id?: string }>();

  return (
    <Layout className="relative isolate flex-1">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-black/45" />
      <div className={cn(PAGE_GUTTER_CLASS_NAME, 'pt-4.5 pb-10 lg:pb-14')}>
        <div className={PAGE_WIDTH_CLASS_NAME}>
          <HqPlans planId={id} />
          {children}
        </div>
      </div>
    </Layout>
  );
}
