'use client';

import { Tabs } from '@base-ui/react/tabs';
import { ArrowRightIcon, CheckIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { FC, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { session } from '@/entities/session/session.state';
import { Button } from '@/shared/ui/atoms/button';
import { CARD_CLASS_NAME, FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import { AccountGuide } from './guide/account-guide';
import { ModsGuide } from './guide/mods-guide';
import { RadioGuide } from './guide/radio-guide';
import { SECTION_CLASS_NAME, SECTION_TITLE_CLASS_NAME } from './styles';

const PARTS = [
  {
    title: 'Реєстрація та Steam ID',
    shortTitle: 'Реєстрація',
    description: 'Акаунт на сайті',
    Content: AccountGuide,
  },
  {
    title: 'Встановлення збірки',
    shortTitle: 'Збірка',
    description: 'Моди для Arma 3',
    Content: ModsGuide,
  },
  {
    title: 'Task Force Radio',
    shortTitle: 'Рація',
    description: 'Зв’язок у TeamSpeak 3',
    Content: RadioGuide,
  },
];

/** «Як почати грати»: три частини, відкрита одна. У кого вже підключено Steam, той починає зі збірки. */
export const InstallationGuide: FC = observer(() => {
  const sectionRef = useRef<HTMLElement>(null);
  const isAccountReady = Boolean(session.user?.data?.steamId);
  const [activePart, setActivePart] = useState(isAccountReady ? 1 : 0);

  const openPart = (part: number) => {
    // Прокрутка рахує висоту вже відкритої частини, а не попередньої.
    flushSync(() => setActivePart(part));
    sectionRef.current?.scrollIntoView();
    sectionRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[part]?.focus({ preventScroll: true });
  };

  return (
    <section ref={sectionRef} id="installation-guide" className={SECTION_CLASS_NAME}>
      <h2 className={SECTION_TITLE_CLASS_NAME}>Як почати грати</h2>
      <Tabs.Root value={activePart} onValueChange={setActivePart} className="mt-3.5 md:mt-4.5">
        <Tabs.List activateOnFocus aria-label="Частини інструкції" className="grid grid-cols-3 gap-1.5 md:gap-2">
          {PARTS.map(({ title, shortTitle, description }, index) => {
            const isActive = index === activePart;

            return (
              <Tabs.Tab
                key={title}
                value={index}
                className={cn(
                  'flex min-h-21 cursor-pointer flex-col items-start justify-between gap-2 rounded-[14px] p-3 text-left transition-colors md:min-h-19.5 md:flex-row md:items-center md:justify-start md:gap-3 md:px-3.5 md:py-2.5 lg:gap-4 lg:px-5',
                  isActive ? 'bg-lime-700' : 'bg-white/5.5 hover:bg-white/12',
                  FOCUS_RING_CLASS_NAME,
                )}>
                <span
                  aria-hidden
                  className={cn(
                    'text-[38px] leading-[0.8] font-extrabold tracking-tighter md:text-[50px]',
                    isActive ? 'text-white' : 'text-zinc-500',
                  )}>
                  {index + 1}
                </span>
                <span className="min-w-0 text-[17px] leading-tight font-bold md:hidden">{shortTitle}</span>
                <span className="min-w-0 flex-1 max-md:hidden">
                  <span className="block text-lg leading-tight font-bold lg:text-xl">{title}</span>
                  <span className={cn('mt-0.5 block text-[15px]', isActive ? 'text-white' : 'text-zinc-300')}>
                    {description}
                  </span>
                </span>
                {index === 0 && isAccountReady && (
                  <CheckIcon
                    role="img"
                    aria-label="Виконано"
                    className={cn('size-6 shrink-0 max-lg:hidden', isActive ? 'text-white' : 'text-lime-400')}
                  />
                )}
              </Tabs.Tab>
            );
          })}
        </Tabs.List>
        {PARTS.map(({ title, Content }, index) => {
          const nextPart = PARTS.at(index + 1);

          return (
            <Tabs.Panel
              key={title}
              value={index}
              // Текст усіх частин лишається на сторінці: його бачать пошукові системи.
              keepMounted
              className={cn(CARD_CLASS_NAME, 'mt-2', FOCUS_RING_CLASS_NAME)}>
              <Content />
              {nextPart && (
                <div className="flex justify-end border-t border-white/8 px-4 pt-3 pb-4 md:px-6 md:py-3.5">
                  <Button
                    variant="soft"
                    size="md"
                    className="max-md:w-full md:min-w-57.5"
                    onClick={() => openPart(index + 1)}>
                    Далі: {nextPart.title}
                    <ArrowRightIcon aria-hidden />
                  </Button>
                </div>
              )}
            </Tabs.Panel>
          );
        })}
      </Tabs.Root>
    </section>
  );
});
