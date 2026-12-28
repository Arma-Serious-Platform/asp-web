import { CalendarDaysIcon } from 'lucide-react';
import { FC } from 'react';

import { HeroFact } from './hero-fact';
import { HERO_CELL_CLASS_NAME, HERO_CELL_HEADER_CLASS_NAME, HERO_CELL_TITLE_CLASS_NAME } from './styles';

/** Коли грають: дні, збір і початок. */
export const Schedule: FC = () => (
  <div className={HERO_CELL_CLASS_NAME}>
    <div className={HERO_CELL_HEADER_CLASS_NAME}>
      <h2 className={HERO_CELL_TITLE_CLASS_NAME}>
        <CalendarDaysIcon aria-hidden className="size-4.5 text-lime-400" />
        Ігри щотижня
      </h2>
      <p className="text-sm leading-tight text-zinc-300 md:text-right md:text-base md:text-balance">
        Збір на серверах TeamSpeak&nbsp;3 та Arma&nbsp;3, час&nbsp;київський
      </p>
    </div>
    <dl className="grid grid-cols-[minmax(0,auto)_auto_auto] justify-between gap-x-3.5 lg:grid-cols-[minmax(0,1.5fr)_repeat(2,minmax(0,1fr))] lg:justify-stretch lg:gap-x-5">
      <HeroFact label="Дні">П’ятниця та неділя</HeroFact>
      <HeroFact label="Збір">19:30</HeroFact>
      <HeroFact label="Початок гри">20:00</HeroFact>
    </dl>
  </div>
);
