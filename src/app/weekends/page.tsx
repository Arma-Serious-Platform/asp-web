'use client';

import { GlobeIcon, LoaderIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { useSearchParams } from 'next/navigation';
import { FC, MouseEvent, PropsWithChildren, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';

import { formatNewsDate, NewsCard } from '@/entities/news';
import { session } from '@/entities/session/session.state';
import { isUpcomingWeekend } from '@/entities/weekend/weekend-games';
import { Weekend } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import {
  EMPTY_BLOCK_CLASS_NAME,
  EYEBROW_CLASS_NAME,
  FOCUS_RING_CLASS_NAME,
  HEADING_CLASS_NAME,
  PAGE_GUTTER_CLASS_NAME,
  PAGE_WIDTH_CLASS_NAME,
} from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { Layout } from '@/widgets/layout';

import { weekendsPageState } from './state/weekends-page.state';
import { WeekendGames } from './ui/weekend-games';
import { WeekendRow } from './ui/weekend-row';

const NEWS_ID = 'news';
const SECTION_HEADING_CLASS_NAME = 'mb-3 text-[1.75rem] leading-tight font-extrabold tracking-tight';

const getHashId = () => window.location.hash.slice(1);

/** `#news` — розділ сторінки, решта — анонс, який може бути не серед завантажених. */
const loadPage = () => {
  const hashId = getHashId();

  return weekendsPageState.load(hashId === NEWS_ID ? undefined : hashId);
};

/** Довантажує список і переносить фокус на перший новий елемент: натиснута кнопка могла зникнути. */
const loadMore = async (load: () => Promise<void>, getIds: () => string[]) => {
  const before = new Set(getIds());

  try {
    await load();
  } catch (error) {
    console.error(error);
    toast.error('Не вдалося завантажити. Спробуйте ще раз');
    return;
  }

  const firstNewId = getIds().find(id => !before.has(id));
  if (firstNewId) requestAnimationFrame(() => document.getElementById(firstNewId)?.focus({ preventScroll: true }));
};

const LoadMoreButton: FC<PropsWithChildren<{ isLoading: boolean; onClick: () => void }>> = ({
  isLoading,
  onClick,
  children,
}) => (
  <div className="flex justify-center pt-4.5">
    <Button type="button" variant="soft" size="md" disabled={isLoading} onClick={onClick}>
      {isLoading && <LoaderIcon aria-hidden className="animate-spin" />}
      {children}
    </Button>
  </div>
);

const PageSkeleton: FC = () => (
  <div
    role="status"
    aria-label="Завантаження анонсів"
    className="animate-pulse [&_div]:rounded-2xl [&_div]:bg-white/10">
    <div className="mb-3.5 h-13 w-4/5 max-w-105" />
    <section className="grid gap-3 sm:grid-cols-2">
      <div className="h-72" />
      <div className="h-72" />
    </section>
    <div className="mt-3 h-60" />
  </div>
);

const LatestNewsLink: FC = observer(() => {
  const latest = weekendsPageState.news[0];
  if (!latest) return null;

  const scrollToNews = (event: MouseEvent) => {
    const section = document.getElementById(NEWS_ID);
    if (!section) return;

    event.preventDefault();
    section.scrollIntoView({ block: 'start' });
    section.focus({ preventScroll: true });
  };

  return (
    <a
      data-slot="button"
      href={`#${NEWS_ID}`}
      onClick={scrollToNews}
      className={cn(
        FOCUS_RING_CLASS_NAME,
        '-mt-2 mb-4.5 flex min-h-11 w-fit max-w-full items-center gap-2.5 rounded-[10px] bg-white/5.5 px-3.5 py-2 leading-[1.3] transition-colors hover:bg-white/10',
      )}>
      <GlobeIcon aria-hidden className="size-4.5 shrink-0 text-lime-400" />
      <span className="min-w-0 wrap-anywhere">
        <b className="font-semibold">Остання новина:</b> {latest.title}
      </span>
      <span className="shrink-0 text-zinc-300">{formatNewsDate(latest.date)}</span>
    </a>
  );
});

const NewsSection: FC = observer(() => {
  const { news, canLoadMoreNews, newsLoader, loadMoreNews } = weekendsPageState;
  if (news.length === 0) return null;

  return (
    <section id={NEWS_ID} tabIndex={-1} aria-labelledby="news-heading" className="mt-10 outline-none">
      <h2 id="news-heading" className={SECTION_HEADING_CLASS_NAME}>
        Новини
      </h2>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2 md:grid-cols-2 md:gap-3">
        {news.map(item => (
          <NewsCard key={item.id} id={`news-${item.id}`} news={item} />
        ))}
      </div>
      {canLoadMoreNews && (
        <LoadMoreButton
          isLoading={newsLoader.isLoading}
          onClick={() => loadMore(loadMoreNews, () => weekendsPageState.news.map(item => `news-${item.id}`))}>
          Показати ще новини
        </LoadMoreButton>
      )}
    </section>
  );
});

const WeekendList: FC<{ weekends: Weekend[]; linkedGameId: string | null }> = ({ weekends, linkedGameId }) => (
  <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
    {weekends.map(weekend => (
      <WeekendRow key={weekend.id} weekend={weekend} linkedGameId={linkedGameId} />
    ))}
  </div>
);

const WeekendsContent: FC<{ linkedGameId: string | null }> = observer(({ linkedGameId }) => {
  const { status, nearest, later, past, canLoadMoreWeekends, weekendsLoader, loadMoreWeekends } = weekendsPageState;

  if (status === 'loading') return <PageSkeleton />;

  if (status === 'error') {
    return (
      <div role="alert" className={EMPTY_BLOCK_CLASS_NAME}>
        <h2 className={HEADING_CLASS_NAME}>Не вдалося завантажити анонси</h2>
        <p className="mt-1.5 text-lg text-zinc-300">Перевірте з’єднання та спробуйте ще раз.</p>
        <Button type="button" size="md" className="mt-5" onClick={loadPage}>
          Спробувати ще раз
        </Button>
      </div>
    );
  }

  return (
    <>
      {nearest ? (
        <>
          <LatestNewsLink />
          <section id={nearest.id}>
            <p className={EYEBROW_CLASS_NAME}>{isUpcomingWeekend(nearest) ? 'Найближчі ігри' : 'Останні ігри'}</p>
            <h2 className="mt-0.5 text-[1.75rem] leading-tight font-extrabold tracking-tight wrap-anywhere">
              {nearest.name}
            </h2>
            {nearest.description && <p className="mt-0.5 wrap-anywhere text-zinc-300">{nearest.description}</p>}
            <div className="mt-3.5">
              <WeekendGames key={nearest.id} weekend={nearest} linkedGameId={linkedGameId} />
            </div>
          </section>
        </>
      ) : (
        <div className={EMPTY_BLOCK_CLASS_NAME}>
          <h2 className={HEADING_CLASS_NAME}>Анонсів поки немає</h2>
          <p className="mt-1.5 text-lg text-zinc-300">Новий анонс з’явиться тут, щойно його опублікують.</p>
        </div>
      )}

      {later.length > 0 && (
        <section aria-labelledby="later-heading" className="mt-10">
          <h2 id="later-heading" className={SECTION_HEADING_CLASS_NAME}>
            Наступні ігри
          </h2>
          <WeekendList weekends={later} linkedGameId={linkedGameId} />
        </section>
      )}

      <NewsSection />

      {(past.length > 0 || canLoadMoreWeekends) && (
        <section aria-labelledby="past-heading" className="mt-10">
          <h2 id="past-heading" className={SECTION_HEADING_CLASS_NAME}>
            Минулі ігри
          </h2>
          <WeekendList weekends={past} linkedGameId={linkedGameId} />
          {canLoadMoreWeekends && (
            <LoadMoreButton
              isLoading={weekendsLoader.isLoading}
              onClick={() =>
                loadMore(loadMoreWeekends, () => weekendsPageState.past.map(weekend => `${weekend.id}-toggle`))
              }>
              Показати ще
            </LoadMoreButton>
          )}
        </section>
      )}
    </>
  );
});

const WeekendsPage: FC = observer(() => {
  const linkedGameId = useSearchParams().get('game');
  const isScrolledToLink = useRef(false);
  const { status } = weekendsPageState;
  const userId = session.user?.id;

  useEffect(() => {
    // Після входу або виходу змінюється доступ до планів штабу, тож завантажуємо знову.
    void loadPage();
  }, [userId]);

  useEffect(() => {
    if (status !== 'ready' || isScrolledToLink.current) return;
    isScrolledToLink.current = true;

    const targetId = getHashId() || (linkedGameId && weekendsPageState.findByGame(linkedGameId)?.id);
    if (!targetId) return;

    const scroll = () =>
      requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView({ behavior: 'instant' }));

    scroll();
    // Шрифт змінює висоту всього, що над ціллю, тож після його завантаження прокручуємо ще раз.
    if (document.fonts.status !== 'loaded') void document.fonts.ready.then(scroll);
  }, [status, linkedGameId]);

  return (
    <Layout className="relative isolate flex-1">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-black/45" />
      <div className={cn(PAGE_GUTTER_CLASS_NAME, 'pb-10 lg:pb-14')}>
        <div className={PAGE_WIDTH_CLASS_NAME}>
          <h1 className="pt-4.5 pb-5.5 text-[2.125rem] leading-[1.2] font-extrabold tracking-tight sm:text-[2.75rem] sm:leading-[1.2]">
            Анонси та новини
          </h1>
          <WeekendsContent linkedGameId={linkedGameId} />
        </div>
      </div>
    </Layout>
  );
});

export default WeekendsPage;
