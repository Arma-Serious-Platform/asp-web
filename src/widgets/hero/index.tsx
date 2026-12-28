import { FC } from 'react';

import { getSiteLogo } from '@/shared/lib/site-logo';
import { Button } from '@/shared/ui/atoms/button';
import { PAGE_GUTTER_CLASS_NAME, PAGE_WIDTH_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { ServerInfo } from '@/widgets/hero/ui/server-info';
import { SOCIAL_LINKS } from '@/widgets/layout/ui/social-links';

import { Schedule } from './ui/schedule';

const ACTION_CLASS_NAME = 'h-12 rounded-[10px] text-lg max-md:flex-1 md:h-13 md:min-w-50 md:px-6.5';

/** Перший екран головної: на всю висоту вікна за будь-якого розміру, розміри вмісту залежать і від висоти. */
export const Hero: FC<{ className?: string }> = ({ className }) => (
  <section
    aria-label="Virtual Tactical Games"
    className={cn(
      // Кадр під відео: його видно, поки відео вантажиться або якщо в системі вимкнено анімацію.
      'relative isolate flex min-h-svh w-full flex-col bg-black bg-[url("/media/hero-poster.webp")] bg-cover bg-center shadow-2xl shadow-black',
      // Шапка лежить поверх відео.
      'pt-16 pb-[clamp(10px,2.8svh,32px)] lg:pt-26',
      PAGE_GUTTER_CLASS_NAME,
      className,
    )}>
    <video
      aria-hidden
      className="absolute inset-0 -z-20 h-full w-full object-cover motion-reduce:hidden"
      src="/media/hero.webm"
      autoPlay
      muted
      loop
      playsInline
    />
    <div aria-hidden className="absolute inset-0 -z-10 bg-black/68" />

    <div className="flex flex-1 flex-col items-center justify-center py-[clamp(4px,calc(4svh-20px),24px)] text-center">
      {/* На дуже низькому екрані лишається логотип у шапці. */}
      <img
        className="aspect-square w-[clamp(60px,calc(36svh-168px),150px)] md:w-[clamp(72px,18svh,230px)] [@media(max-height:480px)]:hidden max-md:[@media(max-height:600px)]:hidden"
        src={getSiteLogo()}
        width={512}
        height={512}
        fetchPriority="high"
        alt=""
      />
      <h1 className="mt-1.5 text-[length:clamp(32px,min(10.6vw,7svh),60px)] leading-[0.94] font-extrabold tracking-[0.03em] text-balance uppercase indent-[0.03em] md:mt-2.5 md:text-[length:clamp(34px,min(6.2vw,11svh),116px)] md:tracking-[0.045em] md:indent-[0.045em]">
        Virtual Tactical Games
      </h1>
      <p className="mt-[clamp(6px,1.4svh,16px)] text-[length:clamp(20px,min(2.1vw,3.4svh),36px)] leading-tight text-zinc-200">
        Українська Arma III спільнота
      </p>
      <div className="mt-[clamp(14px,3svh,34px)] flex w-full max-w-120 justify-center gap-2 md:gap-2.5">
        <Button asChild size="md" className={ACTION_CLASS_NAME}>
          <a href="#installation-guide">Почати грати</a>
        </Button>
        <Button asChild variant="soft" size="md" className={ACTION_CLASS_NAME}>
          <a href={SOCIAL_LINKS.discord.href} target="_blank" rel="noopener noreferrer">
            <img src={SOCIAL_LINKS.discord.src} alt="" width={22} height={22} className="size-5.5" />
            Discord
          </a>
        </Button>
      </div>
    </div>

    <div
      className={cn(
        PAGE_WIDTH_CLASS_NAME,
        'grid grid-cols-1 rounded-2xl bg-[rgba(18,21,21,0.78)] backdrop-blur-md md:grid-cols-2',
      )}>
      <Schedule />
      <ServerInfo className="max-md:border-t max-md:border-white/10 md:border-l md:border-white/10" />
    </div>
  </section>
);
