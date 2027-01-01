'use client';

import { CheckIcon, ExternalLinkIcon, FolderIcon, FolderOpenIcon } from 'lucide-react';
import { FC, useState } from 'react';

import { Button } from '@/shared/ui/atoms/button';
import { CodeCopy } from '@/shared/ui/organisms/code-copy';
import { cn } from '@/shared/utils/cn';

import { YoutubeVideo } from '../youtube-video';
import { GUIDE_LINKS, GUIDE_VIDEO_ID, STEAM_MODS, SYNC_KEYS } from './data';
import { GUIDE_STEP_WIDE_CLASS_NAME, GuideExternalLink, GuideStep } from './guide-step';

/** Теки, які радимо створити, і ключ для кожної. */
const SyncFolders: FC = () => (
  <div className={cn('mt-3 overflow-hidden rounded-xl bg-black/26', GUIDE_STEP_WIDE_CLASS_NAME)}>
    <p className="flex items-center gap-2.5 px-3.5 py-2.5 font-semibold text-white">
      <FolderOpenIcon aria-hidden className="size-4.5 text-amber-400" />
      VTG Pack
    </p>
    <ul>
      {SYNC_KEYS.map(({ title, key }) => (
        <li
          key={key}
          className="grid grid-cols-[18px_minmax(0,1fr)] items-center gap-x-2.5 border-t border-white/7 py-1.5 pr-2 pl-3.5 md:grid-cols-[18px_86px_minmax(0,1fr)] md:pl-8.5 lg:max-xl:grid-cols-[18px_minmax(0,1fr)]">
          <FolderIcon aria-hidden className="size-4.5 text-amber-400" />
          <b className="whitespace-nowrap">{title}</b>
          <CodeCopy
            string={key}
            label={`ключ ${title}`}
            className="justify-between bg-transparent text-[13px] hover:bg-white/10 max-md:col-span-full max-md:-mx-1.5 max-md:pl-1.5 md:justify-self-end md:text-sm lg:max-xl:col-start-2 lg:max-xl:-ml-3 lg:max-xl:justify-self-start"
          />
        </li>
      ))}
    </ul>
  </div>
);

const SYNC_OPTIONS = [
  { title: 'Зберігати видалені файли в архіві', hint: 'зняти', isOn: false },
  { title: 'Перезаписувати змінені файли', hint: 'поставити', isOn: true },
];

/** Який вигляд мають мати дві галочки в налаштуваннях роздачі. */
const SyncOptions: FC = () => (
  <ul className={cn('mt-2.5 grid gap-1.5', GUIDE_STEP_WIDE_CLASS_NAME)}>
    {SYNC_OPTIONS.map(({ title, hint, isOn }) => (
      <li key={title} className="flex items-center gap-2.5 font-semibold text-white">
        <span
          aria-hidden
          className={cn(
            'grid size-5 shrink-0 place-items-center rounded-[5px]',
            isOn ? 'bg-lime-700' : 'border-2 border-zinc-400',
          )}>
          {isOn && <CheckIcon className="size-3.5 stroke-[3.4]" />}
        </span>
        <span>
          {title} <span className="font-normal text-zinc-300">({hint})</span>
        </span>
      </li>
    ))}
  </ul>
);

const SteamMods: FC = () => (
  <ul className={cn('mt-3 grid gap-1.5 min-[360px]:grid-cols-2', GUIDE_STEP_WIDE_CLASS_NAME)}>
    {STEAM_MODS.map(({ title, href, isOptional }) => (
      <li key={href}>
        <Button
          asChild
          variant="soft"
          size="md"
          className="h-full min-h-11 w-full justify-between px-3 py-1 text-left leading-tight whitespace-normal has-[>svg]:px-3 sm:h-full sm:min-h-10">
          <a href={href} target="_blank" rel="noopener noreferrer">
            <span>
              {title}
              {isOptional && <span className="text-[15px] font-normal text-zinc-300"> (опційно)</span>}
            </span>
            <ExternalLinkIcon aria-hidden className="text-zinc-400 max-md:hidden" />
          </a>
        </Button>
      </li>
    ))}
  </ul>
);

/** Встановлення збірки: на комп'ютері дві колонки, на телефоні спершу відео, далі кроки по порядку. */
export const ModsGuide: FC = () => {
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  return (
    <div className="grid lg:grid-cols-2">
      <ol className="max-lg:order-2">
        <GuideStep
          number={1}
          title="Завантажте Resilio Sync"
          isActionBelow
          action={<GuideExternalLink href={GUIDE_LINKS.resilioSync}>Сайт Resilio Sync</GuideExternalLink>}>
          <p>Перейдіть на офіційний сайт Resilio Sync та встановіть програму.</p>
        </GuideStep>
        <GuideStep number={2} title="Додайте роздачу модів" isActionBelow>
          <p>
            Натисніть на плюсик у верхньому лівому куті Resilio Sync і виберіть <b>«Ввести ключ або посилання»</b>.
            Введіть ключ моду.
          </p>
          <p>
            Рекомендуємо створити теку для всіх модів, а в ній підтеку <b>під кожний окремий ключ</b>:
          </p>
          <SyncFolders />
        </GuideStep>
        <GuideStep number={3} title="Налаштуйте параметри" isActionBelow>
          <p>
            Правою кнопкою миші на роздачі оберіть <b>«Налаштування»</b> і перевірте дві галочки:
          </p>
          <SyncOptions />
        </GuideStep>
      </ol>
      <div className="contents lg:block lg:border-l lg:border-white/8">
        <div className="px-4 pt-4 pb-1 max-lg:order-1 md:px-6 md:pt-5 lg:pb-4.5">
          <YoutubeVideo
            id={GUIDE_VIDEO_ID}
            title="Відеогайд встановлення збірки VTG"
            isPlaying={isVideoPlaying}
            onPlay={() => setIsVideoPlaying(true)}
            className="aspect-video rounded-xl"
          />
          <p className="mt-2.5 leading-snug font-semibold">Відеогайд встановлення збірки VTG</p>
        </div>
        <ol start={4} className="border-t border-white/8 max-lg:order-3">
          <GuideStep number={4} title="Додайте моди до Arma 3" isActionBelow>
            <p>
              Відкрийте лаунчер Arma 3, перейдіть в <b>«Mods»</b> та додайте завантажені моди через <b>«Local Mods»</b>.
            </p>
          </GuideStep>
          <GuideStep number={5} title="Встановіть моди зі Steam Workshop" isActionBelow>
            <p>Завантажте моди зі Steam Workshop:</p>
            <div className={cn('mt-3 grid md:justify-start', GUIDE_STEP_WIDE_CLASS_NAME)}>
              <GuideExternalLink href={GUIDE_LINKS.steamCollection} variant="default">
                Колекція VTG у Steam
              </GuideExternalLink>
            </div>
            <SteamMods />
          </GuideStep>
        </ol>
      </div>
    </div>
  );
};
