import React from 'react';
import { APP_TEXT } from '@/constants/text';
import { Metadata } from 'next';
import AboutHero from '@/components/features/about/about-hero';
import AboutJourney from '@/components/features/about/about-journey';
import AboutValues from '@/components/features/about/about-values';
import AboutLeadership from '@/components/features/about/about-leadership';
import AboutCta from '@/components/features/about/about-cta';

export const metadata: Metadata = {
  title: `Giới thiệu | ${APP_TEXT.BRAND_NAME}`,
  description: APP_TEXT.ABOUT.HERO_DESC,
};

export default function AboutPage() {
  return (
    <main className="flex-1 w-full">
      <AboutHero />
      <AboutJourney />
      <AboutValues />
      <AboutLeadership />
      <AboutCta />
    </main>
  );
}
