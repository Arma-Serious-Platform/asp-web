'use client';

import { FC, ReactNode } from 'react';
import { PencilIcon, Trash2Icon } from 'lucide-react';

import { Button } from '@/shared/ui/atoms/button';
import { ROW_BUTTON_CLASS_NAME } from '@/shared/ui/moleculas/menu';
import { cn } from '@/shared/utils/cn';

type RowButtonProps = {
  /** Що робить кнопка: «Редагувати». */
  label: string;
  /** Над чим: назва запису. */
  name: string;
  icon: ReactNode;
  className?: string;
  onClick: () => void;
};

/** Кнопка дії над записом. */
export const RowButton: FC<RowButtonProps> = ({ label, name, icon, className, onClick }) => (
  <Button
    size="icon"
    variant="soft"
    title={label}
    aria-label={`${label}: ${name}`}
    className={cn(ROW_BUTTON_CLASS_NAME, className)}
    onClick={onClick}>
    {icon}
  </Button>
);

type RowActionProps = Pick<RowButtonProps, 'name' | 'onClick'> & { label?: string };

export const EditButton: FC<RowActionProps> = ({ label = 'Редагувати', ...props }) => (
  <RowButton label={label} icon={<PencilIcon className="size-4.5" />} {...props} />
);

/** Відкриває вікно підтвердження, сама нічого не видаляє. */
export const DeleteButton: FC<RowActionProps> = ({ label = 'Видалити', ...props }) => (
  <RowButton
    label={label}
    icon={<Trash2Icon className="size-4.5" />}
    className="hover:bg-red-600/30 hover:text-red-200"
    {...props}
  />
);
