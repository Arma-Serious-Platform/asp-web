'use client';

import { observer } from 'mobx-react-lite';
import Image from 'next/image';
import Link from 'next/link';
import { FC, useEffect } from 'react';

import { MissionModel } from '@/entities/mission/mission.model';
import { ROUTES } from '@/shared/config/routes';
import { State, User } from '@/shared/sdk/types';
import { cn } from '@/shared/utils/cn';

import { UserProfileState } from '../state/user-profile.state';
import { BLOCK_CLASS_NAME, getSideTheme, HEADING_CLASS_NAME, TEXT_BUTTON_CLASS_NAME } from '@/shared/ui/design-system';

/** Останні місії, які створив гравець. Якщо їх немає, блок не показується. */
export const ProfileMissions: FC<{ model: UserProfileState; user: User }> = observer(({ model, user }) => {
  const { missions, total } = model.missions;

  useEffect(() => {
    void model.missions.load(user.id);
  }, [model, user.id]);

  if (missions.length === 0) return null;

  return (
    <section className={BLOCK_CLASS_NAME}>
      <h2 className={HEADING_CLASS_NAME}>Створені місії</h2>

      <ul className="mt-1.5">
        {missions.map(mission => {
          const image = mission.image?.url;
          const details = [
            mission.island?.name,
            MissionModel.missionTypeLabels[mission.missionType],
            mission.authorId !== user.id && 'співавтор',
            mission.state === State.ARCHIVED && 'в архіві',
          ].filter(Boolean);

          return (
            <li key={mission.id}>
              <Link
                href={ROUTES.missions.id(mission.id)}
                className="group/mission flex items-center gap-3.5 rounded-lg py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-lime-500">
                <Image
                  src={image || '/images/logo.webp'}
                  alt=""
                  width={80}
                  height={48}
                  unoptimized={!image?.startsWith('https')}
                  className={cn(
                    'h-12 w-20 shrink-0 rounded-lg bg-black/30',
                    image ? 'object-cover' : 'object-contain p-1.5',
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-lg leading-snug font-semibold wrap-anywhere group-hover/mission:underline">
                    {mission.name}
                  </span>
                  <span className="block leading-snug text-zinc-300">{details.join(', ')}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {total > missions.length && (
        <Link
          href={`${ROUTES.missions.root}?authorId=${user.id}`}
          className={cn(TEXT_BUTTON_CLASS_NAME, 'inline-flex items-center', getSideTheme(user.squad?.side?.type).text)}>
          Усі місії: {total}
        </Link>
      )}
    </section>
  );
});
