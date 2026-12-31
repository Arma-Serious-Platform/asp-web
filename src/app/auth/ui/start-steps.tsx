import { CheckIcon } from 'lucide-react';
import Link from 'next/link';
import { FC, ReactNode } from 'react';

import { ROUTES } from '@/shared/config/routes';
import { FOCUS_RING_CLASS_NAME, HEADING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

const STEPS: { title: string; text: ReactNode }[] = [
  { title: 'Створіть акаунт', text: 'Нікнейм, email і пароль' },
  { title: 'Підтвердьте email', text: 'Посилання з листа діє 10 хвилин' },
  { title: 'Підключіть Steam', text: 'Кнопка «Підключити Steam» у профілі' },
  {
    title: 'Встановіть збірку',
    text: (
      <Link
        href={ROUTES.installationGuide}
        data-slot="button"
        className={cn(
          'rounded-sm underline underline-offset-3 hover:text-white max-sm:-my-3 max-sm:inline-block max-sm:py-3',
          FOCUS_RING_CLASS_NAME,
        )}>
        Інструкція на головній
      </Link>
    ),
  },
];

/** Шлях новачка від реєстрації до першої гри. На телефоні стоїть під формою. */
export const StartSteps: FC<{ current: 1 | 2 | 3 }> = ({ current }) => (
  <aside className="flex flex-col bg-linear-to-b from-lime-700/50 to-lime-700/10 px-4.5 py-5.5 max-lg:order-2 max-lg:rounded-2xl lg:justify-center lg:px-8 lg:py-8.5">
    <h2 className={HEADING_CLASS_NAME}>Як почати грати</h2>
    <ol className="mt-3 grid gap-1">
      {STEPS.map(({ title, text }, index) => {
        const isDone = index + 1 < current;
        const isCurrent = index + 1 === current;

        return (
          <li
            key={title}
            aria-current={isCurrent ? 'step' : undefined}
            className={cn(
              'grid grid-cols-[2.125rem_minmax(0,1fr)] gap-3 rounded-xl px-2.5 py-2.25',
              isCurrent && 'bg-black/32',
            )}>
            <span
              className={cn(
                'grid size-8.5 place-items-center rounded-full font-bold',
                isDone && 'bg-lime-300/25 text-lime-200',
                isCurrent && 'bg-lime-700',
                !isDone && !isCurrent && 'bg-black/35',
              )}>
              {isDone ? <CheckIcon role="img" aria-label="Виконано" className="size-4.5" strokeWidth={3} /> : index + 1}
            </span>
            <div>
              <p className={cn('text-[17px] leading-tight', isDone ? 'font-semibold' : 'font-bold')}>{title}</p>
              <p className="text-[15px] leading-[1.35] text-zinc-300">{text}</p>
            </div>
          </li>
        );
      })}
    </ol>
  </aside>
);
