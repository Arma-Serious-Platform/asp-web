'use client';

import { FC, useCallback, useEffect, useRef, useState } from 'react';
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { zodResolver } from '@hookform/resolvers/zod';
import { observer } from 'mobx-react-lite';
import { Controller, Resolver, useFieldArray, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

import { mapUsersToSelectOptions } from '@/entities/user/ui/user-select-options';
import { UserModel } from '@/entities/user/user.model';
import { scrollToFirstError } from '@/shared/lib/scroll-to-error';
import { missionsApi, weekendsApi } from '@/shared/sdk';
import { CreateGameDto, CreateWeekendDto, MissionVersion, Weekend } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { Optional } from '@/shared/ui/atoms/field';
import { Input } from '@/shared/ui/atoms/input';
import { SwitchRow } from '@/shared/ui/atoms/switch';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle } from '@/shared/ui/organisms/drawer';
import { FormFooter } from '@/shared/ui/organisms/form-footer';
import { getDefaultGameDateByIndex, getDefaultWeekendAnnouncementName } from '@/shared/utils/date';
import { AnnounceDialog } from '../../ui/announce-dialog';
import { manageWeekendState, ManageWeekendState } from '../state/manage-weekends.state';
import { sortVersionsByDate, WeekendFormValues, WeekendGameFields } from './weekend-game-fields';

const defaultGame: CreateGameDto = {
  date: '',
  position: 0,
  missionId: '',
  missionVersionId: '',
  attackSideId: '',
  defenseSideId: '',
  adminId: null,
  attackHqSquadId: '',
  defenseHqSquadId: '',
};

const gameSchema = z
  .object({
    id: z.string().optional(),
    date: z.string().min(1, 'Оберіть дату'),
    position: z.number().min(0),
    missionId: z.string().min(1, 'Оберіть місію'),
    missionVersionId: z.string().min(1, 'Оберіть версію'),
    attackSideId: z.string().min(1, 'Оберіть сторону'),
    defenseSideId: z.string().min(1, 'Оберіть сторону'),
    adminId: z.string().nullable(),
    attackHqSquadId: z.string().min(1, 'Оберіть загін'),
    defenseHqSquadId: z.string().min(1, 'Оберіть загін'),
  })
  .refine(data => !data.defenseSideId || !data.attackSideId || data.defenseSideId !== data.attackSideId, {
    message: 'Сторона оборони не може співпадати зі стороною атаки',
    path: ['defenseSideId'],
  });

const schema = z.object({
  name: z.string().min(1, 'Вкажіть назву'),
  description: z.string().optional(),
  published: z.boolean().optional(),
  publishedAt: z.string().nullable(),
  games: z.array(gameSchema).min(1, 'Додайте щонайменше одну гру'),
});

const DEFAULT_CREATE_GAMES_COUNT = 4;

const emptyWeekendFormValues = (): WeekendFormValues => ({
  name: getDefaultWeekendAnnouncementName(),
  description: '',
  published: false,
  publishedAt: '',
  games: Array.from({ length: DEFAULT_CREATE_GAMES_COUNT }, (_, index) => ({
    ...defaultGame,
    position: index,
    date: getDefaultGameDateByIndex(index),
  })),
});

const mapWeekendGamesToForm = (games: Weekend['games'], reverseSides: boolean): WeekendFormValues['games'] => {
  const list = games ?? [];
  if (!list.length) return [{ ...defaultGame, date: getDefaultGameDateByIndex(0) }];

  return [...list]
    .sort((a, b) => a.position - b.position)
    .map((g, index) => ({
      ...(reverseSides ? {} : { id: g.id }),
      date: reverseSides ? getDefaultGameDateByIndex(index) || g.date : g.date,
      position: g.position,
      missionId: g.missionId,
      missionVersionId: g.missionVersionId,
      attackSideId: reverseSides ? g.defenseSideId : g.attackSideId,
      defenseSideId: reverseSides ? g.attackSideId : g.defenseSideId,
      adminId: g.adminId ?? null,
      attackHqSquadId: (reverseSides ? g.defenseHqSquadId : g.attackHqSquadId) ?? '',
      defenseHqSquadId: (reverseSides ? g.attackHqSquadId : g.defenseHqSquadId) ?? '',
    }));
};

const ManageWeekendModal: FC<{
  state?: ManageWeekendState;
  onCreateSuccess?: (weekend: Weekend) => void;
  onUpdateSuccess?: (weekend: Weekend) => void;
  onDeleteSuccess?: (weekend: Weekend) => void;
}> = observer(({ state = manageWeekendState, onCreateSuccess, onUpdateSuccess, onDeleteSuccess }) => {
  const [missionVersionsCache, setMissionVersionsCache] = useState<Record<string, MissionVersion[]>>({});
  const formRef = useRef<HTMLFormElement>(null);

  const form = useForm<WeekendFormValues>({
    resolver: zodResolver(schema) as Resolver<WeekendFormValues>,
    defaultValues: emptyWeekendFormValues(),
  });

  const { isDirty } = form.formState;

  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: 'games',
    keyName: '_fieldId',
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = fields.findIndex(field => field._fieldId === active.id);
      const newIndex = fields.findIndex(field => field._fieldId === over.id);
      move(oldIndex, newIndex);
    }
  };

  const fetchMissionVersions = useCallback(async (missionId: string) => {
    if (!missionId) return [];

    try {
      const { data } = await missionsApi.findMissionById(missionId);
      const versions = data?.missionVersions ?? [];
      setMissionVersionsCache(prev => ({ ...prev, [missionId]: versions }));
      return versions;
    } catch {
      setMissionVersionsCache(prev => ({ ...prev, [missionId]: [] }));
      return [];
    }
  }, []);

  const isEdit = state.modal.payload?.mode === 'manage' && Boolean(state.modal.payload?.weekend?.id);

  const onSubmit = async (data: WeekendFormValues) => {
    const weekendId = state.modal.payload?.weekend?.id;

    if (isEdit && weekendId) {
      try {
        state.loader.start();

        const originalGames = state.modal.payload?.weekend?.games ?? [];
        const currentIds = data.games.filter(g => g.id).map(g => g.id as string);
        const toDelete = originalGames.filter(g => !currentIds.includes(g.id));

        // Sync games before updateWeekend so publish announcements see the new lineup
        // Position is based on the index in the data.games array (which reflects drag-and-drop order)
        for (let index = 0; index < data.games.length; index++) {
          const g = data.games[index];

          if (g.id) {
            // Update existing game
            await weekendsApi.updateGame(weekendId, g.id, {
              date: g.date,
              position: index,
              missionId: g.missionId,
              missionVersionId: g.missionVersionId,
              attackSideId: g.attackSideId,
              defenseSideId: g.defenseSideId,
              adminId: g.adminId ?? null,
              attackHqSquadId: g.attackHqSquadId || null,
              defenseHqSquadId: g.defenseHqSquadId || null,
            });
          } else {
            // Create new game
            await weekendsApi.createGame(weekendId, {
              date: g.date,
              position: index,
              missionId: g.missionId,
              missionVersionId: g.missionVersionId,
              attackSideId: g.attackSideId,
              defenseSideId: g.defenseSideId,
              adminId: g.adminId ?? null,
              attackHqSquadId: g.attackHqSquadId || null,
              defenseHqSquadId: g.defenseHqSquadId || null,
            });
          }
        }

        // Delete removed games
        for (const g of toDelete) {
          await weekendsApi.deleteGame(weekendId, g.id);
        }

        await weekendsApi.updateWeekend(weekendId, {
          name: data.name,
          description: data.description,
          published: data.published,
          publishedAt: data.publishedAt || null,
        });

        toast.success('Анонс успішно оновлений');
        state.modal.close();
        onUpdateSuccess?.(await weekendsApi.findWeekendById(weekendId).then(r => r.data));
      } catch {
        toast.error('Не вдалося оновити анонс');
      } finally {
        state.loader.stop();
      }
    } else {
      const createDto: CreateWeekendDto = {
        name: data.name,
        description: data.description,
        games: data.games.map((g, index) => ({
          date: g.date,
          position: index,
          missionId: g.missionId,
          missionVersionId: g.missionVersionId,
          attackSideId: g.attackSideId,
          defenseSideId: g.defenseSideId,
          adminId: g.adminId ?? null,
          attackHqSquadId: g.attackHqSquadId || null,
          defenseHqSquadId: g.defenseHqSquadId || null,
        })),
        published: data.published,
        publishedAt: data.publishedAt || null,
      };
      state.createWeekend(createDto, onCreateSuccess);
    }
  };

  useEffect(() => {
    if (state.modal.isOpen) {
      state.init();
      const weekend = state.modal.payload?.weekend;
      const mode = state.modal.payload?.mode;

      if (weekend && (mode === 'manage' || mode === 'reverse')) {
        const reverseSides = mode === 'reverse';
        const games = mapWeekendGamesToForm(weekend.games, reverseSides);
        games.forEach(g => g.missionId && fetchMissionVersions(g.missionId));
        form.reset({
          name: reverseSides ? getDefaultWeekendAnnouncementName() : (weekend.name ?? ''),
          description: weekend.description ?? '',
          published: reverseSides ? false : (weekend.published ?? false),
          publishedAt: reverseSides ? '' : weekend.publishedAt ? weekend.publishedAt.slice(0, 16) : '',
          games,
        });
      } else {
        form.reset(emptyWeekendFormValues());
      }
    } else {
      form.reset(emptyWeekendFormValues());
      state.modal.clearPayload();
    }
  }, [state.modal.isOpen, state.modal.payload?.weekend, state.modal.payload?.mode]);

  const { isOpen, payload } = state.modal;
  const { isLoading } = state.loader;
  const isLoadingOptions =
    state.missions.pagination.preloader.isLoading ||
    state.sides.pagination.preloader.isLoading ||
    state.squads.pagination.preloader.isLoading ||
    state.users.pagination.preloader.isLoading;

  // Читаємо стан тут, а не в полях гри: інакше вони не оновляться, коли списки завантажаться.
  const missionOptions = state.missions.options;
  const squads = state.squads.pagination.data;
  const sideOptions = state.sides.options.filter(side => side.label !== 'Unassigned');
  const adminOptions = mapUsersToSelectOptions(
    state.users.pagination.data.filter(user => UserModel.canAdminMission(user.data)),
  );

  const getMissionVersions = (missionId: string) => sortVersionsByDate(missionVersionsCache[missionId] ?? []);

  const getSquadOptions = (sideId: string) =>
    squads
      .filter(squad => squad.data.sideId === sideId || squad.data.side?.id === sideId)
      .map(squad => ({ label: squad.data.tag, value: squad.id }));

  /** Заповнену форму випадково закрити не можна, лише кнопкою. */
  const preventLoss = (event: Event) => {
    if (isDirty) event.preventDefault();
  };

  const weekendName = <b className="font-semibold text-white">«{payload?.weekend?.name || 'без назви'}»</b>;

  return (
    <>
      <Drawer
        open={isOpen && payload?.mode !== 'delete' && payload?.mode !== 'announce'}
        onOpenChange={state.modal.switch}>
        <DrawerContent
          aria-describedby={undefined}
          className="max-w-230"
          onInteractOutside={preventLoss}
          onEscapeKeyDown={preventLoss}>
          <form
            ref={formRef}
            noValidate
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={form.handleSubmit(onSubmit, () => scrollToFirstError(formRef.current))}>
            <DrawerHeader>
              <DrawerTitle>{isEdit ? 'Редагувати анонс' : 'Створити анонс'}</DrawerTitle>
            </DrawerHeader>

            <DrawerBody>
              <div className="grid items-start gap-x-6 gap-y-3.5 sm:grid-cols-2">
                <Controller
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <Input
                      {...field}
                      autoFocus
                      autoComplete="off"
                      placeholder={getDefaultWeekendAnnouncementName()}
                      label="Назва"
                      error={form.formState.errors.name?.message}
                    />
                  )}
                />
                <Controller
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <Input
                      {...field}
                      autoComplete="off"
                      placeholder="Було оновлення збірки…"
                      label={
                        <>
                          Опис
                          <Optional />
                        </>
                      }
                    />
                  )}
                />
              </div>
              <Controller
                control={form.control}
                name="published"
                render={({ field }) => (
                  <SwitchRow
                    title="Опубліковано"
                    hint="Анонс бачать усі гравці"
                    checked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />

              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[1.1875rem] leading-tight font-bold">Ігри</h3>
                <Button
                  type="button"
                  size="md"
                  variant="soft"
                  onClick={() =>
                    append({ ...defaultGame, date: isEdit ? '' : getDefaultGameDateByIndex(fields.length) })
                  }>
                  Додати гру
                </Button>
              </div>
              {form.formState.errors.games?.message && (
                <p role="alert" className="text-[0.9375rem] font-semibold text-red-300">
                  {form.formState.errors.games.message}
                </p>
              )}
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={fields.map(field => field._fieldId)} strategy={verticalListSortingStrategy}>
                  <div className="flex flex-col gap-3">
                    {fields.map((field, index) => (
                      <WeekendGameFields
                        key={field._fieldId}
                        id={field._fieldId}
                        index={index}
                        form={form}
                        missionOptions={missionOptions}
                        sideOptions={sideOptions}
                        adminOptions={adminOptions}
                        isLoadingOptions={isLoadingOptions}
                        getMissionVersions={getMissionVersions}
                        fetchMissionVersions={fetchMissionVersions}
                        getSquadOptions={getSquadOptions}
                        onRemove={() => remove(index)}
                        canRemove={fields.length > 1}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </DrawerBody>

            <FormFooter
              submitLabel={isEdit ? 'Зберегти' : 'Створити'}
              isLoading={isLoading}
              onCancel={state.modal.close}
            />
          </form>
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={isOpen && payload?.mode === 'delete'}
        onOpenChange={state.modal.switch}
        title="Видалити анонс?"
        confirmLabel="Видалити"
        danger
        isLoading={isLoading}
        onConfirm={() => void state.deleteWeekend(payload?.weekend?.id ?? '', onDeleteSuccess)}>
        <DialogLead>Анонс {weekendName} зникне разом з усіма іграми. Цю дію не можна скасувати.</DialogLead>
      </ConfirmDialog>

      <AnnounceDialog
        open={isOpen && payload?.mode === 'announce'}
        onOpenChange={state.modal.switch}
        isLoading={isLoading}
        onSend={channels => {
          if (payload?.weekend?.id) void state.announceWeekend(payload.weekend.id, channels);
        }}>
        Анонс {weekendName} надійде у вибрані канали.
      </AnnounceDialog>
    </>
  );
});

export { ManageWeekendModal };
