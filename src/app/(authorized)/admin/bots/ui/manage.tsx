'use client';

import { FC, useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';

import { BOT_NOTIFICATION_TYPE_LABELS } from '@/entities/bot-notification';
import { State } from '@/shared/sdk/api-model';
import { BotNotification, BotNotificationType } from '@/shared/sdk/bot-notifications/bot-notifications.schemas';
import { Input } from '@/shared/ui/atoms/input';
import { Select } from '@/shared/ui/atoms/select';
import { SwitchRow } from '@/shared/ui/atoms/switch';
import { Textarea } from '@/shared/ui/atoms/textarea';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { ManageBotNotificationState } from '../state/manage-bots.state';

type ManageBotsModalProps = {
  state: ManageBotNotificationState;
  onCreateSuccess?: (bot: BotNotification) => void;
  onUpdateSuccess?: (bot: BotNotification) => void;
  onDeleteSuccess?: () => void;
  onSendSuccess?: () => void;
};

const typeOptions = Object.values(BotNotificationType).map(value => ({
  label: BOT_NOTIFICATION_TYPE_LABELS[value],
  value,
}));

const mapBotToForm = (bot?: BotNotification | null) => ({
  name: bot?.name ?? '',
  type: bot?.type ?? BotNotificationType.MANUAL,
  isActive: bot?.status !== State.ARCHIVED,
  url: bot?.url ?? '',
  telegramToken: bot?.telegramToken ?? '',
  telegramChannelId: bot?.telegramChannelId ?? '',
  discordToken: bot?.discordToken ?? '',
  discordChannelId: bot?.discordChannelId ?? '',
});

export const ManageBotsModal: FC<ManageBotsModalProps> = observer(
  ({ state, onCreateSuccess, onUpdateSuccess, onDeleteSuccess, onSendSuccess }) => {
    const { isOpen, payload } = state.modal;
    const { isLoading } = state.loader;
    const bot = payload?.bot;
    const isEdit = Boolean(bot?.id);

    const [form, setForm] = useState(() => mapBotToForm());
    const [message, setMessage] = useState('');

    const set = (patch: Partial<typeof form>) => setForm(current => ({ ...current, ...patch }));

    useEffect(() => {
      setForm(mapBotToForm(bot));
      setMessage('');
    }, [isOpen, bot]);

    const handleSubmit = async () => {
      if (!form.name.trim()) return;

      const dto = {
        name: form.name.trim(),
        type: form.type,
        status: form.isActive ? State.ACTIVE : State.ARCHIVED,
        url: form.url.trim() || null,
        telegramToken: form.telegramToken.trim() || null,
        telegramChannelId: form.telegramChannelId.trim() || null,
        discordToken: form.discordToken.trim() || null,
        discordChannelId: form.discordChannelId.trim() || null,
      };

      if (bot?.id) {
        await state.update({ id: bot.id, ...dto }, onUpdateSuccess);
        return;
      }

      await state.create(dto, onCreateSuccess);
    };

    const textField = (
      key: 'name' | 'url' | 'telegramToken' | 'telegramChannelId' | 'discordToken' | 'discordChannelId',
      label: string,
      placeholder: string,
    ) => (
      <Input
        autoComplete="off"
        label={label}
        placeholder={placeholder}
        value={form[key]}
        onChange={event => set({ [key]: event.target.value })}
      />
    );

    return (
      <>
        <FormDialog
          open={isOpen && payload?.mode === 'manage'}
          onOpenChange={open => !open && state.modal.close()}
          className="max-w-150"
          title={isEdit ? 'Редагувати бота' : 'Новий бот'}
          submitLabel={isEdit ? 'Зберегти' : 'Створити'}
          isLoading={isLoading}
          disabled={!form.name.trim()}
          onSubmit={() => void handleSubmit()}>
          <div className="grid gap-3 sm:grid-cols-2">
            {textField('name', 'Назва', 'Назва конфігурації')}
            <Select
              required
              label="Тип"
              options={typeOptions}
              value={form.type}
              onChange={value => set({ type: (value as BotNotificationType) || BotNotificationType.MANUAL })}
            />
          </div>
          <SwitchRow title="Увімкнено" checked={form.isActive} onChange={isActive => set({ isActive })} />
          {textField(
            'url',
            'URL',
            form.type.startsWith('NEWS') ? 'https://vtg.in.ua/news/:id' : 'https://vtg.in.ua/weekends',
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {textField('telegramToken', 'Telegram token', 'Bot token')}
            {textField('telegramChannelId', 'Telegram channel', '@channel')}
            {textField('discordToken', 'Discord token', 'Bot token')}
            {textField('discordChannelId', 'Discord channel id', 'Channel ID')}
          </div>
        </FormDialog>

        <FormDialog
          open={isOpen && payload?.mode === 'send'}
          onOpenChange={open => !open && state.modal.close()}
          className="max-w-130"
          title="Створити повідомлення"
          submitLabel="Надіслати"
          isLoading={state.sendLoader.isLoading}
          disabled={!message.trim() || !bot?.id}
          onSubmit={() => bot?.id && void state.send(bot.id, message.trim(), onSendSuccess)}>
          <DialogLead>
            Надійде через «<b className="font-semibold text-white">{bot?.name}</b>» у підключені канали Telegram і
            Discord.
          </DialogLead>
          <Textarea
            autoFocus
            label="Текст повідомлення"
            rows={5}
            value={message}
            onChange={event => setMessage(event.target.value)}
          />
        </FormDialog>

        <ConfirmDialog
          open={isOpen && payload?.mode === 'delete'}
          onOpenChange={open => !open && state.modal.close()}
          title="Видалити бота?"
          confirmLabel="Видалити"
          danger
          isLoading={isLoading}
          onConfirm={() => bot?.id && void state.delete(bot.id, onDeleteSuccess)}>
          <DialogLead>
            Бота «<b className="font-semibold text-white">{bot?.name}</b>» буде видалено. Цю дію не можна скасувати.
          </DialogLead>
        </ConfirmDialog>
      </>
    );
  },
);
