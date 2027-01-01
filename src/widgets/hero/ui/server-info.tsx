'use client';

import { observer } from 'mobx-react-lite';
import { FC, useEffect } from 'react';

import { CodeCopy } from '@/shared/ui/organisms/code-copy';
import { cn } from '@/shared/utils/cn';

import { serverInfoState, ServerInfoState } from '../state/server-info.state';
import { HeroFact } from './hero-fact';
import { HERO_CELL_CLASS_NAME, HERO_CELL_HEADER_CLASS_NAME, HERO_CELL_TITLE_CLASS_NAME } from './styles';

const NO_VALUE = '—';

/** Висота рядка з даними: завантаження і відповідь займають однакове місце, щоб сторінка не стрибала. */
const BODY_CLASS_NAME = 'min-h-11 md:min-h-11.5';

/** Стан ігрового сервера: гравці, карта й місія або пояснення, чому їх немає. */
export const ServerInfo: FC<{
  className?: string;
  state?: ServerInfoState;
}> = observer(({ className, state = serverInfoState }) => {
  useEffect(() => {
    void state.fetchServers();
  }, [state]);

  const { server } = state;

  if (!server && !state.isLoaded) {
    return (
      <div role="status" aria-label="Завантаження стану сервера" className={cn(HERO_CELL_CLASS_NAME, className)}>
        <div className="h-11 w-3/5 rounded-lg bg-white/10 motion-safe:animate-pulse md:h-9" />
        <div className={cn('rounded-lg bg-white/10 motion-safe:animate-pulse', BODY_CLASS_NAME)} />
      </div>
    );
  }

  if (!server) {
    return (
      <div className={cn(HERO_CELL_CLASS_NAME, className)}>
        <div className={HERO_CELL_HEADER_CLASS_NAME}>
          <h2 className={cn(HERO_CELL_TITLE_CLASS_NAME, 'max-md:min-h-11')}>
            <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-zinc-400" />
            Сервер
          </h2>
        </div>
        <p className={cn('leading-snug text-zinc-300', BODY_CLASS_NAME)}>
          Не вдалося отримати дані про сервер. Спробуйте оновити сторінку пізніше.
        </p>
      </div>
    );
  }

  const { info } = server;
  const mission = info?.game || NO_VALUE;
  const map = info?.map || NO_VALUE;

  return (
    <div className={cn(HERO_CELL_CLASS_NAME, className)}>
      <div className={HERO_CELL_HEADER_CLASS_NAME}>
        <h2 className={HERO_CELL_TITLE_CLASS_NAME}>
          <span
            aria-hidden
            className={cn(
              'size-2.5 shrink-0 rounded-full',
              info ? 'bg-lime-500 ring-4 ring-lime-500/22' : 'bg-zinc-400',
            )}
          />
          <span title={server.name} className="line-clamp-2 min-w-0 wrap-anywhere">
            {server.name}
          </span>
        </h2>
        <CodeCopy string={`${server.ip}:${server.port}`} label="адресу сервера" className="shrink-0" />
      </div>
      {info ? (
        <dl
          className={cn(
            // Праворуч унизу на телефоні лежить кнопка снігу.
            'grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1.5fr)] gap-x-3.5 max-md:pr-9 lg:grid-cols-[minmax(0,0.8fr)_repeat(2,minmax(0,1.35fr))] lg:gap-x-5',
            BODY_CLASS_NAME,
          )}>
          <HeroFact label="Гравці">
            {info.players ?? NO_VALUE}
            <span className="font-normal text-zinc-400"> / {info.maxPlayers ?? NO_VALUE}</span>
          </HeroFact>
          <HeroFact label="Карта" title={map}>
            {map}
          </HeroFact>
          <HeroFact label="Місія" title={mission}>
            {mission}
          </HeroFact>
        </dl>
      ) : (
        <p className={cn('leading-snug text-zinc-300', BODY_CLASS_NAME)}>
          Сервер зараз не відповідає. Можливо, він вимкнений між іграми.
        </p>
      )}
    </div>
  );
});
