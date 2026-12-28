import Image from 'next/image';
import Link from 'next/link';
import { FC } from 'react';

import { formatNewsDate } from '@/entities/news';
import { NEWS_TYPE_ICONS } from '@/entities/news/ui/news-type-badge';
import { ROUTES } from '@/shared/config/routes';
import { News } from '@/shared/sdk/news/news.schemas';
import { Button } from '@/shared/ui/atoms/button';
import { CARD_CLASS_NAME, FOCUS_RING_CLASS_NAME, HEADING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

const OtherNewsItem: FC<{ news: News }> = ({ news }) => {
  const Icon = NEWS_TYPE_ICONS[news.type] ?? NEWS_TYPE_ICONS.INFO;
  const image = news.image?.url;

  return (
    <Link
      data-slot="button"
      href={ROUTES.newsById(news.id)}
      className={cn(
        FOCUS_RING_CLASS_NAME,
        'grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/8',
      )}>
      <span
        className={cn(
          'relative grid h-13 place-items-center overflow-hidden rounded-lg',
          image ? 'bg-black' : 'bg-linear-to-b from-lime-700/55 to-lime-700/25',
        )}>
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="104px"
            className="object-cover"
            unoptimized={!image.startsWith('https')}
          />
        ) : (
          <Icon aria-hidden className="size-6.5 text-lime-200" />
        )}
      </span>
      <span className="min-w-0">
        <span className="block text-sm leading-[1.3] font-semibold text-lime-400">{formatNewsDate(news.date)}</span>
        <span className="line-clamp-2 text-[17px] leading-[1.22] font-bold wrap-anywhere">{news.title}</span>
      </span>
    </Link>
  );
};

type OtherNewsProps = {
  news: News[];
  hasMore: boolean;
};

export const OtherNews: FC<OtherNewsProps> = ({ news, hasMore }) => (
  <aside aria-labelledby="other-news-heading" className={cn(CARD_CLASS_NAME, 'px-2 pt-4 pb-2 md:px-3 md:pb-3')}>
    <h2 id="other-news-heading" className={cn(HEADING_CLASS_NAME, 'mb-2 px-2')}>
      Інші новини
    </h2>
    <div className="grid grid-cols-[minmax(0,1fr)] gap-0.5 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)]">
      {news.map(item => (
        <OtherNewsItem key={item.id} news={item} />
      ))}
    </div>
    {hasMore && (
      <Button asChild variant="soft" size="md" className="mt-2 w-full">
        <Link href={ROUTES.news}>Усі новини</Link>
      </Button>
    )}
  </aside>
);
