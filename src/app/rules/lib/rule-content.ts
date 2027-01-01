import type { RuleItem, RuleSection } from '../data';

export type PenaltyKind = 'warning' | 'readOnly' | 'ban';

export type Penalty = {
  /** Види покарання так, як їх названо в тексті: «Попередження», «RO», «Блокування». */
  names: string[];
  /** Підпис до величини: «Розмір», «Міра» або «Термін». */
  sizeLabel?: string;
  size?: string;
};

export type Rule = {
  id: string;
  /** Є не в кожного правила: деякі складаються лише з тексту. */
  title: string;
  paragraphs: string[];
  penalty: Penalty | null;
  /** Уточнення до попереднього правила: 9.9.1 під 9.9. */
  isNested: boolean;
  /** Текст без змін, для копіювання. */
  source: string;
};

export type RulesChapter = {
  id: string;
  title: string;
  rules: Rule[];
};

const PENALTY_REGEX = /^Покарання:\s*(.+?)(?:\s*\/\s*(Розмір|Міра|Термін):\s*(.+))?$/;
const SENTENCE_END_REGEX = /[.:;!?]$/;
const MAX_TITLE_LENGTH = 120;

const parsePenalty = (line: string): Penalty | null => {
  const match = line.match(PENALTY_REGEX);
  if (!match) return null;

  const [, names, sizeLabel, size] = match;

  return { names: names.split(/\s+або\s+/), sizeLabel, size };
};

/** Назва — короткий перший рядок без крапки в кінці. */
const isTitle = (line: string) => line.length <= MAX_TITLE_LENGTH && !SENTENCE_END_REGEX.test(line);

const parseRule = ({ id, text }: RuleItem): Rule => {
  const lines = text
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);
  const penaltyIndex = lines.findIndex(line => PENALTY_REGEX.test(line));
  const content = lines.filter((_, index) => index !== penaltyIndex);
  const hasTitle = content.length > 1 && isTitle(content[0]);

  return {
    id,
    title: hasTitle ? content[0] : '',
    paragraphs: hasTitle ? content.slice(1) : content,
    penalty: penaltyIndex === -1 ? null : parsePenalty(lines[penaltyIndex]),
    isNested: id.split('.').length > 2,
    source: lines.join('\n'),
  };
};

export const parseChapters = (sections: RuleSection[]): RulesChapter[] =>
  sections.map(({ id, title, items }) => ({
    id,
    // Номер розділу сторінка показує окремо.
    title: title.replace(/^\d+\.\s+/, ''),
    rules: items.map(parseRule),
  }));

/** У збереженій копії рядки обірвані по ширині аркуша: збирає їх назад в абзаци. */
export const unwrapRuleText = (text: string) =>
  text
    .split(/(?<=[.:;!?)])\s*\n(?=[^а-яіїєґa-z(])/)
    .map(paragraph => paragraph.replace(/\s*\n\s*/g, ' '))
    .join('\n');

export const getPenaltyKind = (name: string): PenaltyKind | null => {
  if (/блокування|\bban\b/i.test(name)) return 'ban';
  if (/\bRO\b/i.test(name)) return 'readOnly';
  if (/попередження|\bwarn\b/i.test(name)) return 'warning';
  return null;
};

/** Де правила пояснюють вид покарання: «Попередження (Warn)» — це правило 3.2. */
export const getPenaltyRuleIds = (chapters: RulesChapter[]) => {
  const ruleIds = new Map<string, string>();

  chapters
    .flatMap(chapter => chapter.rules)
    .forEach(rule => {
      const match = rule.title.match(/^(.+?)\s*\((.+)\)$/);
      if (!match || !getPenaltyKind(rule.title)) return;

      match.slice(1).forEach(name => ruleIds.set(name, rule.id));
    });

  return ruleIds;
};
