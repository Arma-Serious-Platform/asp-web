import { useCallback, useEffect, useRef, useState } from 'react';

/** Розділ вважається відкритим, коли його заголовок піднявся до цієї лінії під закріпленою шапкою. */
const READING_LINE = 168;

const getChapterOnScreen = (chapterIds: string[]) => {
  const isPageEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  if (isPageEnd && window.scrollY > 0) return chapterIds[chapterIds.length - 1];

  return (
    chapterIds.findLast(id => {
      const chapter = document.getElementById(id);
      return chapter && chapter.getBoundingClientRect().top <= READING_LINE;
    }) ?? chapterIds[0]
  );
};

/** Стежить, який розділ зараз на екрані. Вибраний у змісті розділ лишається позначеним, доки читач сам не прокрутить. */
export const useActiveChapter = (chapterIds: string[]) => {
  const [activeId, setActiveId] = useState(chapterIds[0]);
  const isChosen = useRef(false);
  const idsKey = chapterIds.join(' ');

  useEffect(() => {
    const ids = idsKey.split(' ');
    const update = () => {
      if (!isChosen.current) setActiveId(getChapterOnScreen(ids));
    };
    const release = () => {
      isChosen.current = false;
    };
    const releaseEvents = ['wheel', 'touchmove', 'pointerdown', 'keydown'] as const;

    release();
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    releaseEvents.forEach(event => window.addEventListener(event, release, { passive: true }));

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      releaseEvents.forEach(event => window.removeEventListener(event, release));
    };
  }, [idsKey]);

  const chooseChapter = useCallback((id: string) => {
    isChosen.current = true;
    setActiveId(id);
  }, []);

  return { activeId, chooseChapter };
};
