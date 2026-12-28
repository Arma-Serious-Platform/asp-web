'use client';

import { ArrowLeftIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { FC, PropsWithChildren, ReactNode, useEffect } from 'react';

import { MessageContent } from '@/entities/comment/lexical-message';
import { ROUTES } from '@/shared/config/routes';
import { MissionCommentMessage } from '@/shared/sdk/api-model';
import { News } from '@/shared/sdk/news/news.schemas';
import { Button } from '@/shared/ui/atoms/button';
import {
  CARD_CLASS_NAME,
  EMPTY_BLOCK_CLASS_NAME,
  FOCUS_RING_CLASS_NAME,
  HEADING_CLASS_NAME,
  PAGE_GUTTER_CLASS_NAME,
  PAGE_WIDTH_CLASS_NAME,
} from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { Layout } from '@/widgets/layout';

import { publicNewsPageState } from '../state/news-page.state';
import { NewsAttachments } from './ui/news-attachments';
import { NewsHeader } from './ui/news-header';
import { OtherNews } from './ui/other-news';

/** Текст новини більший, ніж у коментарях: відео на всю ширину тексту, картинки у власних пропорціях. */
const NEWS_TEXT_CLASS_NAME = cn(
  'max-w-[84ch] text-[17px] leading-[1.6] text-zinc-200 wrap-anywhere md:text-[17.5px]',
  '[&_ol]:my-1.5 [&_ul]:my-1.5 [&_li]:my-1 [&_li]:marker:text-zinc-400',
  '[&_a]:[word-break:normal] [&_a]:underline-offset-3 [&_a:hover]:text-lime-400! [&_a:hover]:decoration-2 [&_a:hover]:opacity-100',
  '[&_[data-lexical-decorator]]:my-4.5',
  '[&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:max-w-none [&_iframe]:rounded-xl',
  '[&_img]:w-auto [&_img]:rounded-xl [&_img]:border-0',
);

const PageSkeleton: FC = () => (
  <div
    role="status"
    aria-label="Завантаження новини"
    className="grid animate-pulse gap-3.5 [&_div]:rounded-2xl [&_div]:bg-white/10">
    <div className="h-80 md:h-69" />
    <div className="h-85" />
  </div>
);

/** Поки інші новини завантажуються, їхнє місце вже зайняте: текст не стрибає. */
const NewsColumns: FC<PropsWithChildren> = observer(({ children }) => {
  const { others, hasMoreNews, areOthersLoading } = publicNewsPageState;
  const hasAside = areOthersLoading || others.length > 0;

  return (
    <div
      className={cn(
        'grid grid-cols-[minmax(0,1fr)] items-start gap-5',
        hasAside && 'lg:grid-cols-[minmax(0,1fr)_26.25rem] 2xl:grid-cols-[minmax(0,1fr)_28.75rem] 2xl:gap-6',
      )}>
      {children}
      {areOthersLoading && <div aria-hidden className="h-72 animate-pulse rounded-2xl bg-white/10" />}
      {others.length > 0 && <OtherNews news={others} hasMore={hasMoreNews} />}
    </div>
  );
});

const PageMessage: FC<{ role: 'alert' | 'status'; title: string; text: string; action: ReactNode }> = ({
  role,
  title,
  text,
  action,
}) => (
  <div role={role} className={cn(EMPTY_BLOCK_CLASS_NAME, 'py-12')}>
    <h1 className={cn(HEADING_CLASS_NAME, 'text-[1.75rem] leading-tight')}>{title}</h1>
    <p className="mt-1.5 mb-5 text-lg text-zinc-300">{text}</p>
    {action}
  </div>
);

const NewsArticle: FC<{ news: News }> = ({ news }) => (
  <article className="grid grid-cols-[minmax(0,1fr)] gap-3.5">
    <NewsHeader news={news} />
    <NewsColumns>
      <div className={cn(CARD_CLASS_NAME, 'px-4 pt-4.5 pb-5.5 md:px-6 md:pt-6.5 md:pb-7.5 lg:px-8 2xl:px-10')}>
        <MessageContent linkify message={news.content as MissionCommentMessage} className={NEWS_TEXT_CLASS_NAME} />
        <NewsAttachments attachments={news.attachments} />
      </div>
    </NewsColumns>
  </article>
);

const NewsContent: FC<{ id: string }> = observer(({ id }) => {
  const { current, getStatus, load } = publicNewsPageState;
  const status = getStatus(id);

  if (status === 'loading') return <PageSkeleton />;

  if (status === 'notFound') {
    return (
      <NewsColumns>
        <PageMessage
          role="status"
          title="Новину не знайдено"
          text="Можливо, її прибрали або посилання неправильне."
          action={
            <Button asChild size="md">
              <Link href={ROUTES.news}>До всіх новин</Link>
            </Button>
          }
        />
      </NewsColumns>
    );
  }

  if (status === 'error' || !current) {
    return (
      <PageMessage
        role="alert"
        title="Не вдалося завантажити новину"
        text="Перевірте з’єднання та спробуйте ще раз."
        action={
          <Button type="button" size="md" onClick={() => load(id)}>
            Спробувати ще раз
          </Button>
        }
      />
    );
  }

  return <NewsArticle news={current} />;
});

const NewsDetailPage: FC = () => {
  const { id } = useParams<{ id: string }>();

  useEffect(() => {
    void publicNewsPageState.load(id);
  }, [id]);

  return (
    <Layout className="relative isolate flex-1">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-black/45" />
      <div className={cn(PAGE_GUTTER_CLASS_NAME, 'pt-4 pb-10 lg:pb-14')}>
        <div className={PAGE_WIDTH_CLASS_NAME}>
          <Link
            data-slot="button"
            href={ROUTES.news}
            className={cn(
              FOCUS_RING_CLASS_NAME,
              'group mb-1.5 -ml-1 inline-flex min-h-11 items-center gap-2 rounded-lg pr-2.5 pl-1 font-semibold',
            )}>
            <ArrowLeftIcon aria-hidden className="size-4.5 transition-transform group-hover:-translate-x-0.75" />
            До новин
          </Link>
          <NewsContent id={id} />
        </div>
      </div>
    </Layout>
  );
};

export default NewsDetailPage;
