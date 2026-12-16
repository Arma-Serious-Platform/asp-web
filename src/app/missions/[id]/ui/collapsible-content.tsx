import { FC, PropsWithChildren, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { cn } from '@/shared/utils/cn';
import { getStickyHeaderOffset } from '@/shared/utils/scroll';

import { TEXT_BUTTON_CLASS_NAME } from '@/shared/ui/design-system';

type CollapsibleContentProps = PropsWithChildren<{
  /** Висота згорнутого тексту, наприклад `max-h-58`. */
  collapsedClassName: string;
  expandLabel: string;
}>;

/** Довгий текст видно частково, решта відкривається кнопкою. Короткий показано цілим і без кнопки. */
export const CollapsibleContent: FC<CollapsibleContentProps> = ({ collapsedClassName, expandLabel, children }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLong, setIsLong] = useState(false);

  useEffect(() => {
    const content = contentRef.current;
    if (!content || isExpanded) return;

    // Висота тексту залежить від ширини екрана та шрифту.
    const observer = new ResizeObserver(() => {
      const box = content.parentElement;
      if (box) setIsLong(content.offsetHeight > box.clientHeight + 2);
    });

    observer.observe(content);
    return () => observer.disconnect();
  }, [isExpanded]);

  const toggle = () => {
    flushSync(() => setIsExpanded(!isExpanded));

    // Після згортання повертаємо до початку тексту, а не лишаємо внизу сторінки.
    const root = rootRef.current;
    if (isExpanded && root && root.getBoundingClientRect().top < getStickyHeaderOffset()) {
      root.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  };

  return (
    <div ref={rootRef}>
      <div
        className={cn(
          !isExpanded && ['overflow-hidden', collapsedClassName],
          !isExpanded && isLong && 'mask-[linear-gradient(#000_70%,transparent)]',
        )}>
        <div ref={contentRef} className="flow-root">
          {children}
        </div>
      </div>
      {(isLong || isExpanded) && (
        <button type="button" aria-expanded={isExpanded} onClick={toggle} className={TEXT_BUTTON_CLASS_NAME}>
          {isExpanded ? 'Згорнути' : expandLabel}
        </button>
      )}
    </div>
  );
};
