import Image from 'next/image';
import { FC } from 'react';

import { RequestToJoinSquadButton } from '@/app/squads/ui/request-to-join';
import { SquadModel } from '@/entities/squad/squad.model';
import { socialsConfig } from '@/features/user/change-socials/data';
import { SideType, SquadJoinRequest } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';

import { ACTION_CLASS_NAME, getSideTheme } from '@/shared/ui/design-system';
import { SquadDescription } from './squad-description';
import { SquadEmblem } from '@/entities/squad/ui/squad-emblem';

const HERO_ACTION_CLASS_NAME = cn(ACTION_CLASS_NAME, 'max-sm:flex-auto max-sm:px-3 max-sm:has-[>svg]:px-3');

// Розмір підібрано так, щоб назва вміщалась у два рядки і на вузьких телефонах.
const getNameClassName = (name: string) => {
  if (name.length < 9) return 'text-[length:min(17vw,5.25rem)] lg:text-[length:min(8vw,7.25rem)]';
  if (name.length < 15) return 'text-[length:min(13vw,4rem)] lg:text-[length:min(5.6vw,5rem)]';
  return 'text-[length:min(8.5vw,3.25rem)] lg:text-[length:min(4.4vw,3.875rem)]';
};

export const SquadHero: FC<{
  squad: SquadModel;
  canRequestToJoin: boolean;
  pendingJoinRequest: SquadJoinRequest | null;
  onJoinRequestCreated: (request: SquadJoinRequest) => void;
}> = ({ squad, canRequestToJoin, pendingJoinRequest, onJoinRequestCreated }) => {
  const { data, sideType } = squad;
  const theme = getSideTheme(sideType);
  const isRed = sideType === SideType.RED;
  const socials = socialsConfig.flatMap(({ key, label, icon }) => {
    const url = data[key];
    return url ? [{ key, label, icon, url }] : [];
  });
  // На телефоні кілька посилань лишаються іконками, щоб кнопки стояли в один ряд.
  const isSocialCompact = canRequestToJoin || socials.length > 1;
  const membersCount = data._count?.members ?? data.members?.length ?? 0;

  // Емблема й текст стоять біля протилежних країв, під кнопками навігації. У червоних — дзеркально.
  return (
    <section
      className={cn(
        'group/hero flex flex-col gap-2 pt-1 pb-4 text-center lg:grid lg:items-start lg:gap-14 lg:pt-2 lg:pb-5',
        isRed
          ? 'lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:text-left'
          : 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:text-right',
      )}>
      <div
        className={cn(
          'relative aspect-square w-[min(46vw,15rem)] self-center lg:w-[min(100%,clamp(15rem,34vh,22rem))] lg:self-start',
          // Поруч із розгорнутим описом емблема лишається на екрані.
          'lg:group-has-data-[expanded=true]/hero:sticky lg:group-has-data-[expanded=true]/hero:top-32',
          isRed && 'lg:order-2 lg:justify-self-end',
        )}>
        <SquadEmblem
          squad={data}
          size={108}
          eager
          className="pointer-events-none absolute inset-0 size-full scale-[1.35] opacity-50 blur-3xl saturate-150"
        />
        <SquadEmblem
          squad={data}
          size={352}
          alt={`Емблема загону ${data.tag}`}
          eager
          trimTo={isRed ? 'right' : 'left'}
          className="absolute inset-0 size-full rounded-2xl"
        />
      </div>

      <div className="relative min-w-0">
        <p className={cn('font-semibold lg:mb-1 lg:text-lg', theme.text)}>
          {sideType === SideType.UNASSIGNED ? 'Незалежний загін' : data.side?.name}
        </p>
        <h1
          className={cn(
            'leading-[0.96]! font-extrabold tracking-tight text-balance wrap-anywhere uppercase',
            getNameClassName(data.name),
          )}>
          {data.name}
        </h1>

        {data.description ? (
          <SquadDescription
            description={data.description}
            align={isRed ? 'left' : 'right'}
            buttonClassName={theme.text}
          />
        ) : (
          <p className="mt-1.5 text-zinc-300 lg:mt-3 lg:text-lg">Загін ще не розповів про себе</p>
        )}

        <div
          className={cn(
            'mt-2 flex flex-col gap-2 lg:mt-3.5 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-6',
            !isRed && 'lg:justify-end',
          )}>
          <p className="text-zinc-300 lg:order-last">
            <b className="text-xl text-white">{data.activeCount ?? 0}</b> активних із {membersCount}
            {!canRequestToJoin && (
              <span className={cn('ml-4', data.recruiting ? 'text-lime-300' : 'text-zinc-300')}>
                {data.recruiting ? 'Набір відкрито' : 'Набір закрито'}
              </span>
            )}
          </p>
          {(canRequestToJoin || socials.length > 0) && (
            <div
              className={cn(
                'flex flex-wrap justify-center gap-2 sm:gap-2.5',
                isRed ? 'lg:justify-start' : 'lg:justify-end',
              )}>
              <RequestToJoinSquadButton
                squad={data}
                pendingRequest={pendingJoinRequest}
                onRequestCreated={onJoinRequestCreated}
                className={HERO_ACTION_CLASS_NAME}
              />
              {socials.map(social => (
                <Button
                  key={social.key}
                  asChild
                  variant="secondary"
                  className={cn(HERO_ACTION_CLASS_NAME, isSocialCompact && 'max-sm:w-11 max-sm:flex-none max-sm:px-0')}>
                  <a href={social.url} target="_blank" rel="noopener noreferrer">
                    <Image src={social.icon} alt="" width={20} height={20} className="size-5" />
                    <span className={cn(isSocialCompact && 'max-sm:sr-only')}>{social.label}</span>
                  </a>
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
