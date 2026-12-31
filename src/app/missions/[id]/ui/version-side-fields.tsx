'use client';

import { FC, useEffect, useRef, useState } from 'react';
import { XIcon } from 'lucide-react';
import { Controller, UseFormReturn } from 'react-hook-form';

import { MissionGameSide } from '@/shared/sdk/types';
import { Input, NumericInput } from '@/shared/ui/atoms/input';
import { Segment } from '@/shared/ui/atoms/segment';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { IMAGE_FILE_ACCEPT } from '@/shared/utils/attachment-file-types';
import { cn } from '@/shared/utils/cn';
import { notifyOversizedUploadFiles, rejectOversizedUploadFiles } from '@/shared/utils/file';
import { VersionFormData } from '../state/create-update-version.state';
import { WeaponryFieldList } from './weaponry-field-list';

export type VersionSide = 'attack' | 'defense' | 'friendly';

/** Поля форми, які належать кожній стороні. */
export const SIDE_FIELDS = {
  attack: {
    type: 'attackSideType',
    name: 'attackSideName',
    slots: 'attackSideSlots',
    weaponry: 'attackWeaponry',
    photos: 'attackScreenshots',
    removedPhotoIds: 'removeAttackScreenshotIds',
  },
  defense: {
    type: 'defenseSideType',
    name: 'defenseSideName',
    slots: 'defenseSideSlots',
    weaponry: 'defenseWeaponry',
    photos: 'defenseScreenshots',
    removedPhotoIds: 'removeDefenseScreenshotIds',
  },
  friendly: {
    type: 'friendlySideType',
    name: 'friendlySideName',
    slots: 'friendlySideSlots',
    weaponry: 'friendlyWeaponry',
    photos: 'friendlyScreenshots',
    removedPhotoIds: 'removeFriendlyScreenshotIds',
  },
} as const;

export const SIDE_TYPES = [MissionGameSide.BLUE, MissionGameSide.RED, MissionGameSide.GREEN];

const SIDE_LOOK: Record<MissionGameSide, { label: string; card: string; title: string; dot: string; active: string }> =
  {
    [MissionGameSide.BLUE]: {
      label: 'Синя',
      card: 'from-blue-500/24 to-blue-500/8',
      title: 'text-blue-300',
      dot: 'bg-blue-500',
      active: 'bg-blue-500/40',
    },
    [MissionGameSide.RED]: {
      label: 'Червона',
      card: 'from-red-500/24 to-red-500/8',
      title: 'text-red-300',
      dot: 'bg-red-500',
      active: 'bg-red-500/40',
    },
    [MissionGameSide.GREEN]: {
      label: 'Зелена',
      card: 'from-green-500/24 to-green-500/8',
      title: 'text-green-300',
      dot: 'bg-green-500',
      active: 'bg-green-500/40',
    },
  };

type Photo = { id: string; url: string };

const PHOTO_CLASS_NAME = 'size-21 shrink-0 rounded-[10px]';

const PhotoTile: FC<{ url: string | null; index: number; onRemove: () => void }> = ({ url, index, onRemove }) => (
  <li className={cn(PHOTO_CLASS_NAME, 'relative bg-black/40')}>
    {url && (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Відкрити фото ${index + 1}`}
        className={cn(FOCUS_RING_CLASS_NAME, 'block size-full rounded-[10px]')}>
        <img src={url} alt={`Уніформа ${index + 1}`} className="size-full rounded-[10px] object-cover" />
      </a>
    )}
    <button
      type="button"
      aria-label={`Прибрати фото ${index + 1}`}
      className={cn(
        FOCUS_RING_CLASS_NAME,
        'absolute top-0 right-0 grid size-10 cursor-pointer place-items-center rounded-tr-[10px] rounded-bl-[10px] bg-black/80 transition-colors hover:bg-red-700 sm:size-9',
      )}
      onClick={onRemove}>
      <XIcon className="size-4" />
    </button>
  </li>
);

const LocalPhotoTile: FC<{ file: File; index: number; onRemove: () => void }> = ({ file, ...props }) => {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return <PhotoTile url={url} {...props} />;
};

type VersionSideFieldsProps = {
  form: UseFormReturn<VersionFormData>;
  side: VersionSide;
  title: string;
  /** Кольори інших сторін: їх обрати не можна. */
  usedTypes: Array<MissionGameSide | '' | null>;
  onTypeChange: (type: MissionGameSide) => void;
  /** Збережені фото уніформи редагованої версії. */
  savedPhotos: Photo[];
  /** Скільки фото ще копіюється з попередньої версії. */
  copyingPhotos: number;
  /** Кому допомагає союзна фракція. */
  allies?: { type: MissionGameSide | '' | null; name: string }[];
};

/** Одна сторона версії: колір, назва, слоти, озброєння та фото уніформи. */
export const VersionSideFields: FC<VersionSideFieldsProps> = ({
  form,
  side,
  title,
  usedTypes,
  onTypeChange,
  savedPhotos,
  copyingPhotos,
  allies,
}) => {
  const photosRef = useRef<HTMLInputElement>(null);
  const fields = SIDE_FIELDS[side];
  const { errors } = form.formState;

  const type = form.watch(fields.type);
  const photos = form.watch(fields.photos);
  const removedPhotoIds = form.watch(fields.removedPhotoIds);
  const visibleSavedPhotos = savedPhotos.filter(photo => !removedPhotoIds.includes(photo.id));
  const look = type ? SIDE_LOOK[type] : null;

  const addPhotos = (input: HTMLInputElement) => {
    const { accepted, rejected } = rejectOversizedUploadFiles(Array.from(input.files || []));
    notifyOversizedUploadFiles(rejected);

    if (accepted.length) {
      form.setValue(fields.photos, [...form.getValues(fields.photos), ...accepted], { shouldDirty: true });
    }

    input.value = '';
  };

  return (
    <section
      aria-label={title}
      className={cn(
        'flex min-w-0 flex-col gap-3.5 rounded-2xl bg-linear-to-b px-3 py-3.5 sm:px-4.5 sm:pt-4 sm:pb-4.5',
        look ? look.card : 'from-zinc-500/24 to-zinc-500/8',
      )}>
      <h3 className={cn('text-xl leading-tight font-bold wrap-anywhere', look?.title)}>{title}</h3>

      <Segment
        label="Колір сторони"
        value={type}
        onChange={onTypeChange}
        error={errors[fields.type]?.message}
        options={SIDE_TYPES.map(value => {
          const isUsed = value !== type && usedTypes.includes(value);

          return {
            value,
            disabled: isUsed,
            title: isUsed ? 'Цей колір уже має інша сторона' : undefined,
            activeClassName: SIDE_LOOK[value].active,
            label: (
              <>
                <i aria-hidden className={cn('size-2.25 shrink-0 rounded-full', SIDE_LOOK[value].dot)} />
                {SIDE_LOOK[value].label}
              </>
            ),
          };
        })}
      />

      {allies && (
        <Controller
          control={form.control}
          name="friendlyTo"
          render={({ field }) => (
            <Segment
              label="Союзник до"
              value={field.value}
              onChange={field.onChange}
              error={errors.friendlyTo?.message}
              options={allies.map((ally, index) => ({
                value: ally.type || (`empty-${index}` as MissionGameSide),
                label: ally.name,
                disabled: !ally.type,
                title: ally.type ? undefined : 'Спершу оберіть колір цієї сторони',
              }))}
            />
          )}
        />
      )}

      <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-3">
        <Controller
          control={form.control}
          name={fields.name}
          render={({ field }) => (
            <Input
              {...field}
              value={field.value ?? ''}
              autoComplete="off"
              label="Назва"
              error={errors[fields.name]?.message}
            />
          )}
        />
        <Controller
          control={form.control}
          name={fields.slots}
          render={({ field }) => (
            <NumericInput
              {...field}
              value={field.value || ''}
              autoComplete="off"
              label="Слоти"
              error={errors[fields.slots]?.message}
              onChange={event => field.onChange(parseInt(event.target.value, 10) || (side === 'friendly' ? null : 0))}
            />
          )}
        />
      </div>

      <WeaponryFieldList form={form} name={fields.weaponry} sideType={type} />

      <div>
        <h4 className="mb-2 text-base font-semibold">Фото уніформи</h4>
        <ul className="flex flex-wrap gap-2">
          {visibleSavedPhotos.map((photo, index) => (
            <PhotoTile
              key={photo.id}
              url={photo.url}
              index={index}
              onRemove={() =>
                form.setValue(fields.removedPhotoIds, [...form.getValues(fields.removedPhotoIds), photo.id], {
                  shouldDirty: true,
                })
              }
            />
          ))}
          {photos.map((file, index) => (
            <LocalPhotoTile
              key={`${file.name}-${file.size}-${index}`}
              file={file}
              index={visibleSavedPhotos.length + index}
              onRemove={() =>
                form.setValue(
                  fields.photos,
                  form.getValues(fields.photos).filter((_, photoIndex) => photoIndex !== index),
                  { shouldDirty: true },
                )
              }
            />
          ))}
          {Array.from({ length: copyingPhotos }, (_, index) => (
            <li
              key={`copying-${index}`}
              aria-hidden
              className={cn(PHOTO_CLASS_NAME, 'animate-pulse bg-white/10 motion-reduce:animate-none')}
            />
          ))}
          <li className={PHOTO_CLASS_NAME}>
            <button
              type="button"
              className={cn(
                FOCUS_RING_CLASS_NAME,
                'size-full cursor-pointer rounded-[10px] bg-white/8 p-1 text-[0.9375rem] leading-tight text-zinc-300 transition-colors hover:bg-white/14 hover:text-white',
              )}
              onClick={() => photosRef.current?.click()}>
              Додати фото
            </button>
          </li>
        </ul>
        <input
          ref={photosRef}
          type="file"
          multiple
          hidden
          accept={IMAGE_FILE_ACCEPT}
          onChange={event => addPhotos(event.currentTarget)}
        />
      </div>
    </section>
  );
};
