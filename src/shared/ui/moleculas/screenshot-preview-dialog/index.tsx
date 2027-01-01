'use client';

import { FC } from 'react';

import { LIGHTBOX_MEDIA_CLASS_NAME, Lightbox } from '@/shared/ui/organisms/lightbox';

type ScreenshotPreviewDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageUrl: string | null;
  alt?: string;
  canNavigate?: boolean;
  onPrevious?: () => void;
  onNext?: () => void;
};

export const ScreenshotPreviewDialog: FC<ScreenshotPreviewDialogProps> = ({
  open,
  onOpenChange,
  imageUrl,
  alt = 'Попередній перегляд скріншоту',
  canNavigate = false,
  onPrevious,
  onNext,
}) => (
  <Lightbox
    open={open}
    onOpenChange={onOpenChange}
    title={alt}
    onPrevious={canNavigate ? onPrevious : undefined}
    onNext={canNavigate ? onNext : undefined}>
    {imageUrl && <img src={imageUrl} alt={alt} className={LIGHTBOX_MEDIA_CLASS_NAME} />}
  </Lightbox>
);
