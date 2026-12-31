'use client';

import { FC, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { FixedCropperRef, ImageRestriction } from 'react-advanced-cropper';
import toast from 'react-hot-toast';

import { Button } from '@/shared/ui/atoms/button';
import { CropperWithZoom } from '@/shared/ui/organisms/cropper-with-zoom';
import { base64ToFile, ensureValidUploadFile, resolveUploadFileFromInput } from '@/shared/utils/file';
import { cn } from '@/shared/utils/cn';

const STENCIL = { width: 512, height: 256 } as const;

type MissionImageFieldProps = {
  /** Object URL of the newly cropped image (preferred over existingUrl). */
  previewUrl?: string | null;
  /** Existing mission image URL (update flow). */
  existingUrl?: string | null;
  onCropped: (file: File, previewUrl: string) => void;
  className?: string;
};

export const MissionImageField: FC<MissionImageFieldProps> = ({ previewUrl, existingUrl, onCropped, className }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const cropperRef = useRef<FixedCropperRef>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [ownedCropSrc, setOwnedCropSrc] = useState(false);
  const [isRecropLoading, setIsRecropLoading] = useState(false);

  const displayUrl = previewUrl || existingUrl || null;

  useEffect(() => {
    return () => {
      if (ownedCropSrc && cropSrc) {
        URL.revokeObjectURL(cropSrc);
      }
    };
  }, [cropSrc, ownedCropSrc]);

  const clearCropSession = () => {
    if (ownedCropSrc && cropSrc) {
      URL.revokeObjectURL(cropSrc);
    }
    setCropSrc(null);
    setOwnedCropSrc(false);
    setIsCropping(false);
  };

  const startCropFromSrc = (src: string, revokeOnClear: boolean) => {
    if (ownedCropSrc && cropSrc) {
      URL.revokeObjectURL(cropSrc);
    }
    setCropSrc(src);
    setOwnedCropSrc(revokeOnClear);
    setIsCropping(true);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = resolveUploadFileFromInput(event.target.files?.[0], event.currentTarget);
    if (!file) return;
    startCropFromSrc(URL.createObjectURL(file), true);
  };

  const handleRecropExisting = async () => {
    if (!existingUrl) return;

    setIsRecropLoading(true);
    try {
      startCropFromSrc(existingUrl, false);
    } catch {
      toast.error('Не вдалося завантажити зображення для обрізання');
    } finally {
      setIsRecropLoading(false);
    }
  };

  const handleApplyCrop = async () => {
    try {
      const canvas = cropperRef.current?.getCanvas();
      const base64 = canvas?.toDataURL();
      if (!base64) {
        toast.error('Не вдалося обрізати зображення');
        return;
      }

      const imageFile = await base64ToFile(base64, 'mission-image');
      if (!ensureValidUploadFile(imageFile)) return;

      const nextPreview = URL.createObjectURL(imageFile);
      onCropped(imageFile, nextPreview);
      clearCropSession();
    } catch {
      toast.error('Не вдалося обрізати зображення. Перевірте доступ до файлу (CORS).');
    }
  };

  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      <input
        ref={inputRef}
        type="file"
        accept="image/png, image/jpeg, image/jpg, image/webp, image/gif"
        onChange={handleFileChange}
        className="hidden"
      />

      {isCropping && cropSrc ? (
        <>
          <CropperWithZoom
            ref={cropperRef}
            className="aspect-[2/1] h-auto max-w-full"
            controlsClassName="max-w-none"
            src={cropSrc}
            imageRestriction={ImageRestriction.stencil}
            stencilProps={{
              handlers: false,
              lines: true,
              movable: false,
              resizable: false,
            }}
            stencilSize={STENCIL}
          />
          <div className="flex gap-2">
            <Button
              type="button"
              variant="soft"
              size="md"
              className="min-w-0 flex-1 sm:h-11"
              onClick={clearCropSession}>
              Скасувати кадр
            </Button>
            <Button type="button" size="md" className="min-w-0 flex-1 sm:h-11" onClick={handleApplyCrop}>
              Застосувати
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="relative grid aspect-[2/1] w-full place-items-center overflow-hidden rounded-[14px] bg-black/40">
            {!displayUrl && <span className="p-3 text-base text-zinc-300">Рекомендовано 512×256</span>}
            {displayUrl &&
              (previewUrl ? (
                // Object URL from crop
                // eslint-disable-next-line @next/next/no-img-element
                <img src={displayUrl} alt="Зображення місії" className="size-full object-contain" />
              ) : (
                <Image
                  src={displayUrl}
                  alt="Зображення місії"
                  fill
                  className="object-contain"
                  unoptimized={!displayUrl.startsWith('https')}
                />
              ))}
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="soft"
              size="md"
              className="min-w-0 flex-1 sm:h-11"
              onClick={() => inputRef.current?.click()}>
              {displayUrl ? 'Обрати інше' : 'Обрати зображення'}
            </Button>
            {existingUrl && !previewUrl && (
              <Button
                type="button"
                variant="soft"
                size="md"
                className="min-w-0 flex-1 sm:h-11"
                disabled={isRecropLoading}
                onClick={handleRecropExisting}>
                Обрізати
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
};
