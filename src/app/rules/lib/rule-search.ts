import type { Rule, RulesChapter } from './rule-content';

/** Апостроф у запиті й у правилах може бути набраний різними знаками. Довжина тексту не змінюється. */
const normalize = (text: string) => text.toLowerCase().replace(/[’ʼ`]/g, "'");

export const getSearchWords = (query: string) => normalize(query).split(/\s+/).filter(Boolean);

const getRuleText = ({ id, title, paragraphs, penalty }: Rule) =>
  normalize([`${id}.`, title, ...paragraphs, penalty?.names.join(' '), penalty?.size].filter(Boolean).join(' '));

/** Лишає правила, у яких є всі слова, і розділи з такими правилами. */
export const searchRules = (chapters: RulesChapter[], words: string[]) => {
  if (!words.length) return chapters;

  return chapters
    .map(chapter => ({
      ...chapter,
      rules: chapter.rules.filter(rule => {
        const text = getRuleText(rule);
        return words.every(word => text.includes(word));
      }),
    }))
    .filter(chapter => chapter.rules.length > 0);
};

/** Ділить текст на частини: знайдені слова й усе між ними. */
export const splitByWords = (text: string, words: string[]) => {
  const normalizedText = normalize(text);
  const isMatched = new Array<boolean>(text.length).fill(false);

  words.forEach(word => {
    for (let index = normalizedText.indexOf(word); index !== -1; index = normalizedText.indexOf(word, index + 1)) {
      isMatched.fill(true, index, index + word.length);
    }
  });

  const parts: { text: string; isMatch: boolean }[] = [];

  for (let start = 0, end = 1; end <= text.length; end++) {
    if (end < text.length && isMatched[end] === isMatched[start]) continue;

    parts.push({ text: text.slice(start, end), isMatch: isMatched[start] });
    start = end;
  }

  return parts;
};
