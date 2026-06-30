'use client';
import React from 'react';
import { APP_TEXT } from '@/constants/text';
import { ArrowUpRight } from 'lucide-react';
import { ASSETS } from '@/constants/assets';
import Link from 'next/link';

export default function AboutLeadership() {
  const leaders = [
    { name: APP_TEXT.ABOUT.LEADER_1_NAME, role: APP_TEXT.ABOUT.LEADER_1_ROLE, img: ASSETS.LEADERS.LEADER_1 },
    { name: APP_TEXT.ABOUT.LEADER_2_NAME, role: APP_TEXT.ABOUT.LEADER_2_ROLE, img: ASSETS.LEADERS.LEADER_2 },
    { name: APP_TEXT.ABOUT.LEADER_3_NAME, role: APP_TEXT.ABOUT.LEADER_3_ROLE, img: ASSETS.LEADERS.LEADER_3 },
    { name: APP_TEXT.ABOUT.LEADER_4_NAME, role: APP_TEXT.ABOUT.LEADER_4_ROLE, img: ASSETS.LEADERS.LEADER_4 },
  ];

  return (
    <section className="py-24 bg-surface-container-lowest">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6">
              <span className="w-2 h-2 rounded-full bg-primary" />
              {APP_TEXT.ABOUT.LEADERSHIP_BADGE}
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-on-surface mb-4 tracking-tight">{APP_TEXT.ABOUT.LEADERSHIP_TITLE}</h2>
            <p className="text-lg text-on-surface-variant leading-relaxed">{APP_TEXT.ABOUT.LEADERSHIP_DESC}</p>
          </div>
          <Link href="#" className="flex items-center gap-2 text-primary font-bold hover:text-primary-container hover:-translate-y-1 transition-all duration-300 bg-primary/5 px-6 py-3 rounded-full hover:bg-primary/10">
            {APP_TEXT.ABOUT.LEADERSHIP_VIEW_ALL} <ArrowUpRight size={20} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {leaders.map((leader, idx) => (
            <div key={idx} className="group cursor-pointer">
              <div className="aspect-[3/4] rounded-3xl overflow-hidden mb-6 bg-surface-container relative shadow-md group-hover:shadow-2xl transition-all duration-500">
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-on-surface/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />

                <img
                  src={leader.img}
                  alt={leader.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(leader.name) + '&background=random&size=400';
                  }}
                />
              </div>
              <div className="text-center transform transition-transform duration-500 group-hover:-translate-y-2">
                <h3 className="text-2xl font-bold text-on-surface group-hover:text-primary transition-colors">{leader.name}</h3>
                <div className="inline-block mt-2 px-3 py-1 bg-surface-container-high rounded-full">
                  <p className="text-xs font-bold text-primary uppercase tracking-widest">{leader.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
