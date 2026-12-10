'use client';

import { LoaderIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { parseAsString, useQueryState } from 'nuqs';
import { Suspense, useEffect, useRef, useState } from 'react';

import { session } from '@/entities/session/session.state';
import { SquadModel } from '@/entities/squad/squad.model';
import { squadsApi } from '@/shared/sdk';
import { SideType, Squad, SquadJoinRequest } from '@/shared/sdk/types';
import { Switch } from '@/shared/ui/atoms/switch';
import { cn } from '@/shared/utils/cn';
import { Layout } from '@/widgets/layout';

import { squadsPageState } from './state/squads-page.state';
import { SideTab, SideTabs, SquadGroup } from './ui/squad-picker';
import { SquadStage } from './ui/squad-stage';
import { PAGE_GUTTER_CLASS_NAME, PAGE_WIDTH_CLASS_NAME } from '@/shared/ui/design-system';

const formatSquadsCount = (count: number) => {
  const form = new Intl.PluralRules('uk').select(count);

  return `${count} ${form === 'one' ? 'загін' : form === 'few' ? 'загони' : 'загонів'}`;
};

const SquadsLoader = () => (
  <div className="flex flex-1 items-center justify-center py-24">
    <LoaderIcon className="size-8 animate-spin text-zinc-300" />
  </div>
);

/** Світло сторін на фоні: яскравіше з боку обраного загону. */
const SideLights = ({ sideType }: { sideType?: SideType }) => (
  <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-black/45">
    <div
      className={cn(
        'absolute inset-0 bg-[radial-gradient(60vw_90vh_at_-8%_50%,rgba(37,99,235,0.6),transparent_70%)] transition-opacity duration-500',
        sideType === SideType.BLUE ? 'opacity-100' : 'opacity-35',
      )}
    />
    <div
      className={cn(
        'absolute inset-0 bg-[radial-gradient(60vw_90vh_at_108%_50%,rgba(220,38,38,0.55),transparent_70%)] transition-opacity duration-500',
        sideType === SideType.RED ? 'opacity-100' : 'opacity-35',
      )}
    />
  </div>
);

const SquadsContent = observer(() => {
  const [squadTag, setSquadTag] = useQueryState('squad', parseAsString);
  const [onlyRecruiting, setOnlyRecruiting] = useState(false);
  const [joinRequests, setJoinRequests] = useState<SquadJoinRequest[]>([]);
  const [sideTab, setSideTab] = useState<SideType | null>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const shouldFocusSelectedRef = useRef(false);

  useEffect(() => {
    void squadsPageState.init();
  }, []);

  const currentUserId = session.user?.data?.id;
  const canRequestToJoin = Boolean(session.isAuthorized && session.user?.data && !session.user?.data.squad);

  useEffect(() => {
    if (!canRequestToJoin) {
      setJoinRequests([]);
      return;
    }

    const loadJoinRequests = async () => {
      try {
        const { data } = await squadsApi.mySquadJoinRequests();
        setJoinRequests(data);
      } catch (error) {
        console.error(error);
      }
    };

    void loadJoinRequests();
  }, [canRequestToJoin]);

  const getPendingRequestForSquad = (squad: Squad) =>
    joinRequests.find(request => request.squadId === squad.id && request.status === 'PENDING') ??
    squad.joinRequests?.find(request => request.userId === currentUserId && request.status === 'PENDING') ??
    null;

  const handleJoinRequestCreated = (request: SquadJoinRequest) => {
    setJoinRequests(current => [...current.filter(item => item.id !== request.id), request]);
  };

  const { orderedSquads, unassignedSquads, blueSide, redSide, blueStats, redStats } = squadsPageState;
  const selectable = onlyRecruiting ? orderedSquads.filter(squad => squad.data.recruiting) : orderedSquads;
  const selected = selectable.find(squad => squad.data.tag === squadTag);
  const selectedId = selected?.id;
  const activeSideTab = sideTab ?? selected?.sideType ?? SideType.BLUE;

  const selectSquad = (squad: SquadModel) => {
    setSideTab(squad.sideType);
    void setSquadTag(squad.data.tag);
  };

  const handleOnlyRecruitingChange = (checked: boolean) => {
    setOnlyRecruiting(checked);
    if (checked && selected && !selected.data.recruiting) void setSquadTag(null);
  };

  useEffect(() => {
    const button = pickerRef.current?.querySelector<HTMLButtonElement>(`[data-squad-id="${selectedId}"]`);
    if (!button) return;

    if (shouldFocusSelectedRef.current) {
      shouldFocusSelectedRef.current = false;
      button.focus({ preventScroll: true });
    }

    // Довгий список гортається всередині себе, сама сторінка лишається на місці.
    const list = button.closest('[data-squad-list]');
    if (!list || list.scrollHeight <= list.clientHeight) return;

    const listRect = list.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    if (buttonRect.top >= listRect.top && buttonRect.bottom <= listRect.bottom) return;

    list.scrollBy({
      top: buttonRect.top + buttonRect.height / 2 - (listRect.top + listRect.height / 2),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, [selectedId]);

  // Стрілки ← → гортають загони, якщо фокус не зайнятий іншим елементом.
  const handleArrowKey = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    const { activeElement } = document;
    const isPickerFocused = Boolean(pickerRef.current?.contains(activeElement));

    if (!step || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !selectable.length) return;
    if (activeElement !== document.body && !isPickerFocused) return;

    event.preventDefault();

    const index = selectable.findIndex(squad => squad.id === selectedId);
    // Поки нічого не обрано, → починає з першого загону, а ← з останнього.
    const nextIndex = index === -1 && step === -1 ? selectable.length - 1 : index + step;

    // Фокус переходить після рендеру: загін може бути на ще прихованій вкладці.
    shouldFocusSelectedRef.current = Boolean(activeElement?.closest('[data-squad-id]'));
    selectSquad(selectable[(nextIndex + selectable.length) % selectable.length]);
  };
  const handleArrowKeyRef = useRef(handleArrowKey);

  useEffect(() => {
    handleArrowKeyRef.current = handleArrowKey;
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleArrowKeyRef.current(event);

    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  const sideTabs: SideTab[] = [
    { sideType: SideType.BLUE, title: blueSide?.name, caption: `${blueStats.active} активних` },
    { sideType: SideType.RED, title: redSide?.name, caption: `${redStats.active} активних` },
  ];

  if (unassignedSquads.length > 0) {
    sideTabs.push({
      sideType: SideType.UNASSIGNED,
      title: 'Незалежні',
      caption: formatSquadsCount(unassignedSquads.length),
    });
  }

  // Приховані вкладки лишаються в розкладці, щоб висота панелі не стрибала при перемиканні.
  const getTabClassName = (sideType: SideType) =>
    cn('max-xl:col-start-1 max-xl:row-start-1', sideType !== activeSideTab && 'max-xl:invisible');

  const groupProps = { selectedId, onlyRecruiting, onSelect: selectSquad };

  return (
    <>
      <SideLights sideType={selected?.sideType} />

      <div className={cn(PAGE_GUTTER_CLASS_NAME, 'flex flex-1 flex-col pt-3 xl:pb-4 xl:short:pb-2')}>
        <div className={cn(PAGE_WIDTH_CLASS_NAME, 'flex flex-1 flex-col')}>
          <header className="relative z-10 flex min-h-11 items-center justify-between gap-4">
            <h1 className="text-3xl leading-tight font-bold tracking-tight">
              Загони<span className="max-sm:hidden"> проєкту</span>
            </h1>
            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-zinc-200 sm:text-base">
              <Switch checked={onlyRecruiting} onCheckedChange={handleOnlyRecruitingChange} />
              Лише з відкритим набором
            </label>
          </header>

          {!squadsPageState.isLoaded ? (
            <SquadsLoader />
          ) : orderedSquads.length === 0 ? (
            <p className="flex flex-1 items-center justify-center py-24 text-zinc-300">Загонів поки немає</p>
          ) : (
            <div className="flex flex-1 flex-col xl:grid xl:grid-cols-[19.5rem_minmax(0,1fr)_19.5rem] xl:grid-rows-[1fr_auto] xl:gap-x-6">
              <SquadStage
                squad={selected}
                stats={squadsPageState.totalStats}
                canRequestToJoin={canRequestToJoin}
                pendingJoinRequest={selected ? getPendingRequestForSquad(selected.data) : null}
                onJoinRequestCreated={handleJoinRequestCreated}
                // На десктопі емблема заходить у порожню середину рядка із заголовком.
                className="flex-1 pt-2 pb-4 short:pb-2 xl:-mt-11 xl:col-start-2 xl:row-start-1"
              />

              {/* На телефоні, поверненому боком, панель не липне до низу: вона закрила б пів екрана */}
              <div
                ref={pickerRef}
                className="sticky bottom-0 z-10 [@media(max-height:30rem)]:relative -mx-4 bg-neutral-950/95 px-4 pt-2 pb-[calc(0.625rem+env(safe-area-inset-bottom))] md:px-18 xl:contents">
                <div className="mx-auto max-w-190 xl:contents">
                  <SideTabs tabs={sideTabs} value={activeSideTab} onChange={setSideTab} />

                  <div className="mt-1.5 grid xl:contents">
                    <SquadGroup
                      {...groupProps}
                      sideType={SideType.BLUE}
                      title={blueSide?.name}
                      squads={squadsPageState.blueSquads}
                      stats={blueStats}
                      className={cn('xl:col-start-1 xl:row-start-1', getTabClassName(SideType.BLUE))}
                    />
                    <SquadGroup
                      {...groupProps}
                      sideType={SideType.RED}
                      title={redSide?.name}
                      squads={squadsPageState.redSquads}
                      stats={redStats}
                      className={cn('xl:col-start-3 xl:row-start-1', getTabClassName(SideType.RED))}
                    />
                    {unassignedSquads.length > 0 && (
                      <SquadGroup
                        {...groupProps}
                        sideType={SideType.UNASSIGNED}
                        title="Незалежні загони"
                        squads={unassignedSquads}
                        className={cn(
                          'xl:col-span-3 xl:row-start-2 xl:max-w-[calc(100%-7rem)]',
                          getTabClassName(SideType.UNASSIGNED),
                        )}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
});

export default function SquadsPage() {
  return (
    // Сцена займає рівно екран під шапкою, футер іде нижче.
    <Layout className="relative isolate flex min-h-[calc(100svh-4rem)] flex-1 flex-col xl:min-h-[calc(100svh-6.0625rem)]">
      <Suspense fallback={<SquadsLoader />}>
        <SquadsContent />
      </Suspense>
    </Layout>
  );
}
