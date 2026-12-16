'use client';

import dayjs from 'dayjs';
import { observer } from 'mobx-react-lite';
import { FC, Ref } from 'react';

import { MissionCommentsState } from '@/app/missions/[id]/state/mission-comments.state';
import { CommentList } from '@/entities/comment';
import type { CommentViewModel } from '@/entities/comment/types';
import { session } from '@/entities/session/session.state';
import { MessageComposer, MessageComposerSubmitPayload } from '@/features/chat/message-composer/message-composer';
import { cn } from '@/shared/utils/cn';

import { BLOCK_CLASS_NAME, HEADING_CLASS_NAME } from '@/shared/ui/design-system';

/** Редактор спільний для всього сайту, тут він лише більший: текст 17px і кнопки під палець. */
const EDITOR_CLASS_NAME =
  '[&_[contenteditable]]:text-[17px] [&_[contenteditable]+div]:text-[17px] [&_button.size-8]:size-10 [&_div:has(>button.size-8)]:flex-wrap [&_button.h-8]:h-11 [&_button.h-8]:px-4 [&_button.h-8]:text-base';

const LIST_CLASS_NAME = cn(
  'mt-1 gap-0 [&>li]:border-b [&>li]:border-white/10 [&>li]:py-1 [&>li:last-child]:border-0',
  '[&_article]:gap-3 [&_article]:px-0 [&_article]:hover:bg-transparent max-sm:[&_article]:flex-wrap',
  // Редагування й видалення видно завжди: на телефоні наведення немає.
  '[&_button[title$=коментар]]:size-11 [&_button[title$=коментар]]:opacity-100 max-sm:[&_article>div:last-child:not(:nth-child(2))]:ml-auto',
  '[&_.group>.absolute]:pointer-coarse:opacity-100',
);

type CommentsSectionProps = {
  ref?: Ref<HTMLElement>;
  missionId: string;
  commentModel: MissionCommentsState;
  canDeleteComment: (comment: CommentViewModel) => boolean;
  canEditComment: (comment: CommentViewModel) => boolean;
  onDeleteComment: (comment: CommentViewModel) => void;
  onEditComment: (comment: CommentViewModel, payload: MessageComposerSubmitPayload) => Promise<void>;
};

export const CommentsSection: FC<CommentsSectionProps> = observer(
  ({ ref, missionId, commentModel, canDeleteComment, canEditComment, onDeleteComment, onEditComment }) => {
    const { data: comments, total, loader } = commentModel.pagination;
    const bannedUntil = session.user?.data?.bannedUntil;

    return (
      <section
        ref={ref}
        tabIndex={-1}
        aria-labelledby="mission-comments"
        className={cn(BLOCK_CLASS_NAME, 'outline-none')}>
        <h2 id="mission-comments" className={HEADING_CLASS_NAME}>
          Коментарі{' '}
          {total > 0 && <span className="ml-1 text-lg font-medium tracking-normal text-zinc-400">{total}</span>}
        </h2>

        {comments.length > 0 ? (
          <CommentList
            className={cn(LIST_CLASS_NAME, EDITOR_CLASS_NAME)}
            comments={comments.map(comment => comment.data as CommentViewModel)}
            canDeleteComment={canDeleteComment}
            canEditComment={canEditComment}
            onDeleteComment={onDeleteComment}
            onEditComment={onEditComment}
          />
        ) : loader.isLoading ? (
          <div role="status" aria-label="Завантаження коментарів" className="mt-3 grid gap-2.5">
            <div className="h-16 animate-pulse rounded-xl bg-white/8" />
            <div className="h-16 animate-pulse rounded-xl bg-white/8" />
          </div>
        ) : (
          <p className="mt-2 text-[17px] text-zinc-300">Коментарів поки немає.</p>
        )}

        {session.isCommunicationMuted && (
          <p className="mt-3 text-amber-300">
            Вам заборонено писати коментарі на час блокування
            {bannedUntil ? ` до ${dayjs(bannedUntil).format('DD.MM.YYYY HH:mm')}` : ''}.
          </p>
        )}
        <MessageComposer
          className={cn('mt-3', EDITOR_CLASS_NAME)}
          placeholder="Додати коментар"
          submitLabel="Надіслати"
          disabled={session.isCommunicationMuted}
          onSubmit={({ lexicalState, attachments }) => commentModel.create(missionId, lexicalState, attachments)}
        />
      </section>
    );
  },
);
