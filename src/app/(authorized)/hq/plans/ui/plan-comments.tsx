'use client';

import dayjs from 'dayjs';
import { observer } from 'mobx-react-lite';
import { FC, useState } from 'react';

import { DeleteMissionCommentState } from '@/app/missions/[id]/state/delete-comment.state';
import { DeleteMissionCommentModal } from '@/app/missions/[id]/ui/delete-comment';
import { CommentList } from '@/entities/comment';
import type { CommentViewModel } from '@/entities/comment/types';
import { session } from '@/entities/session/session.state';
import { MessageComposer } from '@/features/chat/message-composer/message-composer';
import { CARD_CLASS_NAME, EMPTY_BLOCK_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import { PlanCommentsState } from '../state/plan-comments.state';

const MAX_CHARACTERS = 500;

/** Редактор спільний для всього сайту, тут він лише більший: текст 16px і кнопки під палець. */
const EDITOR_CLASS_NAME =
  '[&_[contenteditable]]:text-base [&_[contenteditable]+div]:text-base [&_button.size-8]:size-10 [&_div:has(>button.size-8)]:flex-wrap [&_button.h-8]:h-11 [&_button.h-8]:px-4 [&_button.h-8]:text-base';

const LIST_CLASS_NAME = cn(
  'gap-2.5 [&>li]:rounded-2xl [&>li]:bg-white/5.5 [&>li]:px-3.5 [&>li]:py-1 sm:[&>li]:px-4.5',
  '[&_article]:gap-3 [&_article]:px-0 [&_article]:hover:bg-transparent',
  // Редагування й видалення видно завжди: на телефоні наведення немає.
  '[&_button[title$=коментар]]:size-10 [&_button[title$=коментар]]:opacity-100',
  '[&_.group>.absolute]:pointer-coarse:opacity-100',
);

/** Загони сторони домовляються про план. Свій коментар можна змінити або видалити. */
export const PlanComments: FC<{ model: PlanCommentsState; planId: string }> = observer(({ model, planId }) => {
  const [deleteModel] = useState(() => new DeleteMissionCommentState());
  const isMuted = session.isCommunicationMuted;
  const bannedUntil = session.user?.data?.bannedUntil;
  const isOwn = (comment: CommentViewModel) => Boolean(comment.userId && comment.userId === session.user?.id);

  return (
    <div className="mt-2.5 grid grid-cols-[minmax(0,1fr)] gap-2.5">
      <DeleteMissionCommentModal model={deleteModel} onConfirm={model.delete} />

      {model.items.length > 0 ? (
        <CommentList
          className={cn(LIST_CLASS_NAME, EDITOR_CLASS_NAME)}
          comments={model.items as CommentViewModel[]}
          canDeleteComment={isOwn}
          canEditComment={comment => !isMuted && isOwn(comment)}
          onDeleteComment={comment => deleteModel.visibility.open({ comment })}
          onEditComment={(comment, payload) => model.update(comment.id, payload)}
        />
      ) : model.isLoading ? (
        <div role="status" aria-label="Завантаження коментарів" className={cn(CARD_CLASS_NAME, 'h-24 animate-pulse')} />
      ) : (
        <p className={EMPTY_BLOCK_CLASS_NAME}>Коментарів ще немає. Тут загони сторони домовляються про план.</p>
      )}

      {isMuted ? (
        <p className={cn(CARD_CLASS_NAME, 'px-4.5 py-3.5 text-amber-300')}>
          Вам заборонено писати коментарі на час блокування
          {bannedUntil ? ` до ${dayjs(bannedUntil).format('DD.MM.YYYY HH:mm')}` : ''}.
        </p>
      ) : (
        <MessageComposer
          key={planId}
          className={EDITOR_CLASS_NAME}
          placeholder="Написати загонам сторони…"
          submitLabel="Надіслати"
          maxCharacters={MAX_CHARACTERS}
          disabled={model.isSending}
          onSubmit={payload => model.create(planId, payload)}
        />
      )}
    </div>
  );
});
