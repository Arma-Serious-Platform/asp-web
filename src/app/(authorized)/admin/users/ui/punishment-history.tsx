import { FC, ReactNode, useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { LoaderCircleIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { PlayerSubject } from '@/entities/user/ui/player-subject';
import { UserPunishment, UserPunishmentType, UserWarning } from '@/shared/sdk/types';
import { Optional } from '@/shared/ui/atoms/field';
import { SubmitButton } from '@/shared/ui/atoms/submit-button';
import { Textarea } from '@/shared/ui/atoms/textarea';
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle } from '@/shared/ui/organisms/drawer';
import { PunishmentHistoryState, punishmentHistoryState } from '../state/punishment-history.state';

const punishmentTypeLabels: Record<UserPunishmentType, string> = {
  [UserPunishmentType.WARNING]: 'Попередження',
  [UserPunishmentType.WARNING_REMOVED]: 'Попередження знято',
  [UserPunishmentType.TEMP_BAN]: 'Тимчасовий бан',
  [UserPunishmentType.PERMANENT_BAN]: 'Перманентний бан',
  [UserPunishmentType.UNBAN]: 'Розбан',
};

const formatDate = (date?: string | null) => (date ? dayjs(date).format('DD.MM.YYYY HH:mm') : 'Назавжди');

const RecordHeader: FC<{ title: string; date?: string | null; children: ReactNode }> = ({ title, date, children }) => (
  <>
    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
      <span className="font-semibold">{title}</span>
      <span className="text-[0.9375rem] text-zinc-300">{formatDate(date)}</span>
    </div>
    <p className="text-[0.9375rem] text-zinc-300">{children}</p>
  </>
);

const Section: FC<{ title: string; emptyText: string; children: ReactNode[] }> = ({ title, emptyText, children }) => (
  <section className="flex min-w-0 flex-col gap-2">
    <h3 className="text-[1.1875rem] leading-tight font-bold">{title}</h3>
    {children.length ? children : <p className="text-zinc-300">{emptyText}</p>}
  </section>
);

const PunishmentHistoryItem: FC<{ item: UserPunishment }> = ({ item }) => (
  <div className="rounded-xl bg-white/5 px-4 py-3">
    <RecordHeader title={punishmentTypeLabels[item.type]} date={item.createdAt}>
      Адмін: <span className="text-white">{item.admin?.nickname ?? 'Невідомо'}</span>
      {item.bannedUntil && <> · до {formatDate(item.bannedUntil)}</>}
    </RecordHeader>
    {item.reason && <p className="mt-2 leading-snug wrap-anywhere whitespace-pre-wrap">{item.reason}</p>}
  </div>
);

const ActiveWarningItem: FC<{
  warning: UserWarning;
  isRemoving: boolean;
  onRemove: (warningId: string, reason: string) => void;
}> = ({ warning, isRemoving, onRemove }) => {
  const [removeReason, setRemoveReason] = useState('');

  return (
    <div className="rounded-xl bg-amber-700/20 px-4 py-3">
      <RecordHeader title="Активне попередження" date={warning.createdAt}>
        Видав: <span className="text-white">{warning.admin?.nickname ?? 'Невідомо'}</span>
      </RecordHeader>
      <p className="my-2 leading-snug wrap-anywhere whitespace-pre-wrap">{warning.reason}</p>
      <Textarea
        rows={2}
        label={
          <>
            Причина зняття
            <Optional />
          </>
        }
        value={removeReason}
        disabled={isRemoving}
        onChange={event => setRemoveReason(event.target.value)}
      />
      <SubmitButton
        size="md"
        variant="soft"
        className="mt-2 w-full sm:h-11"
        isLoading={isRemoving}
        onClick={() => onRemove(warning.id, removeReason.trim())}>
        Зняти попередження
      </SubmitButton>
    </div>
  );
};

const PunishmentHistoryModal: FC<{
  model?: PunishmentHistoryState;
  onWarningRemoved?: (warning: UserWarning) => void;
}> = observer(({ model = punishmentHistoryState, onWarningRemoved }) => {
  const { isOpen, payload } = model.visibility;

  useEffect(() => {
    if (isOpen) void model.load();
  }, [model, isOpen]);

  return (
    <Drawer open={isOpen} onOpenChange={model.visibility.switch}>
      <DrawerContent aria-describedby={undefined} className="max-w-230">
        <DrawerHeader>
          <DrawerTitle>Історія покарань</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          {payload?.user && <PlayerSubject user={payload.user} />}
          {model.loader.isLoading ? (
            <div role="status" aria-label="Завантаження" className="grid min-h-40 place-items-center">
              <LoaderCircleIcon className="size-7 animate-spin text-zinc-300" />
            </div>
          ) : (
            <div className="grid items-start gap-x-6 gap-y-6 md:grid-cols-2">
              <Section title="Активні попередження" emptyText="Активних попереджень немає">
                {model.warnings.map(warning => (
                  <ActiveWarningItem
                    key={warning.id}
                    warning={warning}
                    isRemoving={model.removeLoader.isLoading}
                    onRemove={(warningId, reason) => void model.removeWarning(warningId, reason, onWarningRemoved)}
                  />
                ))}
              </Section>
              <Section title="Уся історія" emptyText="Історія покарань порожня">
                {model.history.map(item => (
                  <PunishmentHistoryItem key={item.id} item={item} />
                ))}
              </Section>
            </div>
          )}
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
});

export { PunishmentHistoryModal };
