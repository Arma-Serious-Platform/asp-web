import Image from 'next/image';
import { FC } from 'react';

import { formatNewsDate, NEWS_TYPE_LABELS } from '@/entities/news';
import { NEWS_TYPE_ICONS } from '@/entities/news/ui/news-type-badge';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { News } from '@/shared/sdk/news/news.schemas';
import { CARD_CLASS_NAME, EYEBROW_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

const LONG_TITLE_LENGTH = 50;
const META_LABEL_CLASS_NAME = 'text-sm leading-[1.3] text-zinc-400';
const META_VALUE_CLASS_NAME = 'text-[17px] leading-[1.35] font-semibold';

const NewsAuthorInfo: FC<{ author: NonNullable<News['author']> }> = ({ author }) => {
  const avatar = author.avatar?.url || '/images/avatar.jpg';

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Image
        src={avatar}
        alt=""
        width={40}
        height={40}
        className="size-10 shrink-0 rounded-full object-cover"
        unoptimized={!avatar.startsWith('https')}
      />
      <div className="min-w-0">
        <p className={META_LABEL_CLASS_NAME}>Автор</p>
        <p className={META_VALUE_CLASS_NAME}>
          <UserNicknameText
            user={author}
            className="inline-block max-w-full whitespace-normal! wrap-anywhere max-md:-my-2.5 max-md:py-2.5"
          />
        </p>
      </div>
    </div>
  );
};

/** Шапка новини. Обкладинку показуємо цілою (2:1), без неї шапка нижча й підсвічена лаймом. */
export const NewsHeader: FC<{ news: News }> = ({ news }) => {
  const Icon = NEWS_TYPE_ICONS[news.type] ?? NEWS_TYPE_ICONS.INFO;
  const image = news.image?.url;
  const isLongTitle = news.title.length > LONG_TITLE_LENGTH;

  return (
    <header
      className={cn(
        CARD_CLASS_NAME,
        'grid grid-cols-[minmax(0,1fr)] overflow-hidden',
        image
          ? 'md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]'
          : 'bg-linear-100 from-lime-700/42 via-lime-700/10 via-55% to-transparent',
      )}>
      <div
        className={cn(
          'flex min-w-0 flex-col justify-center gap-2.5 px-4 pt-4.5 pb-5 md:gap-3 md:px-6 md:py-6.5 lg:px-8 2xl:px-10',
          !image && 'md:py-8',
        )}>
        <p className={cn(EYEBROW_CLASS_NAME, 'flex items-center gap-2')}>
          <Icon aria-hidden className="size-5 shrink-0" />
          {NEWS_TYPE_LABELS[news.type]}
        </p>
        <h1
          className={cn(
            isLongTitle
              ? 'text-[1.75rem] lg:text-[2.25rem] 2xl:text-[2.625rem]'
              : 'text-[2rem] md:text-[2.125rem] lg:text-[2.75rem] 2xl:text-[3.125rem]',
            'leading-[1.05] font-extrabold tracking-tight text-balance wrap-anywhere',
          )}>
          {news.title}
        </h1>
        <div className="mt-1 flex flex-wrap gap-x-7.5 gap-y-2.5">
          <div>
            <p className={META_LABEL_CLASS_NAME}>Опубліковано</p>
            <p className={META_VALUE_CLASS_NAME}>{formatNewsDate(news.date)}</p>
          </div>
          {news.author && <NewsAuthorInfo author={news.author} />}
        </div>
      </div>

      {image && (
        <div className="flex items-center bg-black max-md:order-first">
          {/* Текст буває вищим за обкладинку: вона лишається 2:1, а не обрізається з боків. */}
          <div className="relative aspect-2/1 w-full">
            <Image
              src={image}
              alt=""
              fill
              loading="eager"
              sizes="(min-width: 1536px) 670px, (min-width: 768px) 45vw, 100vw"
              className="object-cover"
              unoptimized={!image.startsWith('https')}
            />
          </div>
        </div>
      )}
    </header>
  );
};
