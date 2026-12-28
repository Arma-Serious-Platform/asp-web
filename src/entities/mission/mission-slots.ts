import { plural } from '@/shared/utils/plural';

import { MissionModel } from './mission.model';

/** Повна назва слота з файлу місії. Прибираємо лише порядковий номер на початку: `3: 1. Squad Leader`. */
export const formatSlotName = (name: string | null) =>
  name
    ? MissionModel.stripRoleNamePrefix(name)
        .replace(/^\d+\.\s*/, '')
        .trim()
    : '';

export const formatSlotsWord = (count: number) => plural(count, 'слот', 'слоти', 'слотів');
