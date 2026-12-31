'use client';

import { FC, PropsWithChildren, ReactNode, useState } from 'react';
import { SlidersHorizontalIcon } from 'lucide-react';

import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';

type AdminFiltersProps = PropsWithChildren<{
  /** Поле пошуку: на телефоні воно видиме завжди, решта фільтрів за кнопкою. */
  search?: ReactNode;
  /** Скільки фільтрів застосовано, без пошуку. */
  activeCount: number;
  isFilterApplied: boolean;
  onReset: () => void;
  /** Сітка фільтрів на планшеті. */
  className?: string;
}>;

/** Поле в рядку фільтрів: на телефоні два поля поруч, на комп'ютері всі однакові. */
export const FILTER_CLASS_NAME = 'min-w-0 grow basis-[calc(50%-0.25rem)] @min-[980px]:basis-0';

/** Рядок фільтрів над списком. */
export const AdminFilters: FC<AdminFiltersProps> = ({
  search,
  activeCount,
  isFilterApplied,
  onReset,
  className,
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={cn('mb-3 flex flex-wrap gap-2 sm:grid @min-[980px]:flex @min-[980px]:flex-nowrap', className)}>
      {search}
      <Button
        size="md"
        variant="soft"
        aria-expanded={isOpen}
        aria-label={activeCount ? `Фільтри: ${activeCount}` : 'Фільтри'}
        className={cn('sm:hidden', !search && 'grow')}
        onClick={() => setIsOpen(!isOpen)}>
        <SlidersHorizontalIcon className="size-4.5" />
        {search ? activeCount || null : `Фільтри${activeCount ? `: ${activeCount}` : ''}`}
      </Button>
      <div className={cn('w-full flex-wrap gap-2 sm:contents', isOpen ? 'flex' : 'hidden')}>{children}</div>
      {isFilterApplied && (
        <Button size="md" variant="ghost" className="justify-self-start" onClick={onReset}>
          Скинути
        </Button>
      )}
    </div>
  );
};
