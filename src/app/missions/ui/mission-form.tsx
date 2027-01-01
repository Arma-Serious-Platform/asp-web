'use client';

import { FC, ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { XIcon } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { MissionImageField } from '@/app/missions/ui/mission-image-field';
import { getMessageText } from '@/entities/comment/lexical-message';
import { MissionModel } from '@/entities/mission/mission.model';
import { mapUsersToSelectOptions } from '@/entities/user/ui/user-select-options';
import { MessageEditor } from '@/features/chat/editor';
import { scrollToFirstError } from '@/shared/lib/scroll-to-error';
import { islandsApi, usersApi } from '@/shared/sdk';
import {
  Island,
  MissionCommentMessage,
  MissionObjective,
  MissionObjectiveSchema,
  MissionType,
  MissionTypeSchema,
  User,
} from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { Field, Optional } from '@/shared/ui/atoms/field';
import { Input } from '@/shared/ui/atoms/input';
import { Segment } from '@/shared/ui/atoms/segment';
import { Select } from '@/shared/ui/atoms/select';
import { SubmitButton } from '@/shared/ui/atoms/submit-button';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { DialogNote } from '@/shared/ui/organisms/confirm-dialog';
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/shared/ui/organisms/drawer';
import { cn } from '@/shared/utils/cn';

export type MissionFormValues = {
  name: string;
  description: MissionCommentMessage | null;
  islandId: string;
  missionType: MissionType;
  missionObjective: MissionObjective;
  coauthorIds: string[];
  image: File | null;
};

export const EMPTY_MISSION: MissionFormValues = {
  name: '',
  description: null,
  islandId: '',
  missionType: MissionType.SG,
  missionObjective: MissionObjective.ATTACK_DEFEND,
  image: null,
  coauthorIds: [],
};

const missionSchema = z.object({
  name: z.string().trim().min(1, 'Вкажіть назву'),
  description: z
    .custom<MissionCommentMessage | null>()
    .nullable()
    .refine(value => Boolean(value && getMessageText(value).trim()), { message: 'Додайте опис' }),
  islandId: z.string().min(1, 'Оберіть карту'),
  missionType: MissionTypeSchema,
  missionObjective: MissionObjectiveSchema,
  coauthorIds: z.array(z.string()).default([]),
  image: z.instanceof(File).nullable().default(null),
});

const MISSION_TYPE_OPTIONS = [MissionType.SG, MissionType.mini].map(value => ({
  value,
  label: MissionModel.missionTypeLabels[value],
}));

const MISSION_OBJECTIVE_OPTIONS = [MissionObjective.ATTACK_DEFEND, MissionObjective.ENCOUTER_BATTLE].map(value => ({
  value,
  label: MissionModel.missionObjectiveLabels[value],
}));

type CoauthorsFieldProps = {
  users: User[];
  value: string[];
  onChange: (value: string[]) => void;
  isLoading: boolean;
  disabled: boolean;
};

const CoauthorsField: FC<CoauthorsFieldProps> = ({ users, value, onChange, isLoading, disabled }) => {
  const options = useMemo(() => mapUsersToSelectOptions(users), [users]);
  const coauthors = value.map(id => users.find(user => user.id === id)).filter(user => user !== undefined);

  return (
    <div>
      <Select
        multiple
        canReset
        localSearch
        title="Співавтори"
        label={
          <>
            Співавтори
            <Optional />
          </>
        }
        placeholder="Обрати гравців"
        summary={!disabled && value.length > 0 ? 'Додати ще' : undefined}
        options={options}
        value={value}
        onChange={onChange}
        isLoading={isLoading}
        disabled={disabled}
      />
      {disabled && <DialogNote className="mt-1">Співавтор не може змінювати список співавторів місії.</DialogNote>}
      {!disabled && coauthors.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {coauthors.map(user => (
            <li key={user.id}>
              <button
                type="button"
                aria-label={`Прибрати зі співавторів: ${user.nickname}`}
                className={cn(
                  FOCUS_RING_CLASS_NAME,
                  'flex h-11 max-w-60 cursor-pointer items-center gap-2 rounded-[10px] bg-lime-600/28 pr-3 pl-1.5 text-base transition-colors hover:bg-lime-600/45 sm:h-10',
                )}
                onClick={() => onChange(value.filter(id => id !== user.id))}>
                <img
                  src={user.avatar?.url || '/images/avatar.jpg'}
                  alt=""
                  className="size-8 shrink-0 rounded-[7px] object-cover"
                />
                <span className="truncate">{user.nickname}</span>
                <XIcon aria-hidden className="size-4 shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

type MissionFormWindowProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  submitLabel: string;
  /** Початкові значення: порожні для нової місії, поточні для редагування. */
  values: MissionFormValues;
  /** Міняється разом з місією, щоб форма почалася спочатку. */
  formKey: string;
  imageUrl?: string | null;
  authorId?: string;
  /** Поточні співавтори: їх може не бути серед завантажених гравців. */
  coauthors?: User[];
  canUpdateCoauthors?: boolean;
  isLoading: boolean;
  note?: ReactNode;
  onSubmit: (values: MissionFormValues, image: File | null) => Promise<void>;
};

/** Форма місії. Спільна для створення й редагування. */
export const MissionFormWindow: FC<MissionFormWindowProps> = ({
  isOpen,
  onClose,
  title,
  submitLabel,
  values,
  formKey,
  imageUrl,
  authorId,
  coauthors,
  canUpdateCoauthors = true,
  isLoading,
  note,
  onSubmit,
}) => {
  const formRef = useRef<HTMLFormElement>(null);
  const [preview, setPreview] = useState('');
  const [islands, setIslands] = useState<Island[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingIslands, setIsLoadingIslands] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  const form = useForm<MissionFormValues>({
    mode: 'onSubmit',
    resolver: zodResolver(missionSchema) as any,
    defaultValues: values,
  });
  const { errors, isDirty } = form.formState;

  const islandOptions = useMemo(() => islands.map(island => ({ value: island.id, label: island.name })), [islands]);
  const availableUsers = useMemo(() => {
    const usersById = new Map([...users, ...(coauthors ?? [])].map(user => [user.id, user]));

    return [...usersById.values()].filter(user => user.id !== authorId);
  }, [users, coauthors, authorId]);

  useEffect(() => {
    if (!isOpen) return;

    form.reset(values);
    setPreview('');

    const load = async () => {
      setIsLoadingIslands(true);
      setIsLoadingUsers(true);

      await Promise.all([
        islandsApi
          .findIslands()
          .then(({ data }) => setIslands(data))
          .catch(error => console.error('Failed to load islands:', error))
          .finally(() => setIsLoadingIslands(false)),
        usersApi
          .findUsers({ take: 1000, skip: 0 })
          .then(({ data }) => setUsers(data.data))
          .catch(error => console.error('Failed to load users:', error))
          .finally(() => setIsLoadingUsers(false)),
      ]);
    };

    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, formKey]);

  useEffect(() => {
    if (!preview) return;

    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const handleCropped = (file: File, previewUrl: string) => {
    setPreview(previewUrl);
    form.setValue('image', file, { shouldDirty: true });
  };

  const handleSubmit = async (data: MissionFormValues) => {
    try {
      await onSubmit(data, data.image);
    } catch {
      // Повідомлення про помилку показує стан вікна.
    }
  };

  // Заповнену форму не закриває випадкове натискання повз вікно чи Escape.
  const preventLoss = (event: Event) => {
    if (isDirty) event.preventDefault();
  };

  return (
    <Drawer open={isOpen} onOpenChange={open => !open && onClose()}>
      <DrawerContent
        aria-describedby={undefined}
        className="max-w-230"
        onEscapeKeyDown={preventLoss}
        onInteractOutside={preventLoss}>
        <form
          ref={formRef}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={form.handleSubmit(handleSubmit, () => scrollToFirstError(formRef.current))}>
          <DrawerHeader>
            <DrawerTitle>{title}</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>
            <div className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
              <MissionImageField
                key={`${formKey}-${isOpen}`}
                previewUrl={preview || null}
                existingUrl={imageUrl}
                onCropped={handleCropped}
              />
              <div className="flex min-w-0 flex-col gap-3.5">
                <Controller
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <Input {...field} label="Назва місії" autoComplete="off" error={errors.name?.message} />
                  )}
                />
                <Controller
                  control={form.control}
                  name="islandId"
                  render={({ field }) => (
                    <Select
                      required
                      localSearch
                      label="Карта"
                      placeholder="Оберіть карту"
                      options={islandOptions}
                      value={field.value || null}
                      onChange={value => field.onChange(value ?? '')}
                      isLoading={isLoadingIslands}
                      error={errors.islandId?.message}
                    />
                  )}
                />
              </div>

              <Controller
                control={form.control}
                name="missionType"
                render={({ field }) => (
                  <Segment
                    label="Тип місії"
                    options={MISSION_TYPE_OPTIONS}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.missionType?.message}
                  />
                )}
              />
              <Controller
                control={form.control}
                name="missionObjective"
                render={({ field }) => (
                  <Segment
                    label="Тип бою"
                    options={MISSION_OBJECTIVE_OPTIONS}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.missionObjective?.message}
                  />
                )}
              />
            </div>

            <Controller
              control={form.control}
              name="coauthorIds"
              render={({ field }) => (
                <CoauthorsField
                  users={availableUsers}
                  value={field.value}
                  onChange={field.onChange}
                  isLoading={isLoadingUsers}
                  disabled={!canUpdateCoauthors}
                />
              )}
            />

            <Controller
              control={form.control}
              name="description"
              render={({ field }) => (
                <Field label="Опис місії" error={errors.description?.message}>
                  <MessageEditor
                    key={`${formKey}-${isOpen}`}
                    initialState={values.description}
                    placeholder="Опишіть місію"
                    maxCharacters={2000}
                    showSubmit={false}
                    textFormattingOnly
                    onChange={({ lexicalState }) => field.onChange(lexicalState)}
                  />
                </Field>
              )}
            />

            {note && <DialogNote>{note}</DialogNote>}
          </DrawerBody>

          <DrawerFooter>
            <Button type="button" variant="soft" onClick={onClose}>
              Скасувати
            </Button>
            <SubmitButton type="submit" isLoading={isLoading}>
              {submitLabel}
            </SubmitButton>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
};
