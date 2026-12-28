import type { Metadata } from 'next';

import { PAGE_GUTTER_CLASS_NAME, PAGE_WIDTH_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { Layout } from '@/widgets/layout';

import { OutdatedRulesNotice } from './components/outdated-rules-notice';
import { RulesRenderer } from './components/rules-renderer';
import { cloneRuleSections, parseMarkdownRuleSections, type RuleSection } from './data';
import { unwrapRuleText } from './lib/rule-content';

export const metadata: Metadata = {
  title: 'Правила проєкту',
  description:
    'Правила Virtual Tactical Games: регламенти поведінки, ігрового процесу та організації української Arma 3 спільноти.',
  alternates: { canonical: '/rules' },
  openGraph: { title: 'Правила проєкту | VTG', url: '/rules' },
};

const RULES_URL = 'https://rules.vtg.in.ua/latest.md';
const RULES_TIMEOUT_MS = 8000;

const getCurrentSections = async () => {
  const response = await fetch(RULES_URL, {
    signal: AbortSignal.timeout(RULES_TIMEOUT_MS),
    next: {
      revalidate: 300,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load rules: ${response.status}`);
  }

  const sections = parseMarkdownRuleSections(await response.text());

  if (!sections.length) {
    throw new Error('Failed to load rules: no sections found');
  }

  return sections;
};

/** Збережена в коді копія на випадок, коли чинні правила недоступні. */
const getSavedSections = () =>
  cloneRuleSections().map(section => ({
    ...section,
    items: section.items.map(item => ({ ...item, text: unwrapRuleText(item.text) })),
  }));

const getRules = async (): Promise<{ sections: RuleSection[]; isOutdated: boolean }> => {
  try {
    return { sections: await getCurrentSections(), isOutdated: false };
  } catch (error) {
    console.error(error);
    return { sections: getSavedSections(), isOutdated: true };
  }
};

const RulesPage = async () => {
  const { sections, isOutdated } = await getRules();

  return (
    <Layout className="relative isolate flex-1">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-black/45" />
      <div className={cn(PAGE_GUTTER_CLASS_NAME, 'pt-7 pb-10 lg:pb-14')}>
        <div className={PAGE_WIDTH_CLASS_NAME}>
          <h1 className="text-[2.125rem] leading-[1.05] font-extrabold tracking-tight sm:text-[2.75rem]">
            Правила проєкту VTG
          </h1>
          <p className="mt-2 text-[17px] leading-[1.4] text-zinc-300">
            Основні регламенти поведінки, ігрового процесу та організації спільноти.{' '}
            <b className="font-semibold text-white">Незнання правил не звільняє від відповідальності.</b>
          </p>
          {isOutdated && <OutdatedRulesNotice />}
          <RulesRenderer sections={sections} />
        </div>
      </div>
    </Layout>
  );
};

export default RulesPage;
