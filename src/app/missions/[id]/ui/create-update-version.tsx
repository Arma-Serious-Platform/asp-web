'use client';

import { FC, useEffect, useMemo, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { observer } from 'mobx-react-lite';
import { Controller, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

import { MissionModel } from '@/entities/mission/mission.model';
import { MessageEditor } from '@/features/chat/editor';
import { scrollToFirstError } from '@/shared/lib/scroll-to-error';
import { Mission, MissionGameSide, MissionType, MissionVersion } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { Field, Optional } from '@/shared/ui/atoms/field';
import { Input, NumericInput } from '@/shared/ui/atoms/input';
import { SubmitButton } from '@/shared/ui/atoms/submit-button';
import { DialogLead, DialogNote } from '@/shared/ui/organisms/confirm-dialog';
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/shared/ui/organisms/drawer';
import { cn } from '@/shared/utils/cn';
import {
  isValidUploadFileSize,
  MAX_UPLOAD_FILE_SIZE_MB,
  resolveUploadFileFromInput,
  uploadFileSizeLimitMessage,
} from '@/shared/utils/file';
import {
  CreateUpdateMissionVersionState,
  VersionFormData,
  WeaponryFormItem,
} from '../state/create-update-version.state';
import { SIDE_FIELDS, SIDE_TYPES, VersionSide, VersionSideFields } from './version-side-fields';

const fileSizeSchema = z.custom<File>(file => file instanceof File && isValidUploadFileSize(file), {
  message: uploadFileSizeLimitMessage,
});

const weaponrySchema = z
  .array(
    z.object({
      name: z.string().trim().min(1, 'Вкажіть назву озброєння'),
      description: z.string().optional().default(''),
      count: z.number().min(1, 'Вкажіть кількість'),
      type: z.string().min(1),
    }),
  )
  .default([]);

const createVersionSchema = (isNew: boolean) =>
  z
    .object({
      version: z.string().trim().min(1, 'Вкажіть версію'),
      missionId: z.string().min(1),
      attackSideType: z.string().min(1, 'Оберіть колір'),
      defenseSideType: z.string().min(1, 'Оберіть колір'),
      attackSideSlots: z.number().min(1, 'Вкажіть слоти'),
      defenseSideSlots: z.number().min(1, 'Вкажіть слоти'),
      minSlotsToPlay: z.number().min(1, 'Мінімум 1').nullable().optional(),
      attackSideName: z.string().trim().min(1, 'Вкажіть назву'),
      defenseSideName: z.string().trim().min(1, 'Вкажіть назву'),
      enableFriendlySide: z.boolean().default(false),
      friendlySideType: z.string().nullable().optional(),
      friendlyTo: z.string().nullable().optional(),
      friendlySideName: z.string().nullable().optional(),
      friendlySideSlots: z.number().nullable().optional(),
      friendlyScreenshots: z.array(fileSizeSchema).default([]),
      removeFriendlyScreenshotIds: z.array(z.string()).default([]),
      friendlyWeaponry: weaponrySchema,
      file: z
        .custom<File | null>(value => !value || (value instanceof File && isValidUploadFileSize(value)), {
          message: uploadFileSizeLimitMessage,
        })
        .nullable()
        .refine(value => !isNew || Boolean(value), { message: 'Додайте файл місії' }),
      attackScreenshots: z.array(fileSizeSchema).default([]),
      defenseScreenshots: z.array(fileSizeSchema).default([]),
      removeAttackScreenshotIds: z.array(z.string()).default([]),
      removeDefenseScreenshotIds: z.array(z.string()).default([]),
      attackWeaponry: weaponrySchema,
      defenseWeaponry: weaponrySchema,
      inGameTime: z.string().default(''),
      weather: z.string().default(''),
      changelog: z.any().nullable().default(null),
    })
    .superRefine((data, ctx) => {
      const addIssue = (path: keyof VersionFormData, message: string) =>
        ctx.addIssue({ code: 'custom', message, path: [path] });

      if (data.attackSideType && data.attackSideType === data.defenseSideType) {
        addIssue('defenseSideType', 'Сторони не можуть мати однаковий колір');
      }

      if (!data.enableFriendlySide) return;

      if (!data.friendlySideName?.trim()) addIssue('friendlySideName', 'Вкажіть назву');
      if (!data.friendlySideSlots) addIssue('friendlySideSlots', 'Вкажіть слоти');
      if (!data.friendlyTo) addIssue('friendlyTo', 'Оберіть сторону');
      if (!data.friendlySideType) {
        addIssue('friendlySideType', 'Оберіть колір');
      } else if ([data.attackSideType, data.defenseSideType].includes(data.friendlySideType)) {
        addIssue('friendlySideType', 'Сторони не можуть мати однаковий колір');
      }
    });

const downloadFileFromUrl = async (url: string, fileName: string) => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to download ${url}`);
  }

  const blob = await response.blob();

  return new File([blob], fileName, { type: blob.type || 'application/octet-stream' });
};

const mapWeaponryByType = (version: MissionVersion, sideType: MissionGameSide): WeaponryFormItem[] =>
  (version.weaponry || [])
    .filter(w => w.type === sideType)
    .map(w => ({
      name: w.name,
      description: w.description || '',
      count: w.count,
      type: w.type,
    }));

const getLatestMissionVersion = (versions: MissionVersion[]) =>
  versions.reduce((latest, version) =>
    new Date(version.createdAt).getTime() > new Date(latest.createdAt).getTime() ? version : latest,
  );

const getTimeInputValue = (value?: string | null) => {
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

const EMPTY_VERSION: VersionFormData = {
  version: 'v1.0',
  missionId: '',
  attackSideType: '',
  defenseSideType: '',
  attackSideSlots: 0,
  defenseSideSlots: 0,
  minSlotsToPlay: null,
  attackSideName: '',
  defenseSideName: '',
  enableFriendlySide: false,
  friendlySideType: null,
  friendlyTo: null,
  friendlySideName: '',
  friendlySideSlots: null,
  file: null,
  attackScreenshots: [],
  defenseScreenshots: [],
  friendlyScreenshots: [],
  removeAttackScreenshotIds: [],
  removeDefenseScreenshotIds: [],
  removeFriendlyScreenshotIds: [],
  attackWeaponry: [],
  defenseWeaponry: [],
  friendlyWeaponry: [],
  inGameTime: '',
  weather: '',
  changelog: null,
};

/** Дані версії, які форма показує під час редагування або переносить у нову версію. */
const mapVersionToForm = (version: MissionVersion, missionId: string): VersionFormData => ({
  ...EMPTY_VERSION,
  version: version.version,
  missionId,
  attackSideType: version.attackSideType,
  defenseSideType: version.defenseSideType,
  attackSideSlots: version.attackSideSlots,
  defenseSideSlots: version.defenseSideSlots,
  minSlotsToPlay: version.minSlotsToPlay ?? null,
  attackSideName: version.attackSideName,
  defenseSideName: version.defenseSideName,
  enableFriendlySide: Boolean(version.friendlySideType),
  friendlySideType: version.friendlySideType ?? MissionGameSide.GREEN,
  friendlyTo: version.friendlyTo ?? version.attackSideType,
  friendlySideName: version.friendlySideName ?? '',
  friendlySideSlots: version.friendlySideSlots ?? null,
  attackWeaponry: mapWeaponryByType(version, version.attackSideType),
  defenseWeaponry: mapWeaponryByType(version, version.defenseSideType),
  friendlyWeaponry: version.friendlySideType ? mapWeaponryByType(version, version.friendlySideType) : [],
  inGameTime: getTimeInputValue(version.inGameTime),
  weather: version.weather ?? '',
  changelog: version.changelog ?? null,
});

const getInitialValues = (mission: Mission | undefined, editingVersion?: MissionVersion): VersionFormData => {
  if (!mission) return EMPTY_VERSION;
  if (editingVersion) return mapVersionToForm(editingVersion, mission.id);
  if (!mission.missionVersions?.length) return { ...EMPTY_VERSION, missionId: mission.id };

  return {
    ...mapVersionToForm(getLatestMissionVersion(mission.missionVersions), mission.id),
    version: `v${mission.missionVersions.length + 1}.0`,
    changelog: null,
  };
};

type VersionFileFieldProps = {
  value: File | null;
  onChange: (file: File | null) => void;
  /** Назва файлу редагованої версії. */
  currentFileName?: string;
  error?: string;
};

const VersionFileField: FC<VersionFileFieldProps> = ({ value, onChange, currentFileName, error }) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const isEditing = currentFileName !== undefined;

  const hint = !isEditing
    ? `.pbo або .p3d, до ${MAX_UPLOAD_FILE_SIZE_MB} МБ`
    : value
      ? 'Після збереження версія знову чекатиме перевірки.'
      : 'Поточний файл. Якщо замінити його, версія знову чекатиме перевірки.';

  return (
    <Field error={error}>
      <span className="mb-1 block text-[0.9375rem] leading-tight font-semibold">Файл місії</span>
      <div
        className={cn(
          'flex flex-wrap items-center gap-x-4 gap-y-2.5 rounded-xl bg-white/8 px-4 py-3',
          error && 'ring-[1.5px] ring-red-400 ring-inset',
        )}>
        <div className="min-w-0 grow basis-full sm:basis-0">
          <strong className="block text-lg leading-snug font-semibold wrap-anywhere">
            {value?.name || currentFileName || 'Файл не обрано'}
          </strong>
          <span className="block text-[0.9375rem] leading-snug text-zinc-300">{hint}</span>
        </div>
        <Button
          type="button"
          size="md"
          variant={value || isEditing ? 'soft' : 'default'}
          className="grow sm:h-11 sm:grow-0"
          onClick={() => fileRef.current?.click()}>
          {value || isEditing ? 'Замінити' : 'Обрати файл'}
        </Button>
      </div>
      <input
        ref={fileRef}
        type="file"
        hidden
        accept=".pbo,.p3d"
        onChange={event => {
          const file = resolveUploadFileFromInput(event.target.files?.[0], event.currentTarget);
          // Скасоване вікно вибору не прибирає вже обраний файл.
          if (file) onChange(file);
        }}
      />
    </Field>
  );
};

const NO_PHOTOS = { attack: 0, defense: 0, friendly: 0 };

const CreateUpdateMissionVersionModal: FC<{
  state: CreateUpdateMissionVersionState;
  model?: CreateUpdateMissionVersionState;
  onSuccess?: () => void;
}> = observer(({ state: stateProp, model, onSuccess }) => {
  const state = stateProp ?? model!;
  const formRef = useRef<HTMLFormElement>(null);
  const [copyingPhotos, setCopyingPhotos] = useState(NO_PHOTOS);

  const { isOpen, payload } = state.visibility;
  const missionId = payload?.missionId;
  const mission = payload?.mission;
  const editingVersion = payload?.version;
  const savedPhotos = editingVersion ? MissionModel.resolveUniformScreenshots(editingVersion) : null;
  const sideLabels = MissionModel.getMissionSideRoleLabels(mission?.missionObjective);
  const hasPreviousVersion = !editingVersion && Boolean(mission?.missionVersions?.length);
  const editorKey = `mission-version-changelog-${editingVersion?.id ?? 'new'}-${editingVersion?.updatedAt ?? ''}-${isOpen}`;

  const initialValues = useMemo(() => getInitialValues(mission, editingVersion), [mission, editingVersion]);
  const schema = useMemo(() => createVersionSchema(!editingVersion), [editingVersion]);

  const form = useForm<VersionFormData>({
    mode: 'onSubmit',
    resolver: zodResolver(schema) as any,
    defaultValues: EMPTY_VERSION,
  });
  const { errors, isDirty } = form.formState;

  const attackSideType = form.watch('attackSideType');
  const defenseSideType = form.watch('defenseSideType');
  const friendlySideType = form.watch('friendlySideType');
  const attackSideName = form.watch('attackSideName');
  const defenseSideName = form.watch('defenseSideName');
  const enableFriendlySide = form.watch('enableFriendlySide');

  useEffect(() => {
    if (!isOpen || !mission) return;

    form.reset(initialValues);

    if (editingVersion || !mission.missionVersions?.length) return;

    // Фото уніформи нової версії копіюються з попередньої.
    let isCancelled = false;
    const photos = MissionModel.resolveUniformScreenshots(getLatestMissionVersion(mission.missionVersions));
    const copy = (side: VersionSide) =>
      Promise.all(
        photos[side].map((photo, index) =>
          downloadFileFromUrl(photo.url, `${initialValues.version}-${side}-uniform-${index + 1}-${photo.id}.jpg`),
        ),
      );

    setCopyingPhotos({
      attack: photos.attack.length,
      defense: photos.defense.length,
      friendly: photos.friendly.length,
    });

    Promise.all([copy('attack'), copy('defense'), copy('friendly')])
      .then(([attack, defense, friendly]) => {
        if (isCancelled) return;

        form.setValue('attackScreenshots', [...attack, ...form.getValues('attackScreenshots')]);
        form.setValue('defenseScreenshots', [...defense, ...form.getValues('defenseScreenshots')]);
        form.setValue('friendlyScreenshots', [...friendly, ...form.getValues('friendlyScreenshots')]);
      })
      .catch(error => {
        if (isCancelled) return;

        console.error('Failed to copy previous mission version screenshots:', error);
        toast.error('Не вдалося перенести фото уніформи з попередньої версії');
      })
      .finally(() => {
        if (!isCancelled) setCopyingPhotos(NO_PHOTOS);
      });

    return () => {
      isCancelled = true;
      setCopyingPhotos(NO_PHOTOS);
    };
  }, [isOpen, mission, editingVersion, initialValues, form]);

  const changeSideType = (side: VersionSide, type: MissionGameSide) => {
    const fields = SIDE_FIELDS[side];
    const previousType = form.getValues(fields.type);
    const options = { shouldDirty: true, shouldValidate: form.formState.isSubmitted };

    form.setValue(fields.type, type, options);
    form.setValue(
      fields.weaponry,
      form.getValues(fields.weaponry).map(item => ({ ...item, type })),
      { shouldDirty: true },
    );

    if (side === 'friendly' || !form.getValues('enableFriendlySide')) return;

    const friendlyTo = form.getValues('friendlyTo');
    if (!friendlyTo || friendlyTo === previousType) form.setValue('friendlyTo', type, options);
  };

  const toggleFriendlySide = () => {
    const isEnabled = !enableFriendlySide;
    const options = { shouldDirty: true };

    form.setValue('enableFriendlySide', isEnabled, options);
    form.clearErrors(['friendlySideType', 'friendlyTo', 'friendlySideName', 'friendlySideSlots', 'friendlyWeaponry']);

    if (isEnabled) {
      const freeType = SIDE_TYPES.find(type => type !== attackSideType && type !== defenseSideType);

      form.setValue('friendlySideType', freeType ?? MissionGameSide.GREEN, options);
      form.setValue('friendlyTo', attackSideType || defenseSideType || null, options);
      return;
    }

    form.setValue('friendlySideName', '', options);
    form.setValue('friendlySideSlots', null, options);
    form.setValue('friendlyWeaponry', [], options);
    form.setValue('friendlyScreenshots', [], options);
    form.setValue('removeFriendlyScreenshotIds', [], options);
  };

  const handleSubmit = async (data: VersionFormData) => {
    try {
      await state.save(data, onSuccess);
    } catch (error) {
      if (isAxiosError(error) && error.response?.data?.message === 'Mission file name already exists') {
        form.setError('file', { message: 'Файл з такою назвою вже існує. Змініть назву.' });
        scrollToFirstError(formRef.current);
      }
    }
  };

  // Заповнену форму не закриває випадкове натискання повз вікно чи Escape.
  const preventLoss = (event: Event) => {
    if (isDirty) event.preventDefault();
  };

  if (!missionId || !mission) return null;

  const sideProps = (side: VersionSide) => ({
    form,
    side,
    savedPhotos: savedPhotos?.[side] ?? [],
    copyingPhotos: copyingPhotos[side],
    onTypeChange: (type: MissionGameSide) => changeSideType(side, type),
  });

  return (
    <Drawer open={isOpen} onOpenChange={state.visibility.switch}>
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
            <DrawerTitle>{editingVersion ? 'Редагувати версію' : 'Нова версія'}</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>
            {hasPreviousVersion && <DialogLead>Дані взято з попередньої версії. Змініть те, що оновилося.</DialogLead>}

            <Controller
              control={form.control}
              name="file"
              render={({ field }) => (
                <VersionFileField
                  value={field.value}
                  onChange={field.onChange}
                  currentFileName={
                    editingVersion && (editingVersion.file?.filename || editingVersion.file?.name || 'Файл місії')
                  }
                  error={errors.file?.message}
                />
              )}
            />

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              <Controller
                control={form.control}
                name="version"
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Версія"
                    placeholder="v1.0"
                    autoComplete="off"
                    error={errors.version?.message}
                  />
                )}
              />
              <Controller
                control={form.control}
                name="inGameTime"
                render={({ field }) => <Input {...field} type="time" label="Ігровий час" value={field.value || ''} />}
              />
              <div className="col-span-2 sm:col-span-1">
                <Controller
                  control={form.control}
                  name="weather"
                  render={({ field }) => (
                    <Input {...field} label="Погода" value={field.value || ''} placeholder="Дощ, туман, ясно" />
                  )}
                />
              </div>
            </div>

            {mission.missionType === MissionType.mini && (
              <Controller
                control={form.control}
                name="minSlotsToPlay"
                render={({ field }) => (
                  <NumericInput
                    label={
                      <>
                        Мінімум слотів для гри
                        <Optional />
                      </>
                    }
                    value={field.value ?? ''}
                    onChange={event => field.onChange(parseInt(event.target.value, 10) || null)}
                    error={errors.minSlotsToPlay?.message}
                  />
                )}
              />
            )}

            <Controller
              control={form.control}
              name="changelog"
              render={({ field }) => (
                <Field
                  label={
                    <>
                      Список змін
                      <Optional />
                    </>
                  }>
                  <MessageEditor
                    key={editorKey}
                    initialState={initialValues.changelog}
                    placeholder="Що змінилося в цій версії"
                    maxCharacters={2000}
                    showSubmit={false}
                    textFormattingOnly
                    allowLists
                    onChange={({ text, lexicalState }) => field.onChange(text ? lexicalState : null)}
                  />
                </Field>
              )}
            />

            <div className="mt-1.5 grid gap-3 md:grid-cols-2 md:gap-4">
              <VersionSideFields
                {...sideProps('attack')}
                title={sideLabels.attackTitle}
                usedTypes={[defenseSideType, enableFriendlySide ? friendlySideType : null]}
              />
              <VersionSideFields
                {...sideProps('defense')}
                title={sideLabels.defenseTitle}
                usedTypes={[attackSideType, enableFriendlySide ? friendlySideType : null]}
              />
            </div>

            {enableFriendlySide && (
              <VersionSideFields
                {...sideProps('friendly')}
                title="Союзна фракція"
                usedTypes={[attackSideType, defenseSideType]}
                allies={[
                  { type: attackSideType, name: attackSideName.trim() || sideLabels.attackTitle },
                  { type: defenseSideType, name: defenseSideName.trim() || sideLabels.defenseTitle },
                ]}
              />
            )}
            <Button type="button" variant="soft" size="md" className="w-full" onClick={toggleFriendlySide}>
              {enableFriendlySide ? 'Прибрати союзну фракцію' : 'Додати союзну фракцію'}
            </Button>

            {editingVersion && (
              <DialogNote>Якщо додати або прибрати фото уніформи, версія теж знову чекатиме перевірки.</DialogNote>
            )}
          </DrawerBody>

          <DrawerFooter>
            <Button type="button" variant="soft" onClick={state.visibility.close}>
              Скасувати
            </Button>
            <SubmitButton type="submit" isLoading={state.loader.isLoading} disabled={copyingPhotos !== NO_PHOTOS}>
              {editingVersion ? 'Зберегти зміни' : 'Створити версію'}
            </SubmitButton>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
});

export { CreateUpdateMissionVersionModal };
