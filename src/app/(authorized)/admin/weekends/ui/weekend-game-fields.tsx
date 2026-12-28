import { FC } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import dayjs from 'dayjs';
import { GripVerticalIcon, XIcon } from 'lucide-react';
import { Controller, UseFormReturn } from 'react-hook-form';

import { MissionModel } from '@/entities/mission/mission.model';
import { CreateGameDto, MissionVersion } from '@/shared/sdk/types';
import { Optional } from '@/shared/ui/atoms/field';
import { DateInput } from '@/shared/ui/atoms/input';
import { Select, SelectOption } from '@/shared/ui/atoms/select';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

export type WeekendFormValues = {
  name: string;
  description?: string;
  published: boolean;
  publishedAt: string;
  games: (CreateGameDto & { id?: string })[];
};

type WeekendGameFieldsProps = {
  id: string;
  index: number;
  form: UseFormReturn<WeekendFormValues>;
  missionOptions: SelectOption[];
  sideOptions: SelectOption[];
  adminOptions: SelectOption[];
  isLoadingOptions: boolean;
  /** Версії місії від нової до старої. */
  getMissionVersions: (missionId: string) => MissionVersion[];
  fetchMissionVersions: (missionId: string) => Promise<MissionVersion[]>;
  getSquadOptions: (sideId: string) => SelectOption[];
  onRemove: () => void;
  canRemove: boolean;
};

export const sortVersionsByDate = (versions: MissionVersion[]) =>
  [...versions].sort((a, b) => dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf());

const ICON_BUTTON_CLASS_NAME = cn(
  FOCUS_RING_CLASS_NAME,
  'grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-zinc-300 transition-colors hover:text-white disabled:pointer-events-none disabled:opacity-45',
);

/** Одна гра анонсу. Порядок ігор змінюється перетягуванням. */
export const WeekendGameFields: FC<WeekendGameFieldsProps> = ({
  id,
  index,
  form,
  missionOptions,
  sideOptions,
  adminOptions,
  isLoadingOptions,
  getMissionVersions,
  fetchMissionVersions,
  getSquadOptions,
  onRemove,
  canRemove,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const { missionId, missionVersionId } = form.watch(`games.${index}`);
  const errors = form.formState.errors.games?.[index];

  const versions = getMissionVersions(missionId);
  const sideLabels = MissionModel.getMissionVersionSideAssignmentLabels(
    versions.find(version => version.id === missionVersionId),
  );

  const handleMissionChange = async (value: string) => {
    form.setValue(`games.${index}.missionId`, value, { shouldDirty: true });
    form.setValue(`games.${index}.missionVersionId`, '');
    if (form.formState.isSubmitted) void form.trigger(`games.${index}.missionId`);

    const [latestVersion] = sortVersionsByDate(await fetchMissionVersions(value));

    // Поки версії завантажувались, могли обрати іншу місію.
    if (!latestVersion || form.getValues(`games.${index}.missionId`) !== value) return;

    form.setValue(`games.${index}.missionVersionId`, latestVersion.id, {
      shouldValidate: form.formState.isSubmitted,
    });
  };

  const renderSide = (role: 'attack' | 'defense') => (
    <Controller
      control={form.control}
      name={`games.${index}.${role}SideId`}
      render={({ field }) => (
        <Select
          required
          label={sideLabels[role]}
          placeholder="Оберіть сторону"
          options={sideOptions}
          isLoading={isLoadingOptions}
          value={field.value || null}
          onChange={value => {
            field.onChange(value ?? '');
            form.setValue(`games.${index}.${role}HqSquadId`, '');
          }}
          error={errors?.[`${role}SideId`]?.message}
        />
      )}
    />
  );

  const renderHqSquad = (role: 'attack' | 'defense') => {
    const sideId = form.watch(`games.${index}.${role}SideId`);

    return (
      <Controller
        control={form.control}
        name={`games.${index}.${role}HqSquadId`}
        render={({ field }) => (
          <Select
            required
            localSearch
            label={`Штабний загін (${sideLabels[role]})`}
            placeholder={sideId ? 'Оберіть загін' : 'Спершу оберіть сторону'}
            options={getSquadOptions(sideId)}
            isLoading={isLoadingOptions}
            value={field.value || null}
            disabled={!sideId}
            onChange={value => field.onChange(value ?? '')}
            error={errors?.[`${role}HqSquadId`]?.message}
          />
        )}
      />
    );
  };

  return (
    <section
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      aria-label={`Гра ${index + 1}`}
      className={cn('rounded-2xl bg-white/5 p-3 pb-4 sm:px-4', isDragging && 'relative z-10 opacity-60')}>
      <div className="mb-2 flex items-center gap-1">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Перемістити гру ${index + 1}`}
          title="Перетягніть, щоб змінити порядок"
          className={cn(ICON_BUTTON_CLASS_NAME, '-ml-2 w-9 cursor-grab touch-none active:cursor-grabbing')}>
          <GripVerticalIcon className="size-5" />
        </button>
        <h3 className="flex-1 text-[1.1875rem] leading-tight font-bold">Гра {index + 1}</h3>
        <button
          type="button"
          aria-label={`Прибрати гру ${index + 1}`}
          title={canRemove ? 'Прибрати гру' : 'Єдину гру прибрати не можна'}
          className={cn(ICON_BUTTON_CLASS_NAME, '-mr-2 hover:bg-red-600/30')}
          onClick={onRemove}
          disabled={!canRemove}>
          <XIcon className="size-5" />
        </button>
      </div>

      <div className="grid items-start gap-x-5 gap-y-3 sm:grid-cols-2">
        <Controller
          control={form.control}
          name={`games.${index}.date`}
          render={({ field }) => <DateInput {...field} mode="date" label="Дата" error={errors?.date?.message} />}
        />
        <Controller
          control={form.control}
          name={`games.${index}.adminId`}
          render={({ field }) => (
            <Select
              localSearch
              title="Ігровий адміністратор"
              label={
                <>
                  Ігровий адміністратор
                  <Optional />
                </>
              }
              clearLabel="Не обрано"
              options={adminOptions}
              isLoading={isLoadingOptions}
              value={field.value || null}
              onChange={value => field.onChange(value || null)}
            />
          )}
        />
        <Controller
          control={form.control}
          name={`games.${index}.missionId`}
          render={({ field }) => (
            <Select
              required
              localSearch
              label="Місія"
              placeholder="Оберіть місію"
              options={missionOptions}
              isLoading={isLoadingOptions}
              value={field.value || null}
              onChange={value => value && void handleMissionChange(value)}
              error={errors?.missionId?.message}
            />
          )}
        />
        <Controller
          control={form.control}
          name={`games.${index}.missionVersionId`}
          render={({ field }) => (
            <Select
              required
              label="Версія місії"
              placeholder={missionId ? 'Оберіть версію' : 'Спершу оберіть місію'}
              options={versions.map(version => ({ label: version.version, value: version.id }))}
              value={field.value || null}
              disabled={!missionId}
              onChange={value => field.onChange(value ?? '')}
              error={errors?.missionVersionId?.message}
            />
          )}
        />
        {renderSide('attack')}
        {renderSide('defense')}
        {renderHqSquad('attack')}
        {renderHqSquad('defense')}
      </div>
    </section>
  );
};
