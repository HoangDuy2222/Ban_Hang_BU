'use client';

import React from 'react';
import PromotionOverview from '@/components/admin/promotions/promotion-overview';
import { APP_TEXT } from '@/constants/text';

export default function AdminPromotionsPage() {
  return (
    <div className="flex-1 p-4 sm:p-8 overflow-y-auto bg-surface-container">
      <div className="max-w-[1600px] mx-auto space-y-6">
        <div className="relative overflow-hidden bg-gradient-to-r from-primary to-secondary p-6 sm:p-8 rounded-3xl shadow-lg border border-primary/20 flex flex-col md:flex-row justify-between items-start md:items-end gap-4 text-white">
          <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
              {APP_TEXT.ADMIN_PROMOTION.PAGE_TITLE}
            </h1>
            <p className="text-white/80 font-medium text-base max-w-2xl">
              {APP_TEXT.ADMIN_PROMOTION.PAGE_SUBTITLE}
            </p>
          </div>
        </div>
        
        <PromotionOverview />
      </div>
    </div>
  );
}
