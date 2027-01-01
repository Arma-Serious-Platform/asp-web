'use client';

import { ChangeEvent, FC, useEffect, useRef, useState } from 'react';
import { FixedCropperRef, ImageRestriction } from 'react-advanced-cropper';

import { Button } from '@/shared/ui/atoms/button';
import { CropperWithZoom } from '@/shared/ui/organisms/cropper-with-zoom';
import { base64ToFile, ensureValidUploadFile, resolveUploadFileFromInput } from '@/shared/utils/file';

/** Адреса обраного файлу для показу. Стара звільняється, щойно файл змінюється. */
const useObjectUrl = (file: File | null) => {
  const [url, setUrl] = useState('');

  useEffect(() => {
    if (!file) {
      setUrl('');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return url;
};

type SquareImageFieldProps = {
  value: File | null;
  onChange: (file: File) => void;
  /** Збережене зображення. */
  existingUrl?: string;
  /** Назва файлу, який піде на сервер. */
  fileName: string;
  /** Опис зображення: «Іконка нагороди». */
  alt: string;
  emptyText: string;
  selectLabel: string;
  changeLabel: string;
  disabled?: boolean;
  /** Поки обирається кадр, решту форми варто сховати. */
  onCroppingChange: (isCropping: boolean) => void;
};

/** Квадратне зображення: іконка чи емблема з вибором кадру. */
export const SquareImageField: FC<SquareImageFieldProps> = ({
  value,
  onChange,
  existingUrl,
  fileName,
  alt,
  emptyText,
  selectLabel,
  changeLabel,
  disabled,
  onCroppingChange,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const cropperRef = useRef<FixedCropperRef>(null);
  const [fileToCrop, setFileToCrop] = useState<File | null>(null);
  const cropUrl = useObjectUrl(fileToCrop);
  const src = useObjectUrl(value) || existingUrl;

  const crop = (file: File | null) => {
    setFileToCrop(file);
    onCroppingChange(Boolean(file));
  };

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = resolveUploadFileFromInput(event.target.files?.[0], event.currentTarget);
    event.target.value = '';
    if (file) crop(file);
  };

  const handleApply = async () => {
    const base64 = cropperRef.current?.getCanvas()?.toDataURL();
    if (!base64) return;

    const file = await base64ToFile(base64, fileName);
    if (!ensureValidUploadFile(file)) return;

    onChange(file);
    crop(null);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <input
        ref={inputRef}
        hidden
        type="file"
        accept="image/png, image/jpeg, image/jpg, image/webp, image/gif"
        disabled={disabled}
        onChange={handleFile}
      />

      {fileToCrop ? (
        <>
          <CropperWithZoom
            ref={cropperRef}
            className="h-64"
            src={cropUrl}
            imageRestriction={ImageRestriction.stencil}
            stencilProps={{ handlers: false, lines: true, movable: false, resizable: false }}
            stencilSize={{ height: 256, width: 256 }}
          />
          <div className="flex w-full gap-2">
            <Button
              type="button"
              variant="soft"
              size="md"
              className="min-w-0 flex-1 sm:h-11"
              onClick={() => crop(null)}>
              Скасувати кадр
            </Button>
            <Button type="button" size="md" className="min-w-0 flex-1 sm:h-11" onClick={() => void handleApply()}>
              Застосувати
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="grid size-28 place-items-center overflow-hidden rounded-2xl bg-black/40 text-center text-[0.9375rem] leading-tight text-zinc-300">
            {src ? (
              <img src={src} alt={alt} className="size-full object-cover" />
            ) : (
              <span className="p-2">{emptyText}</span>
            )}
          </div>
          <Button type="button" variant="soft" size="md" disabled={disabled} onClick={() => inputRef.current?.click()}>
            {src ? changeLabel : selectLabel}
          </Button>
        </>
      )}
    </div>
  );
};
