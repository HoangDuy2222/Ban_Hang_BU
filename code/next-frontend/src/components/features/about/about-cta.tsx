import React from 'react';
import { APP_TEXT } from '@/constants/text';

export default function AboutCta() {
  return (
    <section className="py-24 bg-surface overflow-hidden relative">
      <div className="container mx-auto px-4 relative z-10">
        <div className="bg-gradient-to-br from-primary via-primary-container to-secondary text-inverse-on-surface rounded-[2rem] p-10 md:p-16 flex flex-col md:flex-row items-center justify-between gap-10 shadow-2xl relative overflow-hidden group">
          {/* Animated background shapes inside CTA */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-on-primary/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-secondary/30 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000 delay-100" />

          <div className="max-w-3xl relative z-10">
            <h2 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight drop-shadow-md text-on-primary">{APP_TEXT.ABOUT.CTA_TITLE}</h2>
            <p className="text-on-primary/90 text-xl leading-relaxed drop-shadow-sm font-light">{APP_TEXT.ABOUT.CTA_DESC}</p>
          </div>

          <div className="relative z-10 shrink-0">
            <a
              href="/contact"
              className="inline-flex items-center justify-center px-8 py-4 bg-secondary! text-on-primary! font-bold text-lg rounded-full hover:bg-surface hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
            >
              {APP_TEXT.FOOTER.CONTACT_QUOTE}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
