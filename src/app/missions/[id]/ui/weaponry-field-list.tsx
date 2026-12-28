'use client';

import { FC } from 'react';
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVerticalIcon, MinusIcon, PlusIcon, XIcon } from 'lucide-react';
import { Controller, useFieldArray, UseFormReturn } from 'react-hook-form';

import { MissionGameSide } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { Input, NumericInput } from '@/shared/ui/atoms/input';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { VersionFormData } from '../state/create-update-version.state';

type WeaponryFieldName = 'attackWeaponry' | 'defenseWeaponry' | 'friendlyWeaponry';

type SortableWeaponryItemProps = {
  id: string;
  index: number;
  form: UseFormReturn<VersionFormData>;
  name: WeaponryFieldName;
  onRemove: () => void;
};

const ICON_BUTTON_CLASS_NAME = cn(
  FOCUS_RING_CLASS_NAME,
  'grid h-11 w-9 shrink-0 cursor-pointer place-items-center rounded-lg text-zinc-300 transition-colors hover:text-white',
);

const SortableWeaponryItem: FC<SortableWeaponryItemProps> = ({ id, index, form, name, onRemove }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const error = form.formState.errors[name]?.[index];
  const title = form.watch(`${name}.${index}.name`) || `рядок ${index + 1}`;

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'grid grid-cols-[2rem_minmax(0,1fr)_auto_2.25rem] items-start gap-x-1 gap-y-1.5',
        isDragging && 'opacity-50',
      )}>
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Перемістити: ${title}`}
        className={cn(ICON_BUTTON_CLASS_NAME, 'w-8 cursor-grab touch-none active:cursor-grabbing')}>
        <GripVerticalIcon className="size-5" />
      </button>
      <Controller
        control={form.control}
        name={`${name}.${index}.name`}
        render={({ field }) => (
          <Input
            {...field}
            autoComplete="off"
            aria-label="Назва озброєння"
            placeholder="Назва"
            error={error?.name?.message}
          />
        )}
      />
      <Controller
        control={form.control}
        name={`${name}.${index}.count`}
        render={({ field }) => (
          <div className="flex rounded-lg bg-white/8">
            <button
              type="button"
              aria-label="Менше"
              className={ICON_BUTTON_CLASS_NAME}
              onClick={() => field.onChange(Math.max(1, (field.value || 1) - 1))}>
              <MinusIcon className="size-4" />
            </button>
            <div className="w-10">
              <NumericInput
                {...field}
                value={field.value || ''}
                min={1}
                aria-label="Кількість"
                className="bg-transparent px-0 text-center hover:bg-transparent"
                onFocus={event => event.target.select()}
                onChange={event => field.onChange(parseInt(event.target.value) || 1)}
              />
            </div>
            <button
              type="button"
              aria-label="Більше"
              className={ICON_BUTTON_CLASS_NAME}
              onClick={() => field.onChange((field.value || 1) + 1)}>
              <PlusIcon className="size-4" />
            </button>
          </div>
        )}
      />
      <button
        type="button"
        aria-label={`Прибрати: ${title}`}
        className={cn(ICON_BUTTON_CLASS_NAME, 'hover:bg-red-600/30')}
        onClick={onRemove}>
        <XIcon className="size-4.5" />
      </button>
      <div className="col-span-2 col-start-2">
        <Controller
          control={form.control}
          name={`${name}.${index}.description`}
          render={({ field }) => (
            <Input {...field} autoComplete="off" aria-label="Опис озброєння" placeholder="Опис, необов’язково" />
          )}
        />
      </div>
    </div>
  );
};

type WeaponryFieldListProps = {
  form: UseFormReturn<VersionFormData>;
  name: WeaponryFieldName;
  /** Сторона нових рядків. Без неї додати озброєння не можна. */
  sideType: MissionGameSide | '' | null;
};

export const WeaponryFieldList: FC<WeaponryFieldListProps> = ({ form, name, sideType }) => {
  const { fields, append, remove, move } = useFieldArray({ control: form.control, name, keyName: '_fieldId' });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;

    move(
      fields.findIndex(field => field._fieldId === active.id),
      fields.findIndex(field => field._fieldId === over.id),
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <h4 className="text-base font-semibold">Озброєння</h4>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        accessibility={{
          screenReaderInstructions: {
            draggable: 'Щоб перемістити рядок, натисніть пробіл, далі стрілки вгору або вниз і ще раз пробіл.',
          },
        }}
        onDragEnd={handleDragEnd}>
        <SortableContext items={fields.map(field => field._fieldId)} strategy={verticalListSortingStrategy}>
          {fields.map((field, index) => (
            <SortableWeaponryItem
              key={field._fieldId}
              id={field._fieldId}
              index={index}
              form={form}
              name={name}
              onRemove={() => remove(index)}
            />
          ))}
        </SortableContext>
      </DndContext>
      <Button
        type="button"
        variant="soft"
        size="md"
        className="w-full"
        disabled={!sideType}
        onClick={() => {
          if (!sideType) return;
          append({ name: '', description: '', count: 1, type: sideType });
        }}>
        {sideType ? 'Додати озброєння' : 'Спершу оберіть колір'}
      </Button>
    </div>
  );
};
