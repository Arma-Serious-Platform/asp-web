import { makeAutoObservable, runInAction } from 'mobx';
import toast from 'react-hot-toast';

import type { MessageComposerSubmitPayload } from '@/features/chat/message-composer/message-composer';
import { headquartersApi } from '@/shared/sdk';
import { HeadquartersComment, MissionCommentMessage } from '@/shared/sdk/types';

const PAGE_SIZE = 100;

export class PlanCommentsState {
  constructor() {
    makeAutoObservable(this);
  }

  planId: string | null = null;
  items: HeadquartersComment[] = [];
  isLoading = false;
  isSending = false;

  /** Сервер віддає коментарі від найстаріших, тож без наступних сторінок найновіших не було б видно. */
  load = async (planId: string) => {
    if (this.planId !== planId) this.items = [];
    this.planId = planId;
    const previousIds = new Set(this.items.map(({ id }) => id));
    this.isLoading = true;

    try {
      const loaded: HeadquartersComment[] = [];
      let hasMore = true;

      while (hasMore) {
        const { data } = await headquartersApi.findHeadquartersComments(planId, {
          take: PAGE_SIZE,
          skip: loaded.length,
        });
        if (this.planId !== planId) return;

        loaded.push(...data.data);
        hasMore = data.data.length > 0 && loaded.length < data.total;
      }

      runInAction(() => {
        // Поки список завантажувався, міг з'явитися новий коментар.
        const loadedIds = new Set(loaded.map(({ id }) => id));
        this.items = [...loaded, ...this.items.filter(({ id }) => !loadedIds.has(id) && !previousIds.has(id))];
      });
    } catch (error) {
      if (this.planId !== planId) return;
      console.error(error);
      toast.error('Не вдалося завантажити коментарі');
    } finally {
      runInAction(() => {
        if (this.planId === planId) this.isLoading = false;
      });
    }
  };

  add = (comment: HeadquartersComment) => {
    if (comment?.gamePlanId !== this.planId || this.items.some(({ id }) => id === comment.id)) return;
    this.items = [...this.items, comment];
  };

  replace = (comment: HeadquartersComment) => {
    this.items = this.items.map(item => (item.id === comment?.id ? comment : item));
  };

  remove = (comment: { id: string }) => {
    this.items = this.items.filter(({ id }) => id !== comment?.id);
  };

  /** Помилка йде далі, щоб редактор не очистив ненадісланий текст. */
  private send = async (request: () => Promise<void>, errorMessage: string) => {
    this.isSending = true;

    try {
      await request();
    } catch (error) {
      console.error(error);
      toast.error(errorMessage);
      throw error;
    } finally {
      runInAction(() => {
        this.isSending = false;
      });
    }
  };

  create = (planId: string, { lexicalState, attachments }: MessageComposerSubmitPayload) =>
    this.send(async () => {
      const { data } = await headquartersApi.createHeadquartersComment(planId, {
        message: lexicalState as MissionCommentMessage,
        attachments,
      });
      this.add(data);
    }, 'Не вдалося додати коментар');

  update = (commentId: string, { lexicalState, attachments, removedAttachmentIds }: MessageComposerSubmitPayload) =>
    this.send(async () => {
      const { data } = await headquartersApi.updateHeadquartersComment(commentId, {
        message: lexicalState as MissionCommentMessage,
        attachments,
        removedAttachmentIds,
      });
      this.replace(data);
      toast.success('Коментар оновлено');
    }, 'Не вдалося оновити коментар');

  delete = (commentId: string) =>
    this.send(async () => {
      await headquartersApi.deleteHeadquartersComment(commentId);
      this.remove({ id: commentId });
      toast.success('Коментар видалено');
    }, 'Не вдалося видалити коментар');
}
