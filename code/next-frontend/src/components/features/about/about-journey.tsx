import React from 'react';
import { APP_TEXT } from '@/constants/text';
import { Card } from 'antd';

export default function AboutJourney() {
  const journey = [
    { year: APP_TEXT.ABOUT.JOURNEY_2018_TITLE, name: APP_TEXT.ABOUT.JOURNEY_2018_NAME, desc: APP_TEXT.ABOUT.JOURNEY_2018_DESC },
    { year: APP_TEXT.ABOUT.JOURNEY_2020_TITLE, name: APP_TEXT.ABOUT.JOURNEY_2020_NAME, desc: APP_TEXT.ABOUT.JOURNEY_2020_DESC },
    { year: APP_TEXT.ABOUT.JOURNEY_2022_TITLE, name: APP_TEXT.ABOUT.JOURNEY_2022_NAME, desc: APP_TEXT.ABOUT.JOURNEY_2022_DESC },
    { year: APP_TEXT.ABOUT.JOURNEY_2024_TITLE, name: APP_TEXT.ABOUT.JOURNEY_2024_NAME, desc: APP_TEXT.ABOUT.JOURNEY_2024_DESC },
  ];

  return (
    <section className="py-24 bg-surface-container-lowest relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container border border-outline-variant/50 text-primary text-sm font-semibold mb-6">
            <span className="w-2 h-2 rounded-full bg-primary" />
            {APP_TEXT.ABOUT.JOURNEY_BADGE}
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-on-surface mb-6 tracking-tight">{APP_TEXT.ABOUT.JOURNEY_TITLE}</h2>
          <p className="text-lg text-on-surface-variant max-w-2xl mx-auto leading-relaxed">{APP_TEXT.ABOUT.JOURNEY_DESC}</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {/* Connecting line for LG screens */}
          <div className="hidden lg:block absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-primary/10 via-primary/30 to-primary/10 -translate-y-1/2 z-0" />
          
          {journey.map((item, index) => (
            <div key={index} className="relative z-10 group">
              <Card className="h-full border border-outline-variant/30 bg-surface shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-500 rounded-2xl overflow-hidden" styles={{ body: { padding: '32px' } }}>
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl mb-6 group-hover:bg-primary group-hover:text-on-primary transition-colors duration-500">
                  {item.year.replace('Năm ', '')}
                </div>
                <h3 className="text-xl font-bold text-on-surface mb-3 group-hover:text-primary transition-colors">{item.name}</h3>
                <p className="text-on-surface-variant leading-relaxed">{item.desc}</p>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
