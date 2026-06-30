import React from 'react';
import { APP_TEXT } from '@/constants/text';
import { ASSETS } from '@/constants/assets';

export default function AboutHero() {
  return (
    <section className="relative w-full h-[600px] flex items-center justify-start overflow-hidden bg-surface">
      {/* Dynamic Background */}
      <div className="relative h-[400px] md:h-[500px] overflow-hidden rounded-2xl md:rounded-[2rem] mx-4 md:mx-12 mt-4 md:mt-8">
        <div 
          className="absolute inset-0 bg-cover bg-center" 
          style={{ backgroundImage: `url('${ASSETS.BG_ABOUT_HERO}')` }} 
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/60 to-transparent" />
        {/* Animated decorative shapes */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-tertiary/40 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-secondary/40 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="container mx-auto px-4 z-10 relative">
        <div className="max-w-3xl transform transition-all duration-700 translate-y-0 opacity-100">
          <div className="inline-flex items-center gap-2 bg-on-primary/20 backdrop-blur-md border border-on-primary/30 text-on-primary px-5 py-2 rounded-full text-sm font-semibold mb-8 shadow-[0_4px_12px_rgba(0,0,0,0.1)]">
            <span className="w-2 h-2 rounded-full bg-tertiary animate-ping" />
            {APP_TEXT.ABOUT.HERO_TAG}
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-on-primary mb-6 leading-tight drop-shadow-lg tracking-tight">
            {APP_TEXT.ABOUT.HERO_TITLE}
          </h1>
          <p className="text-xl md:text-2xl text-on-primary/90 leading-relaxed font-light max-w-2xl drop-shadow-md">
            {APP_TEXT.ABOUT.HERO_DESC}
          </p>
        </div>
      </div>

      {/* Bottom Wave/Gradient separator */}
      <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-surface to-transparent z-10" />
    </section>
  );
}
