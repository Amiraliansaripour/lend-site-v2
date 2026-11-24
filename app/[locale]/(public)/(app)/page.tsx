'use client';

import { Banner } from '@/components/page/landing/banner';
import { WhyUs } from '@/components/page/landing/why-us';
import { LoanRequestSteps } from '@/components/page/landing/loan-request-steps';
import { WalletsDescription } from '@/components/page/landing/wallets-description';
import { Calculator } from '@/components/page/landing';
import { Faq } from '@/components/faq';
import { SectionReveal } from '@/components/motion/section-reveal';

export default function IndexPage() {
  return (
    <div className='max-w-full space-y-14 overflow-x-clip md:space-y-28'>
      <Banner />

      <SectionReveal>
        <WhyUs />
      </SectionReveal>

      <SectionReveal delay={0.05}>
        <div
          id='calculator'
          className='container mx-auto min-w-0 max-w-full scroll-mt-24 overflow-x-hidden'
        >
          <Calculator />
        </div>
      </SectionReveal>

      <SectionReveal delay={0.04}>
        <WalletsDescription />
      </SectionReveal>

      <SectionReveal delay={0.05}>
        <LoanRequestSteps />
      </SectionReveal>

      <SectionReveal delay={0.06}>
        <div className='container pb-10'>
          <Faq />
        </div>
      </SectionReveal>
    </div>
  );
}
