'use client';

import { FC } from 'react';

import { isImageAttachment, isVideoAttachment, MessageAttachmentItem } from '@/entities/attachment/ui/attachment';
import { LIGHTBOX_MEDIA_CLASS_NAME, Lightbox } from '@/shared/ui/organisms/lightbox';

type MediaPreviewDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  attachments: MessageAttachmentItem[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
};

export const MediaPreviewDialog: FC<MediaPreviewDialogProps> = ({
  open,
  onOpenChange,
  attachments,
  activeIndex,
  onActiveIndexChange,
}) => {
  const previewableAttachments = attachments.filter(
    attachment => isImageAttachment(attachment) || isVideoAttachment(attachment),
  );
  const total = previewableAttachments.length;
  const activeAttachment = previewableAttachments[activeIndex];
  const activeUrl = activeAttachment?.file?.url;
  const canNavigate = total > 1;

  return (
    <Lightbox
      open={open}
      onOpenChange={onOpenChange}
      title={activeAttachment?.originalName ?? 'Перегляд вкладення'}
      position={canNavigate ? `${activeIndex + 1} з ${total}` : undefined}
      onPrevious={canNavigate ? () => onActiveIndexChange((activeIndex - 1 + total) % total) : undefined}
      onNext={canNavigate ? () => onActiveIndexChange((activeIndex + 1) % total) : undefined}>
      {activeUrl &&
        (isVideoAttachment(activeAttachment) ? (
          <video key={activeUrl} src={activeUrl} controls className={LIGHTBOX_MEDIA_CLASS_NAME} />
        ) : (
          <img src={activeUrl} alt={activeAttachment.originalName} className={LIGHTBOX_MEDIA_CLASS_NAME} />
        ))}
    </Lightbox>
  );
};
