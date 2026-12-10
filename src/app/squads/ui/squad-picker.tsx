import { observer } from 'mobx-react-lite';
import { FC, ReactNode } from 'react';

import { SquadModel } from '@/entities/squad/squad.model';
import { SideType } from '@/shared/sdk/types';
import { cn } from '@/shared/utils/cn';

import { FOCUS_RING_CLASS_NAME, getSideTheme } from '@/shared/ui/design-system';
import { SquadEmblem } from '@/entities/squad/ui/squad-emblem';

type Density = 'normal' | 'compact' | 'dense';

/** Що більше загонів, то дрібніші емблеми: список має вміщатися на екран без прокрутки сторінки. */
const getDensity = (count: number, isIndependent: boolean): Density => {
  if (count > 12) return 'dense';
  return count > (isIndependent ? 3 : 6) ? 'compact' : 'normal';
};

const LIST_CLASS_NAME: Record<Density, string> = {
  normal: 'gap-1 grid-cols-5',
  compact: 'gap-0.5 grid-cols-5 sm:grid-cols-8',
  // Відступи з таким самим від'ємним полем лишають місце для світіння, інакше прокрутка його обрізає.
  dense:
    'gap-0.5 grid-cols-6 sm:grid-cols-10 max-h-50 max-xl:short:max-h-37 overflow-y-auto overscroll-contain [scrollbar-color:rgba(255,255,255,0.25)_transparent] [scrollbar-width:thin] -mx-4 px-4 -my-2 py-2',
};

const SIDE_LIST_CLASS_NAME: Record<Density, string> = {
  normal: 'xl:mt-3 xl:grid-cols-2 xl:gap-x-2 xl:gap-y-2.5 xl:short:gap-y-1',
  compact: 'xl:mt-3 xl:grid-cols-3 xl:gap-1',
  dense: 'xl:mt-1 xl:-mb-4 xl:grid-cols-4 xl:gap-0.5 xl:py-4 xl:max-h-[calc(100svh-24rem)]',
};

// Три ряди по дві емблеми (або чотири по три) займають усю вільну висоту екрана.
const SIDE_EMBLEM_CLASS_NAME: Record<Density, string> = {
  normal: 'xl:size-[min(8rem,calc((100svh-31rem)/3))] xl:short:size-[max(3rem,calc((100svh-28rem)/3))]',
  compact: 'xl:size-[clamp(6.9vh,calc((100svh-30.5rem)/4),5.25rem)]',
  dense: 'xl:size-[min(4rem,6.2vh)]',
};

type SquadGroupProps = {
  sideType: SideType;
  title: ReactNode;
  squads: SquadModel[];
  selectedId?: string;
  onlyRecruiting: boolean;
  onSelect: (squad: SquadModel) => void;
  stats?: { active: number; total: number };
  className?: string;
};

/** Емблеми однієї сторони: блок збоку на десктопі, вкладка нижньої панелі на менших екранах. */
export const SquadGroup: FC<SquadGroupProps> = observer(
  ({ sideType, title, squads, selectedId, onlyRecruiting, onSelect, stats, className }) => {
    const theme = getSideTheme(sideType);
    const isIndependent = sideType === SideType.UNASSIGNED;
    const isRed = sideType === SideType.RED;
    const density = getDensity(squads.length, isIndependent);
    const isNormal = density === 'normal';

    return (
      <section
        className={cn(
          'min-w-0 xl:rounded-2xl xl:bg-white/5.5',
          isIndependent
            ? 'xl:flex xl:items-center xl:gap-7 xl:justify-self-center xl:px-6 xl:py-2'
            : 'xl:self-center xl:p-4',
          className,
        )}>
        <div
          className={cn(
            'max-xl:sr-only',
            isIndependent ? 'w-60 shrink-0' : 'xl:flex xl:items-center xl:gap-3',
            isRed && 'flex-row-reverse text-right',
          )}>
          {stats && (
            <div className="text-6xl leading-none font-extrabold tracking-tight tabular-nums short:text-5xl short:leading-none">
              {stats.active}
            </div>
          )}
          <div className="min-w-0">
            <h2 className={cn('text-lg leading-tight font-semibold', theme.text)}>{title}</h2>
            <p className="text-sm leading-snug text-zinc-300">
              {stats ? `активних із ${stats.total}` : 'Мають менший пріоритет займання слотів перед початком гри'}
            </p>
          </div>
        </div>

        {squads.length === 0 ? (
          <p className={cn('py-4 text-center text-sm text-zinc-300 xl:pb-0', isRed ? 'xl:text-right' : 'xl:text-left')}>
            Загонів поки немає
          </p>
        ) : (
          <div
            data-squad-list
            className={cn(
              'grid',
              LIST_CLASS_NAME[density],
              isIndependent
                ? [
                    'xl:flex xl:flex-wrap',
                    isNormal
                      ? 'grid-cols-[repeat(3,minmax(0,6.25rem))] justify-center xl:gap-4'
                      : 'xl:gap-x-1 xl:gap-y-0',
                    density === 'dense' && 'xl:max-h-32',
                  ]
                : SIDE_LIST_CLASS_NAME[density],
              isRed && 'xl:[direction:rtl]',
            )}>
            {squads.map(squad => {
              const isSelected = squad.id === selectedId;

              return (
                <button
                  key={squad.id}
                  type="button"
                  data-squad-id={squad.id}
                  aria-pressed={isSelected}
                  aria-label={squad.data.name}
                  title={squad.data.name}
                  disabled={onlyRecruiting && !squad.data.recruiting}
                  onClick={() => onSelect(squad)}
                  className={cn(
                    'group flex min-w-0 cursor-pointer flex-col items-center rounded-xl transition-opacity [direction:ltr]',
                    FOCUS_RING_CLASS_NAME,
                    'focus-visible:ring-inset disabled:cursor-default disabled:opacity-20',
                    isNormal ? 'py-1 xl:px-1' : 'px-0.5 py-1 xl:py-1',
                    isIndependent && ['xl:flex-row', isNormal ? 'xl:gap-2.5' : 'xl:gap-1.5 xl:px-1.5 xl:py-0.5'],
                  )}>
                  <SquadEmblem
                    squad={squad.data}
                    size={128}
                    glowSide={isSelected ? sideType : undefined}
                    className={cn(
                      'shrink-0 transition duration-300 motion-reduce:transition-none',
                      isNormal
                        ? 'size-[min(4rem,17vw)] [--glow-size:16px] sm:size-18 short:size-14'
                        : 'size-12 [--glow-size:9px] max-xl:short:size-10',
                      isIndependent ? !isNormal && 'xl:size-11' : SIDE_EMBLEM_CLASS_NAME[density],
                      isSelected
                        ? 'scale-110'
                        : 'brightness-80 saturate-80 group-enabled:group-hover:-translate-y-0.5 group-enabled:group-hover:brightness-100 group-enabled:group-hover:saturate-100',
                    )}
                  />
                  <span
                    className={cn(
                      'max-w-full truncate leading-tight font-semibold',
                      isNormal ? 'mt-1.5 text-sm' : 'mt-0.5 text-[0.8125rem] xl:mt-1',
                      isIndependent && 'xl:mt-0',
                      isSelected ? theme.strongText : 'text-zinc-300',
                    )}>
                    {squad.data.tag}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>
    );
  },
);

export type SideTab = { sideType: SideType; title: ReactNode; caption: string };

/** Перемикач сторін над емблемами, на десктопі всі сторони видно одразу. */
export const SideTabs: FC<{
  tabs: SideTab[];
  value: SideType;
  onChange: (sideType: SideType) => void;
}> = ({ tabs, value, onChange }) => (
  <div className="flex gap-1 xl:hidden">
    {tabs.map(({ sideType, title, caption }) => (
      <button
        key={sideType}
        type="button"
        aria-pressed={sideType === value}
        onClick={() => onChange(sideType)}
        className={cn(
          'h-12 min-w-0 flex-1 cursor-pointer rounded-lg px-1 text-[0.9375rem] leading-tight font-semibold transition-colors',
          FOCUS_RING_CLASS_NAME,
          sideType === value ? 'bg-white/16 text-white' : 'text-zinc-300 hover:bg-white/5',
        )}>
        <span className="block truncate">{title}</span>
        <span className="block truncate text-[0.8125rem] font-normal">{caption}</span>
      </button>
    ))}
  </div>
);
