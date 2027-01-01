'use client';

import { FC, useEffect } from 'react';
import { observer } from 'mobx-react-lite';

import { session } from '@/entities/session/session.state';
import { PlayerSubject } from '@/entities/user/ui/player-subject';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { SquadJoinRequest } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { cn } from '@/shared/utils/cn';
import { SquadJoinRequestsState } from '../state/join-requests.state';
import { PlayerAvatar } from './profile-elements';
import {
  BLOCK_CLASS_NAME,
  BUTTON_CLASS_NAME,
  LIST_CLASS_NAME,
  SOFT_BUTTON_CLASS_NAME,
} from '@/shared/ui/design-system';

const SquadJoinRequestConfirmModal: FC<{
  model: SquadJoinRequestsState;
  onChanged?: () => void | Promise<void>;
}> = observer(({ model, onChanged }) => {
  const payload = model.confirmVisibility.payload;
  const isAccept = payload?.action === 'accept';
  const request = payload?.request;
  const squadTag = session.user?.data?.squad?.tag;

  const handleConfirm = async () => {
    if (!payload) return;

    const onSuccess = async () => {
      await onChanged?.();
      model.confirmVisibility.close();
    };

    if (payload.action === 'accept') {
      await model.acceptRequest(payload.request.id, onSuccess);
    } else {
      await model.rejectRequest(payload.request.id, onSuccess);
    }
  };

  return (
    <ConfirmDialog
      open={model.confirmVisibility.isOpen}
      onOpenChange={model.confirmVisibility.switch}
      title={isAccept ? 'Прийняти заявку?' : 'Відхилити заявку?'}
      confirmLabel={isAccept ? 'Прийняти' : 'Відхилити'}
      danger={!isAccept}
      isLoading={model.actionLoader.isLoading}
      onConfirm={() => void handleConfirm()}>
      {request && (
        <>
          <PlayerSubject user={request.user} />
          <DialogLead>
            <b className="text-white">{request.user.nickname}</b>{' '}
            {isAccept ? (
              <>
                приєднається до загону як рекрут
                {squadTag && (
                  <>
                    , з тегом <b className="text-white">[~{squadTag}~]</b>
                  </>
                )}
                . Роль можна змінити пізніше.
              </>
            ) : (
              'не приєднається до вашого загону.'
            )}
          </DialogLead>
        </>
      )}
    </ConfirmDialog>
  );
});

const SquadJoinRequestItem: FC<{
  request: SquadJoinRequest;
  model: SquadJoinRequestsState;
}> = observer(({ request, model }) => (
  <li className="flex flex-wrap items-center gap-x-4 gap-y-2.5 border-b border-white/10 py-3 last:border-0 sm:py-2 lg:[&:nth-last-child(2):nth-child(odd)]:border-0">
    <PlayerAvatar src={request.user.avatar?.url} />
    <div className="min-w-0 flex-1 max-sm:basis-[calc(100%-4rem)]">
      <UserNicknameText user={request.user} className="font-semibold text-zinc-100" />
      <p className="text-[15px] text-zinc-400">Хоче приєднатися до загону</p>
    </div>
    <Button
      className={cn(BUTTON_CLASS_NAME, 'max-sm:flex-1')}
      disabled={model.actionLoader.isLoading}
      onClick={() => model.confirmVisibility.open({ request, action: 'accept' })}>
      Прийняти
    </Button>
    <Button
      variant="secondary"
      className={cn(SOFT_BUTTON_CLASS_NAME, 'max-sm:flex-1')}
      disabled={model.actionLoader.isLoading}
      onClick={() => model.confirmVisibility.open({ request, action: 'reject' })}>
      Відхилити
    </Button>
  </li>
));

export const SquadJoinRequestList: FC<{
  model: SquadJoinRequestsState;
  onChanged?: () => void | Promise<void>;
}> = observer(({ model, onChanged }) => {
  useEffect(() => {
    void model.load();
  }, [model]);

  const pendingRequests = model.requests.filter(request => request.status === 'PENDING');

  return (
    <>
      <SquadJoinRequestConfirmModal model={model} onChanged={onChanged} />
      {pendingRequests.length ? (
        <ul className={cn(LIST_CLASS_NAME, 'grid gap-x-12 lg:grid-cols-2')}>
          {pendingRequests.map(request => (
            <SquadJoinRequestItem key={request.id} request={request} model={model} />
          ))}
        </ul>
      ) : (
        <p className={cn(BLOCK_CLASS_NAME, 'text-zinc-400')}>
          {model.loader.isLoading
            ? 'Завантаження...'
            : 'Активних заявок немає. Тут з’являться гравці без загону, які хочуть до вас приєднатися.'}
        </p>
      )}
    </>
  );
});
