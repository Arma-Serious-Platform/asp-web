import dayjs from 'dayjs';
import uk from 'dayjs/locale/uk';
import Image from 'next/image';
import Link from 'next/link';
import { FC } from 'react';

import { getMessageText } from '@/entities/comment/lexical-message';
import { NEWS_TYPE_LABELS } from '@/entities/news/news.model';
import { ROUTES } from '@/shared/config/routes';
import { MissionCommentMessage } from '@/shared/sdk/api-model';
import { News } from '@/shared/sdk/news/news.schemas';
import { CARD_CLASS_NAME, FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import { NEWS_TYPE_ICONS } from './news-type-badge';

/** «2 вересня», а для інших років «2 вересня 2025». */
export const formatNewsDate = (value: News['date']) => {
  const date = dayjs(value).locale(uk);

  return date.format(date.year() === dayjs().year() ? 'D MMMM' : 'D MMMM YYYY');
};

type TextNode = { type?: string; text?: string; children?: TextNode[] };

/** Текст вузла. Абзаци й перенесені рядки розділяємо пробілом, щоб слова не злипалися. */
const collectText = ({ type, text, children }: TextNode): string => {
  if (type === 'linebreak') return ' ';

  return text ?? `${(children ?? []).map(collectText).join('')} `;
};

/** Короткий опис одним рядком. Заголовок, повторений на початку опису, прибираємо. */
const getPreviewText = ({ shortDescription, title }: News) => {
  if (!shortDescription) return '';

  const { root } = shortDescription as { root?: TextNode };
  const text = root ? collectText(root) : getMessageText(shortDescription as MissionCommentMessage);
  const preview = text.replace(/\s+/g, ' ').trim();

  return preview.startsWith(title) ? preview.slice(title.length).trim() : preview;
};

/** Новина у списку. Уся картка веде на сторінку новини. */
export const NewsCard: FC<{ news: News; id?: string }> = ({ news, id }) => {
  const Icon = NEWS_TYPE_ICONS[news.type] ?? NEWS_TYPE_ICONS.INFO;
  const image = news.image?.url;
  const text = getPreviewText(news);

  return (
    <Link
      id={id}
      data-slot="button"
      href={ROUTES.newsById(news.id)}
      className={cn(
        CARD_CLASS_NAME,
        FOCUS_RING_CLASS_NAME,
        'grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-3.5 p-2.5 text-white transition-colors hover:bg-white/10 xl:grid-cols-[10rem_minmax(0,1fr)]',
      )}>
      <span
        className={cn(
          'relative grid h-20 place-items-center overflow-hidden rounded-[10px] xl:h-23',
          image ? 'bg-black' : 'bg-linear-to-b from-lime-700/55 to-lime-700/25',
        )}>
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 1280px) 160px, 96px"
            className="object-contain"
            unoptimized={!image.startsWith('https')}
          />
        ) : (
          <Icon aria-hidden className="size-8 text-lime-200" />
        )}
      </span>
      <span className="grid min-w-0 gap-0.5">
        <span className="text-sm leading-[1.3] font-semibold text-lime-400">
          {NEWS_TYPE_LABELS[news.type]} · {formatNewsDate(news.date)}
        </span>
        <span className="text-[19px] leading-[1.2] font-bold wrap-anywhere">{news.title}</span>
        {text && <span className="line-clamp-2 text-[15px] leading-[1.35] wrap-anywhere text-zinc-300">{text}</span>}
      </span>
    </Link>
  );
};
