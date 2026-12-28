'use client';

import { FC, useMemo } from 'react';
import dayjs from 'dayjs';

import { DateInput } from '@/shared/ui/atoms/input';
import { Select } from '@/shared/ui/atoms/select';

const ALL_BAN_HOURS = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'));

export const getBanUntilDate = (date: Date | undefined, hour: string) => {
  if (!date || !hour) return null;

  return dayjs(date).hour(Number(hour)).minute(0).second(0).millisecond(0).toDate();
};

/** Сьогодні можна обрати лише години, які ще не минули. */
const getAvailableBanHours = (date: Date | undefined) =>
  date ? ALL_BAN_HOURS.filter(hour => dayjs(getBanUntilDate(date, hour)).isAfter(dayjs())) : ALL_BAN_HOURS;

const snapHourToAvailable = (hour: string, availableHours: string[]) => {
  if (availableHours.includes(hour)) return hour;

  return availableHours.find(option => Number(option) >= Number(hour)) ?? availableHours.at(-1) ?? hour;
};

type BanUntilPickerProps = {
  date: Date | undefined;
  hour: string;
  error?: string;
  onDateChange: (date: Date | undefined) => void;
  onHourChange: (hour: string) => void;
};

export const BanUntilPicker: FC<BanUntilPickerProps> = ({ date, hour, error, onDateChange, onHourChange }) => {
  const hourOptions = useMemo(() => getAvailableBanHours(date).map(value => ({ value, label: `${value}:00` })), [date]);

  const handleDateChange = (value: string) => {
    const nextDate = value ? dayjs(value).toDate() : undefined;

    onDateChange(nextDate);
    if (nextDate) onHourChange(snapHourToAvailable(hour, getAvailableBanHours(nextDate)));
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
      <DateInput
        mode="date"
        label="Заблокувати до"
        placeholder="Оберіть дату"
        value={date ? dayjs(date).format('YYYY-MM-DD') : ''}
        error={error}
        minDate={dayjs().startOf('day').toDate()}
        onChange={event => handleDateChange(event.target.value)}
      />
      <Select
        required
        label="Година"
        options={hourOptions}
        value={hour}
        onChange={value => value && onHourChange(value)}
      />
    </div>
  );
};
