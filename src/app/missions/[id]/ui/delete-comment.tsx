'use client';

import { FC } from 'react';
import dayjs from 'dayjs';
import { observer } from 'mobx-react-lite';

import { getMessageText } from '@/entities/comment/lexical-message';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { DeleteMissionCommentState } from '../state/delete-comment.state';

type DeleteMissionCommentModalProps = {
  model: DeleteMissionCommentState;
  onConfirm: (commentId: string) => Promise<void>;
};

export const DeleteMissionCommentModal: FC<DeleteMissionCommentModalProps> = observer(({ model, onConfirm }) => {
  const comment = model.visibility.payload?.comment;

  if (!comment) return null;

  const text = comment.message ? getMessageText(comment.message).trim() : '';
  const byline = [comment.user?.nickname, comment.createdAt && dayjs(comment.createdAt).format('DD.MM.YYYY HH:mm')]
    .filter(Boolean)
    .join(', ');

  const handleDelete = async () => {
    try {
      model.loader.start();
      await onConfirm(comment.id);
      model.visibility.close();
    } finally {
      model.loader.stop();
    }
  };

  return (
    <ConfirmDialog
      open={model.visibility.isOpen}
      onOpenChange={model.visibility.switch}
      title="Видалити коментар?"
      confirmLabel="Видалити"
      danger
      isLoading={model.loader.isLoading}
      onConfirm={handleDelete}>
      {(byline || text) && (
        <div className="mb-3.5 rounded-[14px] bg-black/35 px-4 py-3 wrap-anywhere">
          <span className="block text-[0.9375rem] text-zinc-400">{byline}</span>
          {text && <p className="line-clamp-4 text-[1.0625rem] leading-snug whitespace-pre-line">{text}</p>}
        </div>
      )}
      <DialogLead>Цю дію не можна скасувати.</DialogLead>
    </ConfirmDialog>
  );
});
