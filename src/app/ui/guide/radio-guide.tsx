import { DownloadIcon } from 'lucide-react';
import { FC } from 'react';

import { Button } from '@/shared/ui/atoms/button';
import { CodeCopy } from '@/shared/ui/organisms/code-copy';

import { GUIDE_LINKS, TEAM_SPEAK_ADDRESS } from './data';
import { GuideExternalLink, GuideStep, GuideWarning } from './guide-step';

/** TeamSpeak 3 і плагін рації. */
export const RadioGuide: FC = () => (
  <ol>
    <GuideStep
      number={1}
      title="Завантажте TeamSpeak 3"
      action={<GuideExternalLink href={GUIDE_LINKS.teamSpeak}>Сайт TeamSpeak 3</GuideExternalLink>}>
      <p>Перейдіть на офіційний сайт TeamSpeak 3 для завантаження та встановлення програми.</p>
    </GuideStep>
    <GuideStep
      number={2}
      title="Встановіть плагін Task Force Radio"
      action={
        <Button asChild size="md">
          <a download href={GUIDE_LINKS.radioPlugin}>
            <DownloadIcon aria-hidden />
            Завантажити плагін
          </a>
        </Button>
      }>
      <p>
        Після завантаження TeamSpeak 3 обов’язково встановіть плагін рації. Для цього відкрийте файл за допомогою
        TeamSpeak 3 та виконайте встановлення.
      </p>
    </GuideStep>
    <GuideStep number={3} title="Вимкніть плагін Overwolf">
      <p>Вимкніть або видаліть плагін Overwolf у TeamSpeak 3.</p>
      <GuideWarning>Використання цього плагіну заборонено правилами проєкту!</GuideWarning>
    </GuideStep>
    <GuideStep
      number={4}
      title="Підключіться до сервера TeamSpeak 3"
      action={
        <div className="grid gap-1">
          <span className="text-sm text-zinc-400">TeamSpeak IP</span>
          <CodeCopy
            string={TEAM_SPEAK_ADDRESS}
            label="адресу TeamSpeak"
            className="w-full justify-between text-[17px] md:min-h-10"
          />
        </div>
      }>
      <p>Використовуйте нікнейм, який відповідає вашому нікнейму в Discord.</p>
    </GuideStep>
  </ol>
);
