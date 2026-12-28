import { observer } from 'mobx-react-lite';
import Image from 'next/image';
import Link from 'next/link';
import { FC, ReactNode } from 'react';

import { MessageContent } from '@/entities/comment/lexical-message';
import { SquadModel } from '@/entities/squad/squad.model';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { ROUTES } from '@/shared/config/routes';
import { SITE_LOGO } from '@/shared/lib/site-logo';
import { SquadJoinRequest } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';

import { RequestToJoinSquadButton } from './request-to-join';
import { SquadEmblem } from '@/entities/squad/ui/squad-emblem';
import { ACTION_CLASS_NAME } from '@/shared/ui/design-system';

type SquadDetailsProps = {
  squad: SquadModel;
  canRequestToJoin: boolean;
  pendingJoinRequest: SquadJoinRequest | null;
  onJoinRequestCreated: (request: SquadJoinRequest) => void;
};

type SquadsStats = { total: number; recruiting: number; active: number };

const STAGE_ACTION_CLASS_NAME = cn(ACTION_CLASS_NAME, 'max-sm:min-w-0 max-sm:flex-auto max-sm:px-2 max-sm:text-sm');

// Розмір підібрано так, щоб назва вміщалась у два рядки навіть на вузьких телефонах.
const getNameClassName = (name: string) => {
  if (name.length < 9) return 'text-7xl leading-none xl:text-8xl xl:leading-none';
  if (name.length < 15) return 'text-[length:min(13vw,3rem)] leading-none xl:text-7xl xl:leading-none';
  return 'text-[length:min(8.5vw,2.25rem)] leading-none xl:text-[3.375rem] xl:leading-none';
};

const Fact: FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <div className="min-w-0">
    <dt className="text-sm text-zinc-300">{label}</dt>
    <dd className="truncate text-lg leading-snug font-semibold">{children}</dd>
  </div>
);

type StageLayoutProps = {
  emblem: ReactNode;
  name: string;
  nameClassName: string;
  description: ReactNode;
  facts: ReactNode;
  actions?: ReactNode;
};

/**
 * Розкладка сцени. Емблема забирає вільну висоту екрана, а під назву, опис і кнопки місце
 * відведене завжди, тому між загонами нічого не стрибає.
 */
const StageLayout: FC<StageLayoutProps> = ({ emblem, name, nameClassName, description, facts, actions }) => (
  <div className="flex w-full flex-1 flex-col items-center justify-center">
    <div className="relative flex max-h-[min(30rem,70vw)] min-h-20 w-full flex-1 justify-center">
      <div className="absolute inset-y-0 aspect-square">{emblem}</div>
    </div>

    <div className="relative flex w-full animate-squad-text flex-col items-center motion-reduce:animate-none">
      <h2
        className={cn(
          'mt-2 flex min-h-18 max-w-full items-center font-extrabold tracking-tight text-balance wrap-anywhere xl:min-h-28 xl:short:min-h-20',
          nameClassName,
        )}>
        {name}
      </h2>

      <div className="mt-2 line-clamp-3 min-h-18 max-w-xl text-base xl:min-h-21 xl:text-lg short:line-clamp-2 short:min-h-12 xl:short:min-h-14">
        {description}
      </div>

      <dl className="mt-4 mb-5 flex max-w-full justify-center gap-6 sm:gap-10 short:mt-2 short:mb-3">{facts}</dl>

      {/* На телефоні кнопки завжди в один ряд, інакше висота сторінки стрибає між загонами */}
      <div className="flex min-h-12 w-full justify-center gap-2 sm:gap-2.5">{actions}</div>
    </div>
  </div>
);

const EMBLEM_GLOW_CLASS_NAME = 'pointer-events-none absolute inset-0 size-full scale-150 blur-3xl saturate-150';
const EMBLEM_CLASS_NAME = 'relative size-full animate-squad-emblem motion-reduce:animate-none';

const SquadDetails: FC<SquadDetailsProps> = observer(
  ({ squad, canRequestToJoin, pendingJoinRequest, onJoinRequestCreated }) => {
    const { data } = squad;
    // Головна кнопка одна: заявка, якщо її можна подати, інакше перехід до загону.
    const isJoinPrimary = canRequestToJoin && data.recruiting && !pendingJoinRequest;

    return (
      <StageLayout
        emblem={
          <>
            <SquadEmblem squad={data} size={108} eager className={cn(EMBLEM_GLOW_CLASS_NAME, 'opacity-50')} />
            <SquadEmblem
              squad={data}
              size={480}
              alt={`Емблема загону ${data.tag}`}
              eager
              className={EMBLEM_CLASS_NAME}
            />
          </>
        }
        name={data.name}
        nameClassName={cn('uppercase', getNameClassName(data.name))}
        description={
          data.description ? (
            <MessageContent
              textOnly
              message={data.description}
              // Абзаци опису стають суцільним текстом, щоб його можна було обрізати за рядками.
              className="inline text-base whitespace-normal xl:text-lg [&_br]:hidden [&_br+*]:before:content-['_'] [&_li]:inline [&_li]:after:content-['_'] [&_ol]:inline [&_ol]:p-0 [&_p]:inline [&_p]:whitespace-normal [&_p]:after:content-['_'] [&_ul]:inline [&_ul]:p-0"
            />
          ) : (
            <span className="text-zinc-300">Загін ще не розповів про себе</span>
          )
        }
        facts={
          <>
            <Fact label="Набір">
              <span className={cn(data.recruiting && 'text-lime-300')}>{data.recruiting ? 'Відкрито' : 'Закрито'}</span>
            </Fact>
            <Fact label="Активних">
              {data.activeCount ?? 0} із {squad.membersCount}
            </Fact>
            <Fact label="Командир">
              {data.leader ? <UserNicknameText user={{ ...data.leader, squad: null }} /> : '—'}
            </Fact>
          </>
        }
        actions={
          <>
            <RequestToJoinSquadButton
              squad={data}
              pendingRequest={pendingJoinRequest}
              onRequestCreated={onJoinRequestCreated}
              className={STAGE_ACTION_CLASS_NAME}
            />
            <Button asChild variant={isJoinPrimary ? 'secondary' : 'default'} className={STAGE_ACTION_CLASS_NAME}>
              <Link href={ROUTES.squadById(data.id)}>
                <span>
                  Переглянути<span className={cn(canRequestToJoin && 'max-sm:sr-only')}> загін</span>
                </span>
              </Link>
            </Button>
            {data.discordUrl && (
              <Button
                asChild
                variant="secondary"
                className={cn(STAGE_ACTION_CLASS_NAME, 'max-sm:w-11 max-sm:flex-none max-sm:px-0')}>
                <a href={data.discordUrl} target="_blank" rel="noopener noreferrer">
                  <Image src="/images/social/discord.svg" alt="" width={20} height={20} className="size-5 sm:hidden" />
                  <span className="max-sm:sr-only">Discord</span>
                </a>
              </Button>
            )}
          </>
        }
      />
    );
  },
);

/** Що видно, поки загін не обрано. */
const EmptyStage: FC<{ stats: SquadsStats }> = ({ stats }) => (
  <StageLayout
    emblem={
      <>
        <Image src={SITE_LOGO} alt="" width={108} height={108} className={cn(EMBLEM_GLOW_CLASS_NAME, 'opacity-15')} />
        <Image
          src={SITE_LOGO}
          alt=""
          width={384}
          height={384}
          loading="eager"
          draggable={false}
          className={cn(EMBLEM_CLASS_NAME, 'object-contain')}
        />
      </>
    }
    name="Оберіть загін"
    nameClassName={getNameClassName('Оберіть загін')}
    description="Натисніть на емблему, щоб дізнатися про загін, його командира та чи відкритий набір."
    facts={
      <>
        <Fact label="Загонів">{stats.total}</Fact>
        <Fact label="Набір відкрито">
          <span className="text-lime-300">{stats.recruiting}</span>
        </Fact>
        <Fact label="Активних гравців">{stats.active}</Fact>
      </>
    }
  />
);

export const SquadStage: FC<
  Omit<SquadDetailsProps, 'squad'> & { squad?: SquadModel; stats: SquadsStats; className?: string }
> = ({ squad, stats, className, ...detailsProps }) => (
  <section aria-live="polite" className={cn('flex min-w-0 flex-col items-center text-center', className)}>
    {/* key перезапускає анімацію появи при зміні загону */}
    {squad ? <SquadDetails key={squad.id} squad={squad} {...detailsProps} /> : <EmptyStage stats={stats} />}
  </section>
);
