import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FC, useEffect } from 'react';

import { SquadModel } from '@/entities/squad/squad.model';
import { ROUTES } from '@/shared/config/routes';
import { SideType } from '@/shared/sdk/types';
import { cn } from '@/shared/utils/cn';

import { SquadEmblem } from '@/entities/squad/ui/squad-emblem';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';

const NAV_LINK_CLASS_NAME = cn(
  'flex h-11 items-center rounded-lg bg-white/10 transition-colors hover:bg-white/20 sm:h-10',
  FOCUS_RING_CLASS_NAME,
);

const SIDE_ORDER: Record<SideType, number> = {
  [SideType.BLUE]: 0,
  [SideType.RED]: 1,
  [SideType.UNASSIGNED]: 2,
};

const NeighbourLink: FC<{ squad: SquadModel; direction: 'prev' | 'next' }> = ({ squad, direction }) => {
  const isNext = direction === 'next';

  return (
    <Link
      href={ROUTES.squadById(squad.id)}
      aria-label={`${isNext ? 'Наступний' : 'Попередній'} загін: ${squad.data.name}`}
      className={cn(NAV_LINK_CLASS_NAME, 'gap-2 px-2 sm:px-3.5', isNext && 'flex-row-reverse')}>
      {isNext ? <ChevronRightIcon className="size-5" /> : <ChevronLeftIcon className="size-5" />}
      <SquadEmblem squad={squad.data} size={36} className="size-9 rounded-md" />
      <span className="max-sm:hidden">{squad.data.tag}</span>
    </Link>
  );
};

/** Повернення до списку та перехід до сусідніх загонів: посиланнями або стрілками ← →. */
export const SquadNav: FC<{ squadId: string; squads: SquadModel[] }> = observer(({ squadId, squads }) => {
  const router = useRouter();

  const ordered = [...squads].sort(
    (a, b) => SIDE_ORDER[a.sideType] - SIDE_ORDER[b.sideType] || (b.data.activeCount ?? 0) - (a.data.activeCount ?? 0),
  );
  // В адресі може бути і тег загону: /squads/RTG.
  const index = ordered.findIndex(squad => squad.id === squadId || squad.data.tag === squadId);
  const hasNeighbours = index !== -1 && ordered.length > 1;
  const prev = hasNeighbours ? ordered[(index - 1 + ordered.length) % ordered.length] : undefined;
  const next = hasNeighbours ? ordered[(index + 1) % ordered.length] : undefined;
  const prevId = prev?.id;
  const nextId = next?.id;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      // Не перехоплюємо стрілки, коли фокус у полі, меню чи на кнопці.
      if (document.activeElement !== document.body) return;

      const targetId = { ArrowLeft: prevId, ArrowRight: nextId }[event.key];
      if (targetId) router.push(ROUTES.squadById(targetId));
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [prevId, nextId, router]);

  return (
    <nav className="flex min-h-12 items-center justify-between gap-4 font-semibold">
      <Link href={ROUTES.squads} className={cn(NAV_LINK_CLASS_NAME, 'gap-1 pr-3.5 pl-2')}>
        <ChevronLeftIcon className="size-5" />
        Усі загони
      </Link>
      {prev && next && (
        <div className="flex gap-2">
          <NeighbourLink squad={prev} direction="prev" />
          <NeighbourLink squad={next} direction="next" />
        </div>
      )}
    </nav>
  );
});
