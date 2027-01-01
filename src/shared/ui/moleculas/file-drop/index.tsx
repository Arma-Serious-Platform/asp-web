'use client';

import { FC, RefObject, useState } from 'react';

import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

/** Велике поле «Оберіть фото або перетягніть його сюди». */
export const FileDrop: FC<{
  inputRef: RefObject<HTMLInputElement | null>;
  title: string;
  /** Формати й обмеження розміру. */
  hint: string;
  /** Поточне зображення. */
  image?: string;
  disabled?: boolean;
  className?: string;
  onDropFile: (file: File) => void;
}> = ({ inputRef, title, hint, image, disabled, className, onDropFile }) => {
  const [isOver, setIsOver] = useState(false);

  return (
    <button
      type="button"
      disabled={disabled}
      className={cn(
        FOCUS_RING_CLASS_NAME,
        'flex min-h-70 w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl bg-black/35 p-5 text-center transition-colors hover:bg-lime-600/20 disabled:pointer-events-none disabled:opacity-50',
        isOver && 'bg-lime-600/20',
        className,
      )}
      onClick={() => inputRef.current?.click()}
      onDragOver={event => {
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={event => {
        event.preventDefault();
        setIsOver(false);

        const file = event.dataTransfer.files[0];
        if (file) onDropFile(file);
      }}>
      {image && <img src={image} alt="" className="mb-3 size-24 rounded-2xl object-cover" />}
      <strong className="text-xl">{title}</strong>
      <span className="text-[0.9375rem] text-zinc-300">або перетягніть його сюди</span>
      <span className="text-[0.9375rem] text-zinc-300">{hint}</span>
    </button>
  );
};
