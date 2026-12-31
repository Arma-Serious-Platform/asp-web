'use client';

import { DownloadIcon, FileIcon } from 'lucide-react';
import { FC, useMemo, useState } from 'react';

import {
  downloadAttachment,
  getAttachmentUrl,
  isPreviewableAttachment,
  isVideoAttachment,
} from '@/entities/attachment/ui/attachment';
import { NewsAttachment } from '@/shared/sdk/news/news.schemas';
import { Button } from '@/shared/ui/atoms/button';
import { FOCUS_RING_CLASS_NAME, HEADING_CLASS_NAME, ICON_BUTTON_CLASS_NAME } from '@/shared/ui/design-system';
import { MediaPreviewDialog } from '@/shared/ui/moleculas/media-preview-dialog';
import { cn } from '@/shared/utils/cn';

const THUMBNAIL_CLASS_NAME =
  'relative grid h-13.5 w-18 shrink-0 place-items-center overflow-hidden rounded-lg bg-black/40';

const AttachmentRow: FC<{ attachment: NewsAttachment; onPreview?: () => void }> = ({ attachment, onPreview }) => {
  const name = attachment.originalName;
  const url = getAttachmentUrl(attachment);

  return (
    <li className="flex items-center gap-3 rounded-xl bg-white/5.5 p-2">
      {onPreview ? (
        <button
          type="button"
          aria-label={`Переглянути ${name}`}
          onClick={onPreview}
          className={cn(
            THUMBNAIL_CLASS_NAME,
            FOCUS_RING_CLASS_NAME,
            'cursor-pointer transition-shadow hover:ring-2 hover:ring-lime-500',
          )}>
          {isVideoAttachment(attachment) ? (
            <video src={url} muted preload="metadata" className="absolute inset-0 size-full object-cover" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          )}
        </button>
      ) : (
        <span className={THUMBNAIL_CLASS_NAME}>
          <FileIcon aria-hidden className="size-6 text-zinc-300" />
        </span>
      )}
      <span title={name} className="line-clamp-2 flex-1 leading-tight font-semibold wrap-anywhere">
        {name}
      </span>
      <Button
        type="button"
        variant="soft"
        aria-label={`Завантажити ${name}`}
        title="Завантажити"
        className={ICON_BUTTON_CLASS_NAME}
        onClick={() => downloadAttachment(attachment)}>
        <DownloadIcon />
      </Button>
    </li>
  );
};

/** Вкладення новини. Кнопки видно завжди: на телефоні наведення немає. */
export const NewsAttachments: FC<{ attachments: NewsAttachment[] }> = ({ attachments }) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);

  const previewable = useMemo(
    () => attachments.filter(attachment => isPreviewableAttachment(attachment) && getAttachmentUrl(attachment)),
    [attachments],
  );

  if (attachments.length === 0) return null;

  const openPreview = (index: number) => {
    setPreviewIndex(index);
    setIsPreviewOpen(true);
  };

  return (
    <section aria-labelledby="attachments-heading" className="mt-6.5 border-t border-white/10 pt-5">
      <h2 id="attachments-heading" className={HEADING_CLASS_NAME}>
        Вкладення
      </h2>
      <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-2.5">
        {attachments.map(attachment => {
          const index = previewable.indexOf(attachment);

          return (
            <AttachmentRow
              key={attachment.id}
              attachment={attachment}
              onPreview={index < 0 ? undefined : () => openPreview(index)}
            />
          );
        })}
      </ul>

      <MediaPreviewDialog
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        attachments={previewable}
        activeIndex={previewIndex}
        onActiveIndexChange={setPreviewIndex}
      />
    </section>
  );
};
