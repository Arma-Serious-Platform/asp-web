'use client';

import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { CheckIcon, CopyIcon } from 'lucide-react';
import { FC, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const COPIED_STATE_MS = 1500;

/** Код або адреса, яку копіює натискання на будь-яку частину рядка. */
const CodeCopy: FC<{
  string: string;
  /** Що саме копіюється, для зчитувача екрана: «адресу сервера». */
  label: string;
  className?: string;
  successMessage?: string;
}> = ({ string, label, className, successMessage = 'Скопійовано' }) => {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;

    const timer = setTimeout(() => setIsCopied(false), COPIED_STATE_MS);

    return () => clearTimeout(timer);
  }, [isCopied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(string);
      setIsCopied(true);
      toast.success(successMessage);
    } catch {
      toast.error('Не вдалося скопіювати');
    }
  };

  const Icon = isCopied ? CheckIcon : CopyIcon;

  return (
    <button
      type="button"
      aria-label={`Скопіювати ${label}: ${string}`}
      onClick={handleCopy}
      className={cn(
        'group/copy inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-lg bg-black/42 py-1 pr-1.5 pl-3 font-mono text-[15px] leading-tight font-semibold text-lime-200 transition-colors hover:bg-black/70 md:min-h-9',
        FOCUS_RING_CLASS_NAME,
        className,
        isCopied && 'bg-lime-700/70 text-white hover:bg-lime-700/70',
      )}>
      <span className="min-w-0 text-left wrap-anywhere">{string}</span>
      <span
        className={cn(
          'grid size-7 shrink-0 place-items-center transition-colors group-hover/copy:text-white',
          isCopied ? 'text-white' : 'text-zinc-300',
        )}>
        <Icon aria-hidden className="size-4" />
      </span>
    </button>
  );
};

export { CodeCopy };
