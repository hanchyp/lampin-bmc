import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { Marquee } from '@/components/Marquee';
import { StorySection } from '@/components/StorySection';
import { AudienceSection } from '@/components/AudienceSection';
import { PricingSection } from '@/components/PricingSection';
import { ImpactSection } from '@/components/ImpactSection';
import { FaqSection } from '@/components/FaqSection';
import { CtaFooter } from '@/components/CtaFooter';
import { Intro } from '@/components/Intro';

export default function HomePage() {
  return (
    <>
      <Intro />
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-sun focus:px-5 focus:py-3 focus:font-bold focus:text-forest-deep"
      >
        Lewati ke konten
      </a>
      <Navbar />
      <main id="konten">
        <Hero />
        <Marquee />
        <StorySection />
        <AudienceSection />
        <PricingSection />
        <ImpactSection />
        <FaqSection />
        <CtaFooter />
      </main>
    </>
  );
}
