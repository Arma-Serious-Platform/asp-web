import { FC, PropsWithChildren } from 'react';
import { LoaderIcon } from 'lucide-react';

import { Button } from '@/shared/ui/atoms/button';
import { CARD_CLASS_NAME, EMPTY_BLOCK_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

export type DataListProps = {
  /** Скільки записів зараз показано. */
  count: number;
  /** Скільки їх усього. */
  total?: number;
  isLoading?: boolean;
  onLoadMore?: () => void;
  /** Скидає фільтри. Передавайте, лише коли їх застосовано. */
  onReset?: () => void;
};

const Skeleton = () => (
  <div role="status" aria-label="Завантаження" className={cn(CARD_CLASS_NAME, 'divide-y divide-white/7')}>
    {[62, 48, 70, 55, 62, 48, 70, 55].map((width, index) => (
      <div key={index} className="flex min-h-13 items-center px-5">
        <span
          style={{ width: `${width}%` }}
          className="h-4 animate-pulse rounded-md bg-white/10 motion-reduce:animate-none"
        />
      </div>
    ))}
  </div>
);

/** Спільне для всіх списків: завантаження, порожній результат і «Показати більше». */
export const DataList: FC<PropsWithChildren<DataListProps>> = ({
  count,
  total = 0,
  isLoading = false,
  onLoadMore,
  onReset,
  children,
}) => {
  if (!count && isLoading) return <Skeleton />;

  if (!count) {
    return (
      <div className={EMPTY_BLOCK_CLASS_NAME}>
        <p className="text-lg font-bold">Не знайдено результатів</p>
        {onReset && (
          <Button size="md" variant="soft" className="mt-3" onClick={onReset}>
            Скинути
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="@container" aria-busy={isLoading}>
      {children}
      {onLoadMore && total > count && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-zinc-300">
          <span className="tabular-nums">
            Показано: {count} з {total}
          </span>
          <Button size="md" variant="soft" disabled={isLoading} onClick={onLoadMore}>
            {isLoading && <LoaderIcon className="animate-spin" />}
            Показати більше
          </Button>
        </div>
      )}
    </div>
  );
};
