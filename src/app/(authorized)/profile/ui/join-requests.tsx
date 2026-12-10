'use client';

import { FC, useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { LoaderIcon } from 'lucide-react';

import { UserNicknameText } from '@/entities/user/ui/user-text';
import { SquadJoinRequest } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { Dialog, DialogContent, DialogHeader, DialogOverlay, DialogTitle } from '@/shared/ui/organisms/dialog';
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
  const userName = payload?.request.user.nickname;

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
    <Dialog open={model.confirmVisibility.isOpen} onOpenChange={model.confirmVisibility.switch}>
      <DialogOverlay />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isAccept ? 'Прийняти заявку?' : 'Відхилити заявку?'}</DialogTitle>
        </DialogHeader>

        {payload && (
          <p className="text-sm text-zinc-400">
            {isAccept ? (
              <>
                Користувач <span className="font-medium text-zinc-200">{userName}</span> приєднається до вашого загону.
              </>
            ) : (
              <>
                Заявку користувача <span className="font-medium text-zinc-200">{userName}</span> буде відхилено.
              </>
            )}
          </p>
        )}

        <div className="mt-4 flex justify-between">
          <Button
            variant="outline"
            onClick={() => model.confirmVisibility.close()}
            disabled={model.actionLoader.isLoading}>
            Скасувати
          </Button>
          <Button
            variant={isAccept ? 'default' : 'destructive'}
            onClick={handleConfirm}
            disabled={model.actionLoader.isLoading}>
            {model.actionLoader.isLoading ? (
              <>
                <LoaderIcon className="size-4 animate-spin" />
                {isAccept ? 'Прийняття...' : 'Відхилення...'}
              </>
            ) : isAccept ? (
              'Прийняти'
            ) : (
              'Відхилити'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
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
