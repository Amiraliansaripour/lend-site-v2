'use client';

import {
  LandingCollections,
  LandingHero,
  LandingNextStepBanner,
  LandingStoreBanner,
} from '@/components/page/landing/landing-experience';
import { WhyUs } from '@/components/page/landing/why-us';
import { LoanRequestSteps } from '@/components/page/landing/loan-request-steps';
import { WalletsDescription } from '@/components/page/landing/wallets-description';
import { Calculator } from '@/components/page/landing';
import { Faq } from '@/components/faq';
import { SectionReveal } from '@/components/motion/section-reveal';

export default function IndexPage() {
  return (
    <div dir='rtl' className='landing-page max-w-full min-w-0 overflow-x-clip'>
      <LandingHero />

      <LandingCollections />

      <SectionReveal>
        <WhyUs />
      </SectionReveal>

      <SectionReveal delay={0.05}>
        <div
          id='calculator'
          className='container mx-auto min-w-0 max-w-full scroll-mt-24 overflow-x-hidden py-8 md:py-12'
        >
          <Calculator />
        </div>
      </SectionReveal>

      <SectionReveal delay={0.04}>
        <LandingStoreBanner />
      </SectionReveal>

      <SectionReveal delay={0.04}>
        <WalletsDescription />
      </SectionReveal>

      <SectionReveal delay={0.05}>
        <LoanRequestSteps />
      </SectionReveal>

      <SectionReveal delay={0.06}>
        <div className='container pb-6 md:pb-10'>
          <Faq />
        </div>
      </SectionReveal>

      <LandingNextStepBanner />
    </div>
  );
}
