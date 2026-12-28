'use client';

import { FC, useEffect, useState } from 'react';
import { TriangleAlertIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { SSO_SCOPES } from '@/entities/sso/scopes';
import type { SsoAdminClient, SsoScope } from '@/shared/sdk/sso/sso.api';
import { Button } from '@/shared/ui/atoms/button';
import { CheckboxRow } from '@/shared/ui/atoms/checkbox';
import { Optional } from '@/shared/ui/atoms/field';
import { Input } from '@/shared/ui/atoms/input';
import { SwitchRow } from '@/shared/ui/atoms/switch';
import { Textarea } from '@/shared/ui/atoms/textarea';
import { ConfirmDialog, DialogLead, DialogNote } from '@/shared/ui/organisms/confirm-dialog';
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/shared/ui/organisms/drawer';
import { FormFooter } from '@/shared/ui/organisms/form-footer';
import { CopyField } from '../../ui/copy-field';
import { ManageAppState } from '../state/manage-app.state';

const SCOPE_OPTIONS: { scope: SsoScope; label: string }[] = [
  { scope: 'profile', label: SSO_SCOPES.profile.title },
  { scope: 'email', label: 'Email-адреса' },
  { scope: 'roles', label: SSO_SCOPES.roles.title },
  { scope: 'squad', label: SSO_SCOPES.squad.title },
  { scope: 'game', label: 'Steam ID і статус доступу до гри' },
  { scope: 'offline_access', label: 'Залишатися в системі (refresh-токен)' },
];

const toLines = (value: string) =>
  value
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);

type FormState = {
  name: string;
  redirectUris: string;
  postLogoutRedirectUris: string;
  backchannelLogoutUri: string;
  allowedScopes: SsoScope[];
  firstParty: boolean;
  confidential: boolean;
};

const emptyForm: FormState = {
  name: '',
  redirectUris: '',
  postLogoutRedirectUris: '',
  backchannelLogoutUri: '',
  allowedScopes: ['profile', 'roles'],
  firstParty: false,
  confidential: true,
};

const fromApp = (app: SsoAdminClient): FormState => ({
  name: app.name,
  redirectUris: app.redirectUris.join('\n'),
  postLogoutRedirectUris: app.postLogoutRedirectUris.join('\n'),
  backchannelLogoutUri: app.backchannelLogoutUri ?? '',
  allowedScopes: app.allowedScopes,
  firstParty: app.firstParty,
  confidential: app.confidential,
});

/** А2: create or edit an app. */
const AppFormDrawer: FC<{ state: ManageAppState; onSaved: () => void }> = observer(({ state, onSaved }) => {
  const app = state.modal.payload?.app;
  const isOpen = state.modal.isOpen && state.modal.payload?.mode === 'manage';
  const isEdit = Boolean(app);
  const [form, setForm] = useState<FormState>(emptyForm);

  useEffect(() => {
    if (isOpen) setForm(app ? fromApp(app) : emptyForm);
  }, [isOpen, app]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm(prev => ({ ...prev, [key]: value }));

  const toggleScope = (scope: SsoScope, checked: boolean) =>
    set('allowedScopes', checked ? [...form.allowedScopes, scope] : form.allowedScopes.filter(item => item !== scope));

  const canSubmit = form.name.trim().length > 0 && toLines(form.redirectUris).length > 0;

  const submit = async () => {
    const common = {
      name: form.name.trim(),
      redirectUris: toLines(form.redirectUris),
      postLogoutRedirectUris: toLines(form.postLogoutRedirectUris),
      allowedScopes: form.allowedScopes,
      firstParty: form.firstParty,
    };

    if (app) {
      await state.update(
        app.id,
        { ...common, backchannelLogoutUri: form.backchannelLogoutUri.trim() || null },
        onSaved,
      );
      return;
    }

    await state.create(
      {
        ...common,
        backchannelLogoutUri: form.backchannelLogoutUri.trim() || undefined,
        confidential: form.confidential,
      },
      onSaved,
    );
  };

  return (
    <Drawer open={isOpen} onOpenChange={open => !open && state.modal.close()}>
      <DrawerContent aria-describedby={undefined} className="max-w-170">
        <form
          noValidate
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={event => {
            event.preventDefault();
            if (canSubmit) void submit();
          }}>
          <DrawerHeader>
            <DrawerTitle>{isEdit ? `Редагувати «${app?.name}»` : 'Новий додаток'}</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>
            <div>
              <Input
                autoComplete="off"
                label="Назва"
                value={form.name}
                onChange={event => set('name', event.target.value)}
              />
              <DialogNote className="mt-1">Бачать користувачі на екрані дозволу.</DialogNote>
            </div>

            <div>
              <Textarea
                label="Адреси повернення (redirect URI)"
                rows={2}
                placeholder="https://app.example.com/callback"
                value={form.redirectUris}
                onChange={event => set('redirectUris', event.target.value)}
              />
              <DialogNote className="mt-1">
                По одній на рядок. Тільки https і точний збіг; http — лише для localhost.
              </DialogNote>
            </div>

            <Textarea
              label={
                <>
                  Адреси після виходу
                  <Optional />
                </>
              }
              rows={1}
              placeholder="https://app.example.com/"
              value={form.postLogoutRedirectUris}
              onChange={event => set('postLogoutRedirectUris', event.target.value)}
            />

            <div>
              <Input
                autoComplete="off"
                label={
                  <>
                    Back-channel logout URL
                    <Optional />
                  </>
                }
                placeholder="https://app.example.com/backchannel-logout"
                value={form.backchannelLogoutUri}
                onChange={event => set('backchannelLogoutUri', event.target.value)}
              />
              <DialogNote className="mt-1">
                Сюди VTG повідомляє, що користувача треба розлогінити: вихід, бан, відкликання доступу.
              </DialogNote>
            </div>

            <fieldset>
              <legend className="mb-1 text-[0.9375rem] leading-tight font-semibold">
                Доступи, які може запитати додаток
              </legend>
              <div className="grid gap-0.5 px-3 sm:grid-cols-2 sm:gap-x-8">
                {SCOPE_OPTIONS.map(({ scope, label }) => (
                  <CheckboxRow
                    key={scope}
                    checked={form.allowedScopes.includes(scope)}
                    onChange={checked => toggleScope(scope, checked)}>
                    {label}
                  </CheckboxRow>
                ))}
              </div>
            </fieldset>

            <SwitchRow
              title="Офіційний додаток VTG"
              hint="Без екрана дозволу, вихід без підтвердження. Лише для наших власних сайтів."
              checked={form.firstParty}
              onChange={checked => set('firstParty', checked)}
            />
            {!isEdit && (
              <SwitchRow
                title="Серверний додаток (із секретом)"
                hint="Вимкніть для браузерних і мобільних додатків: вони входять лише з PKCE."
                checked={form.confidential}
                onChange={checked => set('confidential', checked)}
              />
            )}
          </DrawerBody>
          <FormFooter
            submitLabel={isEdit ? 'Зберегти' : 'Створити'}
            isLoading={state.loader.isLoading}
            disabled={!canSubmit}
            onCancel={state.modal.close}
          />
        </form>
      </DrawerContent>
    </Drawer>
  );
});

/** А3: the client ID and the secret, shown once. */
const IssuedDrawer: FC<{ state: ManageAppState }> = observer(({ state }) => {
  const issued = state.issued;
  const isOpen = state.modal.isOpen && state.modal.payload?.mode === 'issued';

  return (
    <Drawer open={isOpen} onOpenChange={open => !open && state.modal.close()}>
      <DrawerContent aria-describedby={undefined} className="max-w-150">
        <DrawerHeader>
          <DrawerTitle>
            Додаток «{issued?.name}» {issued?.clientSecret ? 'готовий' : 'створено'}
          </DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          {issued?.clientSecret && (
            <div role="status" className="flex items-start gap-3 rounded-xl bg-amber-700/28 px-4 py-3 text-amber-200">
              <TriangleAlertIcon aria-hidden className="mt-px size-5 shrink-0" />
              <p className="leading-snug">
                Секрет показується лише зараз. Скопіюйте його й передайте розробникам додатка захищеним каналом. Пізніше
                можна лише згенерувати новий.
              </p>
            </div>
          )}

          {issued && <CopyField label="Client ID" value={issued.clientId} />}
          {issued?.clientSecret && <CopyField label="Client secret" value={issued.clientSecret} highlight />}
          {issued?.discoveryUrl && (
            <div>
              <CopyField label="Discovery URL" value={issued.discoveryUrl} />
              <DialogNote className="mt-1">Усе інше бібліотека розробника візьме звідси.</DialogNote>
            </div>
          )}

          <DialogNote>
            <b className="font-semibold text-white">Нагадайте розробникам:</b> вхід з PKCE; користувача впізнавати лише
            за <code className="text-white">sub</code>; ролі й нікнейм брати з userinfo; обробляти back-channel logout.
          </DialogNote>
        </DrawerBody>
        <DrawerFooter>
          <Button onClick={() => state.modal.close()}>
            {issued?.clientSecret ? 'Готово, секрет збережено' : 'Готово'}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
});

const AppConfirmDialog: FC<{
  state: ManageAppState;
  mode: 'rotate' | 'toggle' | 'delete';
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: (app: SsoAdminClient) => void;
}> = observer(({ state, mode, title, description, confirmLabel, danger, onConfirm }) => {
  const app = state.modal.payload?.app;

  return (
    <ConfirmDialog
      open={state.modal.isOpen && state.modal.payload?.mode === mode}
      onOpenChange={open => !open && state.modal.close()}
      title={title}
      confirmLabel={confirmLabel}
      danger={danger}
      isLoading={state.loader.isLoading}
      onConfirm={() => app && onConfirm(app)}>
      <DialogLead>{description}</DialogLead>
    </ConfirmDialog>
  );
});

export const ManageAppModals: FC<{ state: ManageAppState; onChange: () => void }> = observer(({ state, onChange }) => {
  const app = state.modal.payload?.app;

  useEffect(() => {
    if (!state.modal.isOpen) state.clearIssued();
  }, [state, state.modal.isOpen]);

  return (
    <>
      <AppFormDrawer state={state} onSaved={onChange} />
      <IssuedDrawer state={state} />

      <AppConfirmDialog
        state={state}
        mode="rotate"
        title="Згенерувати новий секрет?"
        description={`Старий секрет «${app?.name}» перестане працювати одразу: додаток не зможе впускати людей, доки розробники не підставлять новий.`}
        confirmLabel="Згенерувати"
        onConfirm={target => void state.rotateSecret(target.id, onChange)}
      />

      <AppConfirmDialog
        state={state}
        mode="toggle"
        title={app?.disabled ? `Увімкнути «${app?.name}»?` : `Вимкнути «${app?.name}»?`}
        description={
          app?.disabled
            ? 'Користувачі знову зможуть входити в цей додаток через VTG.'
            : 'Усіх користувачів одразу буде розлогінено з цього додатка, а нові входи через VTG припиняться, доки його не увімкнуть.'
        }
        confirmLabel={app?.disabled ? 'Увімкнути' : 'Вимкнути'}
        danger={!app?.disabled}
        onConfirm={target => void state.toggleDisabled(target, onChange)}
      />

      <AppConfirmDialog
        state={state}
        mode="delete"
        title={`Видалити «${app?.name}»?`}
        description="Усіх користувачів буде розлогінено, збережені дозволи зникнуть, а client ID перестане існувати. Це не можна скасувати."
        confirmLabel="Видалити"
        danger
        onConfirm={target => void state.delete(target.id, onChange)}
      />
    </>
  );
});
