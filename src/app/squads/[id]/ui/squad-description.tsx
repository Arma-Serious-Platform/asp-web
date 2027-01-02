import { FC, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { MessageContent } from '@/entities/comment/lexical-message';
import { SquadDescription as SquadDescriptionType } from '@/shared/sdk/types';
import { cn } from '@/shared/utils/cn';

/** Опис загону. Довгий показуємо частково, решта відкривається кнопкою. */
export const SquadDescription: FC<{
  description: SquadDescriptionType;
  /** Край, до якого опис стає на комп'ютері. */
  align: 'left' | 'right';
  buttonClassName?: string;
}> = ({ description, align, buttonClassName }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLong, setIsLong] = useState(false);

  useEffect(() => {
    const content = contentRef.current;
    if (!content || isExpanded) return;

    // Висота тексту залежить від ширини екрана, шрифту й картинок в описі.
    const observer = new ResizeObserver(() => {
      const box = content.parentElement;
      if (box) setIsLong(content.offsetHeight > box.clientHeight + 2);
    });

    observer.observe(content);
    return () => observer.disconnect();
  }, [isExpanded]);

  const toggle = () => {
    flushSync(() => setIsExpanded(!isExpanded));

    // Після згортання довгого тексту повертаємо до його початку, а не лишаємо внизу сторінки.
    const root = rootRef.current;
    if (isExpanded && root && root.getBoundingClientRect().top < 0) {
      root.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  };

  return (
    <div
      ref={rootRef}
      data-expanded={isExpanded}
      className={cn(
        'mx-auto mt-1.5 max-w-3xl scroll-mt-60 lg:mt-3 lg:scroll-mt-80',
        align === 'right' ? 'lg:mr-0' : 'lg:ml-0',
      )}>
      <div
        className={cn(
          // Довгий текст зручніше читати, коли рядки починаються рівно.
          isExpanded && 'lg:text-left',
          !isExpanded && 'max-h-18 overflow-hidden lg:max-h-21',
          !isExpanded && isLong && 'mask-[linear-gradient(#000_55%,transparent)]',
        )}>
        <div ref={contentRef} className="flow-root">
          <MessageContent
            message={description}
            className="wrap-anywhere lg:text-lg lg:leading-7 [&_li]:text-left [&_ol]:inline-block [&_ul]:inline-block [&_[data-lexical-decorator]]:max-lg:justify-center"
          />
        </div>
      </div>
      {(isLong || isExpanded) && (
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={toggle}
          className={cn('min-h-11 cursor-pointer font-semibold hover:underline', buttonClassName)}>
          {isExpanded ? 'Згорнути' : 'Читати далі'}
        </button>
      )}
    </div>
  );
};
