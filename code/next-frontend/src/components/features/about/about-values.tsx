import React from 'react';
import { APP_TEXT } from '@/constants/text';
import { Card } from 'antd';
import { ShieldCheck, Target, Zap, Droplet } from 'lucide-react';

export default function AboutValues() {
  return (
    <section className="py-24 bg-surface relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-surface-container-low to-transparent z-0 pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            {APP_TEXT.ABOUT.VALUES_BADGE}
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-on-surface mb-4 tracking-tight">{APP_TEXT.ABOUT.VALUES_TITLE}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="md:col-span-2 bg-gradient-to-br from-primary to-primary-container rounded-3xl p-8 md:p-12 text-on-primary relative overflow-hidden flex flex-col justify-center shadow-lg group hover:shadow-primary/20 hover:-translate-y-1 transition-all duration-500">
            {/* Animated background shape */}
            <div className="absolute right-0 top-0 w-64 h-64 bg-on-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 group-hover:scale-150 transition-transform duration-700" />

            <div className="relative z-10 w-full">
              <div className="w-14 h-14 bg-on-primary/20 rounded-2xl flex items-center justify-center mb-8 backdrop-blur-md border border-on-primary/10 group-hover:scale-110 transition-transform duration-500">
                <ShieldCheck size={28} className="text-on-primary" />
              </div>
              <h3 className="text-3xl md:text-4xl font-extrabold mb-4 tracking-tight">{APP_TEXT.ABOUT.VALUE_TRUST_TITLE}</h3>
              <p className="w-full text-on-primary/90 text-lg leading-relaxed">{APP_TEXT.ABOUT.VALUE_TRUST_DESC}</p>
            </div>
          </div>

          <Card className="bg-surface border border-outline-variant/30 rounded-3xl h-full shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-500 group overflow-hidden" styles={{ body: { padding: '32px', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative' } }}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-secondary/10 transition-colors duration-500" />
            <div className="relative z-10">
              <div className="w-14 h-14 bg-secondary/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-secondary group-hover:text-on-secondary transition-all duration-500">
                <Target size={28} className="text-secondary group-hover:text-on-secondary transition-colors" />
              </div>
              <h3 className="text-2xl font-bold text-on-surface mb-3 group-hover:text-secondary transition-colors">{APP_TEXT.ABOUT.VALUE_QUALITY_TITLE}</h3>
              <p className="text-on-surface-variant leading-relaxed">{APP_TEXT.ABOUT.VALUE_QUALITY_DESC}</p>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-tertiary text-on-tertiary border-none rounded-3xl h-full shadow-lg hover:shadow-tertiary/20 hover:-translate-y-1 transition-all duration-500 group overflow-hidden" styles={{ body: { padding: '32px', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative' } }}>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-on-tertiary/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
            <div className="relative z-10">
              <div className="w-14 h-14 bg-on-tertiary/20 rounded-2xl flex items-center justify-center mb-8 backdrop-blur-md border border-on-tertiary/10 group-hover:scale-110 transition-transform duration-500">
                <Zap size={28} className="text-on-tertiary" />
              </div>
              <h3 className="text-2xl font-bold mb-3">{APP_TEXT.ABOUT.VALUE_INNOVATION_TITLE}</h3>
              <p className="text-on-tertiary/90 leading-relaxed">{APP_TEXT.ABOUT.VALUE_INNOVATION_DESC}</p>
            </div>
          </Card>

          <div className="md:col-span-2 bg-surface border border-outline-variant/30 shadow-sm rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center gap-10 hover:shadow-xl hover:-translate-y-1 transition-all duration-500 group relative overflow-hidden">
            <div className="absolute right-0 bottom-0 w-48 h-48 bg-primary/5 rounded-full blur-3xl translate-y-1/4 translate-x-1/4 group-hover:bg-primary/10 transition-colors duration-500" />

            <div className="relative z-10 w-24 h-24 shrink-0 bg-primary/10 rounded-full flex items-center justify-center group-hover:scale-110 group-hover:bg-primary group-hover:text-on-primary transition-all duration-500 shadow-inner">
              <Droplet size={40} className="text-primary group-hover:text-on-primary transition-colors" />
            </div>
            <div className="relative z-10 text-center md:text-left w-full">
              <h3 className="text-3xl font-bold text-on-surface mb-4 group-hover:text-primary transition-colors tracking-tight">{APP_TEXT.ABOUT.VALUE_COMMITMENT_TITLE}</h3>
              <p className="text-on-surface-variant text-lg leading-relaxed">{APP_TEXT.ABOUT.VALUE_COMMITMENT_DESC}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
