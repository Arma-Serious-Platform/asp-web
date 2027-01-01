import { FC, Fragment } from 'react';

import { splitByWords } from '../lib/rule-search';

/** Текст, у якому підсвічено знайдені слова. */
export const HighlightedText: FC<{ text: string; words: string[] }> = ({ text, words }) => {
  if (!words.length) return text;

  return splitByWords(text, words).map((part, index) =>
    part.isMatch ? (
      <mark key={index} className="rounded-[3px] bg-lime-500/38 text-white ring-2 ring-lime-500/38">
        {part.text}
      </mark>
    ) : (
      <Fragment key={index}>{part.text}</Fragment>
    ),
  );
};
