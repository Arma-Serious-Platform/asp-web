'use client';

import { observer } from 'mobx-react-lite';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FC, KeyboardEvent, useEffect, useRef, useState } from 'react';

import { session } from '@/entities/session/session.state';
import { getRotationTheme } from '@/entities/side/rotation-theme';
import { UserModel } from '@/entities/user/user.model';
import { ROUTES } from '@/shared/config/routes';
import { UserRole } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import {
  CARD_CLASS_NAME,
  EMPTY_BLOCK_CLASS_NAME,
  HEADING_CLASS_NAME,
  SEGMENT_CLASS_NAME,
  SEGMENT_GROUP_CLASS_NAME,
  SEGMENT_HEIGHT_CLASS_NAME,
} from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import { HqPlansState } from '../state/hq-plans.state';
import { PlanCommentsState } from '../state/plan-comments.state';
import { countSeats, countTakenSeats, HqPlan, isPastPlan } from '../state/plan-helpers';
import { usePlansSocket } from '../state/use-plans-socket';
import { PastPlans } from './past-plans';
import { PlanCommand } from './plan-command';
import { PlanComments } from './plan-comments';
import { PlanHeader } from './plan-header';
import { PlanMission } from './plan-mission';
import { PlanSlots } from './plan-slots';
import { PlanTiles } from './plan-tiles';
import { ProgressBar } from './progress-bar';

const HQ_ADMIN_ROLES: UserRole[] = [UserRole.OWNER, UserRole.SERVER_ADMIN, UserRole.UVK];
const PANEL_ID = 'hq-plan-panel';

type PlanTab = 'slots' | 'comments' | 'mission';

const TABS: { value: PlanTab; label: string }[] = [
  { value: 'slots', label: 'Розподіл' },
  { value: 'comments', label: 'Обговорення' },
  { value: 'mission', label: 'Про місію' },
];

const Message: FC<{ title: string; text: string; onRetry?: () => void }> = ({ title, text, onRetry }) => (
  <div role={onRetry ? 'alert' : undefined} className={EMPTY_BLOCK_CLASS_NAME}>
    <h2 className={HEADING_CLASS_NAME}>{title}</h2>
    <p className="mt-1.5 text-zinc-300">{text}</p>
    {onRetry && (
      <Button type="button" size="md" className="mt-4" onClick={onRetry}>
        Спробувати ще раз
      </Button>
    )}
  </div>
);

const Skeleton: FC<{ blocks: string[] }> = ({ blocks }) => (
  <div role="status" aria-label="Завантаження" className="grid gap-3.5">
    {blocks.map((className, index) => (
      <div key={index} className={cn(CARD_CLASS_NAME, 'animate-pulse', className)} />
    ))}
  </div>
);

type PlanContentProps = {
  model: HqPlansState;
  comments: PlanCommentsState;
  plan: HqPlan;
  tab: PlanTab;
  onTabChange: (tab: PlanTab) => void;
};

const PlanContent: FC<PlanContentProps> = observer(({ model, comments, plan, tab, onTabChange }) => {
  const user = session.user?.data;
  const isCommander = Boolean(plan.gameCommanderId && plan.gameCommanderId === user?.id);
  const taken = countTakenSeats(plan.slots);
  const total = countSeats(plan.slots);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: TABS.length - 1 }[event.key];
    if (next === undefined) return;

    event.preventDefault();
    const nextIndex = (next + TABS.length) % TABS.length;
    onTabChange(TABS[nextIndex].value);
    (event.currentTarget.parentElement?.children[nextIndex] as HTMLElement | undefined)?.focus();
  };

  return (
    <>
      <PlanHeader plan={plan} />
      <PlanCommand model={model} plan={plan} isAdmin={UserModel.hasAnyRole(user?.roles, HQ_ADMIN_ROLES)} />

      <div className="mt-4.5 flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <div role="tablist" aria-label="Розділи плану" className={cn(SEGMENT_GROUP_CLASS_NAME, 'max-sm:w-full')}>
          {TABS.map(({ value, label }, index) => (
            <button
              key={value}
              type="button"
              role="tab"
              id={`${PANEL_ID}-${value}`}
              aria-controls={PANEL_ID}
              aria-selected={tab === value}
              tabIndex={tab === value ? 0 : -1}
              onClick={() => onTabChange(value)}
              onKeyDown={event => handleTabKeyDown(event, index)}
              className={cn(
                SEGMENT_CLASS_NAME,
                SEGMENT_HEIGHT_CLASS_NAME,
                'grow px-2 whitespace-nowrap aria-selected:bg-white/16 aria-selected:text-white sm:px-3.5',
              )}>
              {label}
              {value === 'comments' && comments.items.length > 0 && (
                <span className="ml-1.25 text-zinc-400 tabular-nums">{comments.items.length}</span>
              )}
            </button>
          ))}
        </div>
        <p className="flex items-center gap-3 text-zinc-300 max-sm:w-full sm:ml-auto">
          <span className="whitespace-nowrap">
            Розподілено <b className="text-xl leading-none text-white tabular-nums">{taken}</b> з {total} місць
          </span>
          <ProgressBar value={taken} total={total} className="w-37.5 max-sm:flex-1" />
        </p>
      </div>

      <div role="tabpanel" id={PANEL_ID} aria-labelledby={`${PANEL_ID}-${tab}`}>
        {tab === 'slots' && user?.squad && (
          <PlanSlots key={plan.id} model={model} plan={plan} squad={user.squad} isCommander={isCommander} />
        )}
        {/* Не прибираємо зі сторінки, щоб ненадісланий коментар не зник під час переходу між вкладками. */}
        <div hidden={tab !== 'comments'}>
          <PlanComments model={comments} planId={plan.id} />
        </div>
        {tab === 'mission' && <PlanMission model={model} plan={plan} />}
      </div>
    </>
  );
});

/** Штаб: найближчі ігри, план обраної гри та архів. Без `planId` відкрито найближчу гру. */
export const HqPlans: FC<{ planId?: string }> = observer(({ planId }) => {
  const [model] = useState(() => new HqPlansState());
  const [comments] = useState(() => new PlanCommentsState());
  const linkedTab = useSearchParams().get('tab');
  const [tab, setTab] = useState<PlanTab>('slots');
  const planRef = useRef<HTMLDivElement>(null);
  const previousIdRef = useRef<string | undefined>(undefined);

  const side = session.user?.data.squad?.side;
  const { status, upcomingDays } = model;
  const activeId = planId ?? model.nearestPlanId;
  const plan = activeId ? model.details[activeId] : undefined;
  const isReady = status === 'ready';
  const isPast = Boolean(activeId) && !upcomingDays.some(({ plans }) => plans.some(({ id }) => id === activeId));

  usePlansSocket(model, comments);

  useEffect(() => {
    if (side?.type) void model.load(side.type);
  }, [model, side?.type]);

  useEffect(() => {
    // Сповіщення про новий коментар веде одразу до обговорення.
    if (linkedTab === 'comments') setTab('comments');
  }, [linkedTab, planId]);

  useEffect(() => {
    if (!isReady || !activeId) return;

    model.openPlan(activeId);
    void comments.load(activeId);
  }, [activeId, comments, isReady, model]);

  useEffect(() => {
    if (!isReady) return;

    // Архів стоїть унизу сторінки, тож до обраного в ньому плану прокручуємо.
    if (previousIdRef.current && previousIdRef.current !== activeId && isPast) {
      planRef.current?.scrollIntoView({ block: 'start' });
      planRef.current?.focus({ preventScroll: true });
    }
    previousIdRef.current = activeId;
  }, [activeId, isPast, isReady]);

  return (
    <>
      <div className="mb-4.5 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <h1 className="text-[2.125rem] leading-[1.05] font-extrabold tracking-tight sm:text-[2.75rem]">Штаб</h1>
        {side && (
          <span className={cn('rounded-[7px] px-2.5 py-0.75 font-semibold', getRotationTheme(side.type).badge)}>
            {side.name}
          </span>
        )}
      </div>

      {status === 'loading' && <Skeleton blocks={['h-38', 'h-50', 'h-105']} />}

      {status === 'error' && (
        <Message
          title="Не вдалося завантажити плани"
          text="Перевірте з’єднання та спробуйте ще раз."
          onRetry={() => side?.type && void model.load(side.type)}
        />
      )}

      {isReady && (
        <>
          {upcomingDays.length > 0 ? (
            <PlanTiles model={model} activeId={activeId} />
          ) : model.pastWeeks.length > 0 ? (
            !activeId && (
              <Message
                title="Наступні ігри ще не анонсовано"
                text="Плани з’являться тут разом з анонсом. Поки можна переглянути минулі."
              />
            )
          ) : (
            <Message title="Планів ще немає" text="План з’явиться тут, щойно опублікують анонс ігор." />
          )}

          {activeId && (
            <div
              ref={planRef}
              tabIndex={-1}
              className={cn('scroll-mt-28 outline-none', upcomingDays.length > 0 && 'mt-3.5')}>
              {isPast && plan && isPastPlan(plan) && (
                <div className="mb-3.5 flex min-h-13 flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl bg-white/10 py-1.5 pr-2 pl-4">
                  <b>Минула гра</b>
                  {upcomingDays.length > 0 && (
                    <Button asChild size="md" variant="soft" className="px-3">
                      <Link href={ROUTES.hq.plans} scroll={false}>
                        До найближчих ігор
                      </Link>
                    </Button>
                  )}
                </div>
              )}
              {plan ? (
                <PlanContent model={model} comments={comments} plan={plan} tab={tab} onTabChange={setTab} />
              ) : model.failedPlanId === activeId ? (
                <Message
                  title="Не вдалося завантажити план"
                  text="Можливо, його вже немає або він належить іншій стороні."
                  onRetry={() => void model.loadPlan(activeId)}
                />
              ) : (
                <Skeleton blocks={['h-50', 'h-105']} />
              )}
            </div>
          )}

          <PastPlans model={model} activeId={activeId} />
        </>
      )}
    </>
  );
});
