'use client';

import { FC, useState } from 'react';

import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';
import { SOCIAL_LINKS } from '@/widgets/layout/ui/social-links';

import { SECTION_CLASS_NAME, SECTION_TITLE_CLASS_NAME } from './styles';
import { YoutubeVideo } from './youtube-video';

const VIDEO_IDS = ['FM8vrA0lxJk', '1gkel2PLFbQ', 'fkB43EAEV-E'];

const CHANNELS = [SOCIAL_LINKS.youtube, SOCIAL_LINKS.tiktok];

export const CommunityMedia: FC = () => {
  /** На телефоні це відео більше за інші. */
  const [mainId, setMainId] = useState(VIDEO_IDS[0]);
  /** Грає лише одне відео: увімкнене зупиняє попереднє. */
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <section
      id="media"
      className={cn(
        SECTION_CLASS_NAME,
        'grid items-center gap-3 min-[520px]:grid-cols-[minmax(0,1fr)_auto] min-[520px]:gap-x-6 min-[520px]:gap-y-4.5',
      )}>
      <h2 className={SECTION_TITLE_CLASS_NAME}>Медіа спільноти VTG</h2>
      <div className="flex gap-2 max-[519px]:order-last">
        {CHANNELS.map(channel => (
          <Button key={channel.alt} asChild variant="soft" size="md" className="min-w-31 max-[519px]:flex-1">
            <a href={channel.href} target="_blank" rel="noopener noreferrer">
              <img src={channel.src} alt="" width={20} height={20} className="size-5" />
              {channel.alt}
            </a>
          </Button>
        ))}
      </div>
      <div className="col-span-full grid grid-cols-2 gap-2 min-[520px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] min-[520px]:gap-3 md:grid-cols-3">
        {VIDEO_IDS.map((id, index) => {
          const isMain = id === mainId;

          return (
            <YoutubeVideo
              key={id}
              id={id}
              title={`Відео спільноти VTG ${index + 1}`}
              isPlaying={isMain && isPlaying}
              onPlay={() => {
                setMainId(id);
                setIsPlaying(true);
              }}
              className={cn(
                'aspect-square rounded-2xl',
                isMain &&
                  'max-md:-order-1 max-[519px]:col-span-2 min-[520px]:max-md:row-span-2 min-[520px]:max-md:aspect-auto min-[520px]:max-md:h-full',
              )}
              playClassName={cn(!isMain && 'max-md:size-13')}
            />
          );
        })}
      </div>
    </section>
  );
};
