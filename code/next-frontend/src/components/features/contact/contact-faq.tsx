'use client';
import React from 'react';
import { Collapse } from 'antd';
import { APP_TEXT } from '@/constants/text';

export default function ContactFaq() {
  const items = APP_TEXT.CONTACT.FAQ_ITEMS.map((item, index) => ({
    key: String(index),
    label: <span className="font-bold text-on-surface">{item.question}</span>,
    children: <p className="text-on-surface-variant leading-relaxed m-0">{item.answer}</p>,
  }));

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-on-surface mb-3">{APP_TEXT.CONTACT.FAQ_TITLE}</h2>
          <p className="text-on-surface-variant">{APP_TEXT.CONTACT.FAQ_DESC}</p>
        </div>
        
        <div className="max-w-4xl mx-auto">
          <Collapse 
            items={items} 
            bordered={false}
            expandIconPlacement="end"
            className="bg-transparent"
            style={{ backgroundColor: 'transparent' }}
          />
        </div>
      </div>
    </section>
  );
}
