'use client';

import { FC } from 'react';

import { Button } from '@/shared/ui/atoms/button';

/** Чинні правила не завантажились, на сторінці збережена копія. Невдала відповідь не кешується, тож досить перезавантажити. */
export const OutdatedRulesNotice: FC = () => (
  <div
    role="alert"
    className="mt-4.5 flex flex-wrap items-center justify-between gap-x-4.5 gap-y-2.5 rounded-xl bg-amber-500/16 py-3 pr-3 pl-4.5 shadow-[inset_3px_0_0_var(--color-amber-500)]">
    <div className="flex-[1_1_20rem]">
      <p className="text-lg leading-tight font-bold">Чинні правила не завантажились</p>
      <p>Нижче стара збережена копія. Текст і номери можуть відрізнятися від чинних.</p>
    </div>
    <Button variant="soft" size="md" onClick={() => window.location.reload()}>
      Спробувати ще раз
    </Button>
  </div>
);
