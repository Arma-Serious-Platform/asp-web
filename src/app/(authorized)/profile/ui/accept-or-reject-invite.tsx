'use client';

import { Button } from '@/shared/ui/atoms/button';
import { Dialog, DialogContent, DialogHeader, DialogOverlay, DialogTitle } from '@/shared/ui/organisms/dialog';
import { FC } from 'react';
import { observer } from 'mobx-react-lite';
import { AcceptOrRejectInviteState, acceptOrRejectInviteState } from '../state/accept-or-reject-invite.state';
import { SquadInvitation } from '@/shared/sdk/types';
import { LoaderIcon } from 'lucide-react';
import { MessageContent } from '@/entities/comment/lexical-message';
import { SquadModel } from '@/entities/squad/squad.model';
import { cn } from '@/shared/utils/cn';
import { PlayerAvatar } from './profile-elements';
import {
  BLOCK_CLASS_NAME,
  BUTTON_CLASS_NAME,
  HEADING_CLASS_NAME,
  SOFT_BUTTON_CLASS_NAME,
} from '@/shared/ui/design-system';

const SquadInviteConfirmModal: FC<{
  model: AcceptOrRejectInviteState;
  onAccept?: (invitation: SquadInvitation) => void | Promise<void>;
  onReject?: (invitation: SquadInvitation) => void | Promise<void>;
}> = observer(({ model, onAccept, onReject }) => {
  const payload = model.confirmVisibility.payload;
  const isAccept = payload?.action === 'accept';
  const squadName = payload?.invitation.squad.name;

  const handleConfirm = async () => {
    if (!payload) return;

    if (payload.action === 'accept') {
      await model.acceptInvitation(payload.invitation.id, async invitation => {
        await onAccept?.(invitation);
        model.confirmVisibility.close();
      });
    } else {
      await model.rejectInvitation(payload.invitation.id, async invitation => {
        await onReject?.(invitation);
        model.confirmVisibility.close();
      });
    }
  };

  return (
    <Dialog open={model.confirmVisibility.isOpen} onOpenChange={model.confirmVisibility.switch}>
      <DialogOverlay />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isAccept ? 'Прийняти запрошення?' : 'Відхилити запрошення?'}</DialogTitle>
        </DialogHeader>

        {payload && (
          <p className="text-sm text-zinc-400">
            {isAccept ? (
              <>
                Ви приєднаєтесь до загону <span className="font-medium text-zinc-200">{squadName}</span>. Підтвердити
                прийняття запрошення?
              </>
            ) : (
              <>
                Запрошення до загону <span className="font-medium text-zinc-200">{squadName}</span> буде відхилено.
                Продовжити?
              </>
            )}
          </p>
        )}

        <div className="mt-4 flex justify-between">
          <Button variant="outline" onClick={() => model.confirmVisibility.close()} disabled={model.loader.isLoading}>
            Скасувати
          </Button>
          <Button
            variant={isAccept ? 'default' : 'destructive'}
            onClick={handleConfirm}
            disabled={model.loader.isLoading}>
            {model.loader.isLoading ? (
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

const SquadInviteItem: FC<{
  invitation: SquadInvitation;
  model: AcceptOrRejectInviteState;
}> = observer(({ invitation, model }) => {
  const isPending = invitation.status === 'PENDING';

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-white/10 py-3 last:border-0">
      <PlayerAvatar src={invitation.squad.logo?.url || '/images/logo.webp'} className="object-contain" />

      <div className="min-w-0 flex-1 max-sm:basis-[calc(100%-4rem)]">
        <p className="leading-snug font-semibold wrap-anywhere">
          {invitation.squad.tag && <span className="text-zinc-400">[{invitation.squad.tag}] </span>}
          {invitation.squad.name}
        </p>
        {invitation.squadRole && (
          <p className="text-[15px] text-zinc-400">Роль: {SquadModel.roleLabels[invitation.squadRole]}</p>
        )}
        {invitation.squad.description && (
          <div className="line-clamp-2 text-[15px] text-zinc-400">
            <MessageContent message={invitation.squad.description} />
          </div>
        )}
      </div>

      {isPending ? (
        <>
          <Button
            onClick={() => model.confirmVisibility.open({ invitation, action: 'accept' })}
            disabled={model.loader.isLoading}
            className={cn(BUTTON_CLASS_NAME, 'max-sm:flex-1')}>
            Прийняти
          </Button>
          <Button
            variant="secondary"
            onClick={() => model.confirmVisibility.open({ invitation, action: 'reject' })}
            disabled={model.loader.isLoading}
            className={cn(SOFT_BUTTON_CLASS_NAME, 'max-sm:flex-1')}>
            Відхилити
          </Button>
        </>
      ) : (
        <p className="text-zinc-400">
          {invitation.status === 'ACCEPTED' && 'Прийнято'}
          {invitation.status === 'REJECTED' && 'Відхилено'}
        </p>
      )}
    </li>
  );
});

export const SquadInviteList: FC<{
  invitations: SquadInvitation[];
  model?: AcceptOrRejectInviteState;
  onAccept?: (invitation: SquadInvitation) => void | Promise<void>;
  onReject?: (invitation: SquadInvitation) => void | Promise<void>;
}> = observer(({ invitations, model = acceptOrRejectInviteState, onAccept, onReject }) => {
  const pendingInvites = invitations.filter(inv => inv.status === 'PENDING');

  if (pendingInvites.length === 0) {
    return null;
  }

  return (
    <>
      <SquadInviteConfirmModal model={model} onAccept={onAccept} onReject={onReject} />
      <section className={cn(BLOCK_CLASS_NAME, 'mt-2.5 pb-1.5 sm:mt-3 sm:pb-2')}>
        <h2 className={HEADING_CLASS_NAME}>Запрошення до загонів</h2>
        <ul className="mt-1">
          {pendingInvites.map(invitation => (
            <SquadInviteItem key={invitation.id} invitation={invitation} model={model} />
          ))}
        </ul>
      </section>
    </>
  );
});
