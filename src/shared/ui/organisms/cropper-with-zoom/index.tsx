'use client';

import {
  ComponentPropsWithoutRef,
  ForwardedRef,
  Ref,
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { MinusIcon, PlusIcon } from 'lucide-react';
import { FixedCropper, FixedCropperRef } from 'react-advanced-cropper';

import { POPUP_ICON_BUTTON_CLASS_NAME } from '@/shared/ui/design-system/popup';
import { cn } from '@/shared/utils/cn';

type CropperWithZoomProps = ComponentPropsWithoutRef<typeof FixedCropper> & {
  controlsClassName?: string;
  minZoom?: number;
  maxZoom?: number;
  zoomStep?: number;
};

type ZoomableCropperRef = FixedCropperRef & {
  zoomImage?: (factor: number) => void;
};

const setForwardedRef = (ref: ForwardedRef<FixedCropperRef>, value: FixedCropperRef | null) => {
  if (typeof ref === 'function') {
    ref(value);
    return;
  }

  if (ref) {
    ref.current = value;
  }
};

export const CropperWithZoom = forwardRef<FixedCropperRef, CropperWithZoomProps>(
  ({ className, controlsClassName, src, minZoom = 0.5, maxZoom = 3, zoomStep = 0.1, ...props }, forwardedRef) => {
    const cropperRef = useRef<FixedCropperRef | null>(null);
    const [zoom, setZoom] = useState(1);

    useEffect(() => {
      setZoom(1);
    }, [src]);

    const setCropperRef = useCallback(
      (value: FixedCropperRef | null) => {
        cropperRef.current = value;
        setForwardedRef(forwardedRef, value);
      },
      [forwardedRef],
    );

    const updateZoom = useCallback(
      (nextZoom: number) => {
        const resolvedZoom = Math.min(maxZoom, Math.max(minZoom, nextZoom));
        const factor = resolvedZoom / zoom;
        const cropper = cropperRef.current as ZoomableCropperRef | null;

        cropper?.zoomImage?.(factor);
        setZoom(resolvedZoom);
      },
      [maxZoom, minZoom, zoom],
    );

    return (
      <div className="flex flex-col gap-2">
        <FixedCropper
          ref={setCropperRef as Ref<FixedCropperRef>}
          className={cn('overflow-hidden rounded-[14px] bg-black/35', className)}
          src={src}
          {...props}
        />

        <div className={cn('mx-auto flex w-full max-w-80 items-center gap-2', controlsClassName)}>
          <button
            type="button"
            className={POPUP_ICON_BUTTON_CLASS_NAME}
            disabled={zoom <= minZoom}
            onClick={() => updateZoom(zoom - zoomStep)}
            aria-label="Зменшити масштаб">
            <MinusIcon className="size-5" />
          </button>

          <input
            type="range"
            min={minZoom}
            max={maxZoom}
            step={zoomStep}
            value={zoom}
            onChange={event => updateZoom(Number(event.target.value))}
            className="h-11 min-w-0 flex-1 cursor-pointer accent-lime-500"
            aria-label="Масштаб зображення"
            aria-valuetext={`${Math.round(zoom * 100)}%`}
          />

          <button
            type="button"
            className={POPUP_ICON_BUTTON_CLASS_NAME}
            disabled={zoom >= maxZoom}
            onClick={() => updateZoom(zoom + zoomStep)}
            aria-label="Збільшити масштаб">
            <PlusIcon className="size-5" />
          </button>
        </div>
        <p className="text-center text-[0.9375rem] text-zinc-400">Перетягніть зображення, щоб обрати кадр</p>
      </div>
    );
  },
);

CropperWithZoom.displayName = 'CropperWithZoom';
