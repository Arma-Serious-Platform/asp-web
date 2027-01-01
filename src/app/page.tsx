import { PAGE_GUTTER_CLASS_NAME, PAGE_WIDTH_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { Hero } from '@/widgets/hero';
import { Layout } from '@/widgets/layout';

import { AboutProject } from './ui/about-project';
import { CommunityMedia } from './ui/community-media';
import { InstallationGuide } from './ui/installation-guide';

const HomePage = () => (
  <Layout className="relative isolate flex-1" headerProps={{ enableScrollVisibility: true }}>
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-black/45" />
    <Hero />
    <div className={cn(PAGE_GUTTER_CLASS_NAME, 'pb-12 md:pb-18')}>
      <div className={PAGE_WIDTH_CLASS_NAME}>
        <AboutProject />
        <CommunityMedia />
        <InstallationGuide />
      </div>
    </div>
  </Layout>
);

export default HomePage;
