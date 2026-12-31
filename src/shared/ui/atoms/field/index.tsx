import { FC, PropsWithChildren, ReactNode } from 'react';

import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

/** Тло й обведення будь-якого поля: рядка, списку, дати, багаторядкового тексту. */
export const FIELD_BOX_CLASS_NAME = `w-full rounded-lg bg-white/8 text-base text-white transition-colors placeholder:text-zinc-400 hover:bg-white/14 aria-invalid:ring-[1.5px] aria-invalid:ring-red-400 aria-invalid:ring-inset disabled:cursor-not-allowed disabled:bg-white/4 disabled:text-zinc-400 ${FOCUS_RING_CLASS_NAME}`;

/** Поле в один рядок. */
export const FIELD_ROW_CLASS_NAME = `${FIELD_BOX_CLASS_NAME} h-11 px-3.5 sm:h-10 sm:in-data-window:h-11`;

type FieldProps = PropsWithChildren<{
  label?: ReactNode;
  error?: ReactNode;
  /** Пояснення під полем. */
  hint?: ReactNode;
  /** id самого поля: з ним пов'язуються підпис і помилка. */
  id?: string;
  className?: string;
}>;

/** Підпис над полем, помилка під ним. */
export const Field: FC<FieldProps> = ({ label, error, hint, id, className, children }) => (
  <div className={cn('w-full min-w-0', className)}>
    {label && (
      <label id={id && `${id}-label`} htmlFor={id} className="mb-1 block text-[0.9375rem] leading-tight font-semibold">
        {label}
      </label>
    )}
    {children}
    {error && (
      <p
        id={id && `${id}-error`}
        role="alert"
        className="mt-1 text-[0.9375rem] leading-snug font-semibold text-red-300">
        {error}
      </p>
    )}
    {hint && <p className="mt-1 text-[0.9375rem] leading-snug text-zinc-400">{hint}</p>}
  </div>
);

/** Примітка в підписі необов'язкового поля. */
export const Optional: FC = () => <span className="font-normal text-zinc-400"> (необов’язково)</span>;
