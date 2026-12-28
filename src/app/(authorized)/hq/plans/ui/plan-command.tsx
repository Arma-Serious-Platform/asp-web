'use client';

import { CheckIcon, CopyIcon, ExternalLinkIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { FC, PropsWithChildren, ReactNode, useState } from 'react';
import toast from 'react-hot-toast';

import { session } from '@/entities/session/session.state';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { Button } from '@/shared/ui/atoms/button';
import { CARD_CLASS_NAME, FIELD_CLASS_NAME, FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import { HqPlansState } from '../state/hq-plans.state';
import { HqPlan } from '../state/plan-helpers';
import { ConfirmDialog } from './confirm-dialog';
import { SquadLogo } from './squad-logo';
import { useDraft } from './use-draft';

const SMALL_BUTTON_CLASS_NAME = 'h-10 px-3 sm:h-8.5';
const ICON_CLASS_NAME = 'w-11 px-0 has-[>svg]:px-0 sm:w-10';

const isLink = (value: string) => /^https?:\/\//i.test(value);

type StepProps = PropsWithChildren<{
  number: number;
  title: string;
  isDone: boolean;
  /** Цей крок зараз може зробити користувач. */
  isNext: boolean;
  aside?: ReactNode;
}>;

const Step: FC<StepProps> = ({ number, title, isDone, isNext, aside, children }) => (
  <div
    className={cn(
      CARD_CLASS_NAME,
      'flex min-w-0 flex-col gap-1.5 px-3.5 pt-2.5 pb-3 sm:gap-2.25 sm:px-4 sm:pt-3.25 sm:pb-3.5',
      isNext && 'bg-lime-700/18 ring-1 ring-lime-400/60 ring-inset',
    )}>
    <h3 className="flex items-center gap-2 text-[15px] leading-tight font-semibold text-zinc-300">
      <span
        aria-hidden
        className={cn(
          'grid size-5.5 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white',
          isDone ? 'bg-lime-700' : 'bg-white/14',
        )}>
        {isDone ? <CheckIcon className="size-3.5 stroke-3" /> : number}
      </span>
      {title}
      {aside}
    </h3>
    <div className="flex min-h-10 flex-wrap items-center gap-x-2.5 gap-y-2">{children}</div>
  </div>
);

const StepText: FC<{ title: ReactNode; hint?: string }> = ({ title, hint }) => (
  <div className="min-w-0 flex-[1_1_8rem] text-[19px] leading-[1.15] font-bold wrap-anywhere">
    {title}
    {hint && <p className="text-[15px] leading-tight font-normal text-zinc-300">{hint}</p>}
  </div>
);

const PlanUrlInput: FC<{ model: HqPlansState; plan: HqPlan }> = ({ model, plan }) => {
  const field = useDraft(plan.planUrl ?? '', async value => {
    const isSaved = await model.updatePlanUrl(plan.id, value);
    if (isSaved) toast.success('План збережено');
    return isSaved;
  });

  return (
    <input
      {...field}
      aria-label="Посилання на план або маркери"
      placeholder="Посилання або маркери"
      className={cn(FIELD_CLASS_NAME, 'min-w-0 flex-1 px-3')}
    />
  );
};

/** Три кроки підготовки: хто веде штаб, хто командує грою і де план. */
export const PlanCommand: FC<{ model: HqPlansState; plan: HqPlan; isAdmin: boolean }> = observer(
  ({ model, plan, isAdmin }) => {
    const [confirm, setConfirm] = useState<'squad' | 'commander' | null>(null);
    const user = session.user?.data;
    const { hqSquad, gameCommander } = plan;
    const planUrl = plan.planUrl?.trim() ?? '';
    const isInHqSquad = Boolean(plan.hqSquadId && plan.hqSquadId === user?.squad?.id);
    const isCommander = Boolean(plan.gameCommanderId && plan.gameCommanderId === user?.id);
    const canTakeCommand = isInHqSquad && !plan.gameCommanderId;

    const copyPlan = async () => {
      try {
        await navigator.clipboard.writeText(planUrl);
        toast.success('Скопійовано');
      } catch {
        toast.error('Не вдалося скопіювати');
      }
    };

    return (
      <section
        aria-label="Керування планом"
        className="mt-2.5 grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2 sm:gap-2.5 sm:max-lg:[&>:last-child]:col-span-full lg:grid-cols-3">
        <Step number={1} title="Штабний загін" isDone={Boolean(hqSquad)} isNext={!plan.hqSquadId}>
          {hqSquad ? (
            <>
              <SquadLogo url={hqSquad.logo?.url ?? model.getSquadLogo(hqSquad.id)} className="size-9.5" />
              <StepText title={hqSquad.tag} />
              {(isAdmin || isInHqSquad) && (
                <Button
                  type="button"
                  size="md"
                  variant="soft"
                  className={SMALL_BUTTON_CLASS_NAME}
                  disabled={model.isPlanUpdating}
                  aria-label="Зняти штабний загін"
                  onClick={() => setConfirm('squad')}>
                  Зняти
                </Button>
              )}
            </>
          ) : (
            <>
              <StepText title="Не призначено" hint="Штаб веде один із загонів сторони" />
              <Button
                type="button"
                size="md"
                className={SMALL_BUTTON_CLASS_NAME}
                disabled={model.isPlanUpdating}
                onClick={() => void model.assignHqSquad(plan.id)}>
                Взяти штаб
              </Button>
            </>
          )}
        </Step>

        <Step number={2} title="Командир гри" isDone={Boolean(gameCommander)} isNext={canTakeCommand}>
          {gameCommander ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={gameCommander.avatar?.url ?? '/images/avatar.jpg'}
                alt=""
                className="size-9.5 shrink-0 rounded-[9px] object-cover"
              />
              <StepText
                title={
                  <span className="[&_.text-neutral-400]:text-white [&_a]:whitespace-normal! max-sm:[&_a]:-my-2.5 max-sm:[&_a]:inline-block max-sm:[&_a]:py-2.5">
                    <UserNicknameText user={gameCommander} />
                  </span>
                }
                hint={isCommander ? 'Це ви: можете змінювати план' : undefined}
              />
              {(isCommander || isAdmin) && (
                <Button
                  type="button"
                  size="md"
                  variant="soft"
                  className={SMALL_BUTTON_CLASS_NAME}
                  disabled={model.isPlanUpdating}
                  aria-label="Зняти командира гри"
                  onClick={() => setConfirm('commander')}>
                  Зняти
                </Button>
              )}
            </>
          ) : (
            <>
              <StepText
                title="Не призначено"
                hint={
                  !hqSquad
                    ? 'Спочатку потрібен штабний загін'
                    : canTakeCommand
                      ? 'Командир розподіляє слоти'
                      : `Командира обирає [${hqSquad.tag}]`
                }
              />
              {canTakeCommand && (
                <Button
                  type="button"
                  size="md"
                  className={SMALL_BUTTON_CLASS_NAME}
                  disabled={model.isPlanUpdating}
                  onClick={() => void model.assignCommander(plan.id)}>
                  Стати командиром
                </Button>
              )}
            </>
          )}
        </Step>

        <Step
          number={3}
          title="План або маркери"
          isDone={Boolean(planUrl)}
          isNext={isCommander && !planUrl}
          aside={
            <a
              data-slot="button"
              href="https://arma-plan-maker.com"
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                FOCUS_RING_CLASS_NAME,
                'ml-auto rounded-sm text-lime-400 hover:underline max-sm:-my-3 max-sm:py-3',
              )}>
              Arma Plan Maker
            </a>
          }>
          {isCommander ? (
            <PlanUrlInput key={plan.id} model={model} plan={plan} />
          ) : isLink(planUrl) ? (
            <Button asChild size="md" className="min-w-0 flex-1">
              <a href={planUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLinkIcon aria-hidden />
                Відкрити план
              </a>
            </Button>
          ) : planUrl ? (
            <span title={planUrl} className="min-w-0 flex-1 truncate rounded-lg bg-black/28 px-3 py-2">
              {planUrl}
            </span>
          ) : (
            <StepText title="Ще не додано" hint="Додає командир гри" />
          )}
          {isCommander && isLink(planUrl) && (
            <Button asChild size="md" variant="soft" className={ICON_CLASS_NAME}>
              <a
                href={planUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Відкрити план"
                title="Відкрити план">
                <ExternalLinkIcon aria-hidden />
              </a>
            </Button>
          )}
          {planUrl && (
            <Button
              type="button"
              size="md"
              variant="soft"
              className={ICON_CLASS_NAME}
              aria-label="Скопіювати план"
              title="Скопіювати план"
              onClick={copyPlan}>
              <CopyIcon aria-hidden />
            </Button>
          )}
        </Step>

        <ConfirmDialog
          open={confirm === 'squad'}
          title="Зняти штабний загін?"
          description={
            gameCommander
              ? 'Разом із загоном буде знято й командира гри. Розподіл слотів залишиться.'
              : 'Штаб зможе взяти інший загін сторони.'
          }
          confirmLabel="Зняти"
          onClose={() => setConfirm(null)}
          onConfirm={() => void model.unassignHqSquad(plan.id)}
        />
        <ConfirmDialog
          open={confirm === 'commander'}
          title="Зняти командира гри?"
          description="План і розподіл слотів залишаться, але змінювати їх зможе лише новий командир."
          confirmLabel="Зняти"
          onClose={() => setConfirm(null)}
          onConfirm={() => void model.unassignCommander(plan.id)}
        />
      </section>
    );
  },
);
