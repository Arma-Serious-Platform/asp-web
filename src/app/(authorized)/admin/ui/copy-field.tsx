'use client';

import { FC, useEffect, useState } from 'react';

import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';

/** Значення, яке треба скопіювати: ключ, секрет, адреса. */
export const CopyField: FC<{ label: string; value: string; highlight?: boolean }> = ({ label, value, highlight }) => {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;

    const timeout = setTimeout(() => setIsCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [isCopied]);

  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setIsCopied(true);
  };

  return (
    <div>
      <span className="mb-1 block text-[0.9375rem] leading-tight font-semibold">{label}</span>
      <div className="flex flex-wrap gap-2">
        <code
          className={cn(
            'min-w-0 grow basis-60 self-stretch rounded-lg bg-white/8 px-3.5 py-2.5 font-mono text-[0.9375rem] leading-normal break-all',
            highlight && 'ring-[1.5px] ring-lime-500 ring-inset',
          )}>
          {value}
        </code>
        <Button
          type="button"
          size="md"
          variant={highlight ? 'default' : 'soft'}
          className="shrink-0 max-sm:grow sm:h-11"
          onClick={() => void copy()}>
          {isCopied ? 'Скопійовано' : 'Копіювати'}
        </Button>
      </div>
    </div>
  );
};
