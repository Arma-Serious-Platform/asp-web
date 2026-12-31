import { FC } from 'react';

import { CARD_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import { SECTION_TITLE_CLASS_NAME } from './styles';

export const AboutProject: FC = () => (
  <section
    id="about"
    className={cn(
      CARD_CLASS_NAME,
      // Зверху місце для бійців, які вищі за картку.
      'mt-10 grid items-center md:mt-26 md:grid-cols-[minmax(0,1fr)_344px] md:gap-5 lg:grid-cols-[minmax(0,1fr)_480px] lg:gap-8',
    )}>
    <div className="px-4.5 pt-5 pb-1.5 text-[17px] leading-normal text-zinc-200 md:py-7 md:pr-0 md:pl-7 md:text-lg lg:py-8.5 lg:pl-9 lg:text-[19px] [&>p]:mt-3 [&>p]:max-w-[60ch] [&>p]:text-pretty">
      <h2 className={cn(SECTION_TITLE_CLASS_NAME, 'text-white')}>Про проєкт</h2>
      <p>Virtual Tactical Games — українська TvT спільнота у Arma 3.</p>
      <p>
        Ми організовуємо масштабні бойові сценарії у форматі командних протистоянь, де гравці взаємодіють у групах і
        виконують завдання в умовах, максимально наближених до реальних умов сучасного бою.
      </p>
      <p>
        Спільнота існує понад два роки та регулярно збирає <b className="font-bold text-white">понад 100 гравців</b> на
        щотижневі ігрові події.
      </p>
    </div>
    <div className="relative mt-1.5 h-67.5 overflow-clip rounded-b-2xl md:-mt-16 md:h-auto md:min-h-75 md:self-stretch md:rounded-bl-none">
      {/* Якщо картка вища за бійців, вони стоять на її нижньому краї. */}
      <img
        className="absolute top-0 left-1/2 h-107.5 w-auto max-w-none -translate-x-1/2 md:top-[max(0px,calc(100%-434px))] md:h-110 lg:top-[max(0px,calc(100%-552px))] lg:h-140"
        src="/images/two-dudes.webp"
        width={1272}
        height={1588}
        loading="lazy"
        alt="Бійці VTG"
      />
    </div>
  </section>
);
