'use client';
import React, { useState } from 'react';
import { Menu } from 'antd';
import { APP_TEXT } from '@/constants/text';
import { FileText, Shield, Truck, BriefcaseBusiness } from 'lucide-react';

type PolicyTab = 'terms' | 'privacy' | 'shipping' | 'wholesale';

export default function PolicyContent() {
  const [activeTab, setActiveTab] = useState<PolicyTab>('terms');

  const menuItems = [
    {
      key: 'terms',
      icon: <FileText size={18} />,
      label: <span className="font-semibold">{APP_TEXT.POLICY.TABS.TERMS}</span>,
    },
    {
      key: 'privacy',
      icon: <Shield size={18} />,
      label: <span className="font-semibold">{APP_TEXT.POLICY.TABS.PRIVACY}</span>,
    },
    {
      key: 'shipping',
      icon: <Truck size={18} />,
      label: <span className="font-semibold">{APP_TEXT.POLICY.TABS.SHIPPING}</span>,
    },
    {
      key: 'wholesale',
      icon: <BriefcaseBusiness size={18} />,
      label: <span className="font-semibold">{APP_TEXT.POLICY.TABS.WHOLESALE}</span>,
    },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'terms':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-primary border-b border-outline-variant/30 pb-4 mb-6">
              {APP_TEXT.POLICY.TABS.TERMS}
            </h2>
            <div>
              <h3 className="text-lg font-bold text-on-surface mb-2">{APP_TEXT.POLICY.TERMS_CONTENT.TITLE_1}</h3>
              <p className="text-on-surface-variant leading-relaxed mb-6">{APP_TEXT.POLICY.TERMS_CONTENT.DESC_1}</p>
              
              <h3 className="text-lg font-bold text-on-surface mb-2">{APP_TEXT.POLICY.TERMS_CONTENT.TITLE_2}</h3>
              <p className="text-on-surface-variant leading-relaxed mb-6">{APP_TEXT.POLICY.TERMS_CONTENT.DESC_2}</p>
              
              <h3 className="text-lg font-bold text-on-surface mb-2">{APP_TEXT.POLICY.TERMS_CONTENT.TITLE_3}</h3>
              <p className="text-on-surface-variant leading-relaxed mb-6">{APP_TEXT.POLICY.TERMS_CONTENT.DESC_3}</p>
            </div>
          </div>
        );
      case 'privacy':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-primary border-b border-outline-variant/30 pb-4 mb-6">
              {APP_TEXT.POLICY.TABS.PRIVACY}
            </h2>
            <div>
              <h3 className="text-lg font-bold text-on-surface mb-2">{APP_TEXT.POLICY.PRIVACY_CONTENT.TITLE_1}</h3>
              <p className="text-on-surface-variant leading-relaxed mb-6">{APP_TEXT.POLICY.PRIVACY_CONTENT.DESC_1}</p>
              
              <h3 className="text-lg font-bold text-on-surface mb-2">{APP_TEXT.POLICY.PRIVACY_CONTENT.TITLE_2}</h3>
              <p className="text-on-surface-variant leading-relaxed mb-6">{APP_TEXT.POLICY.PRIVACY_CONTENT.DESC_2}</p>
            </div>
          </div>
        );
      case 'shipping':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-primary border-b border-outline-variant/30 pb-4 mb-6">
              {APP_TEXT.POLICY.TABS.SHIPPING}
            </h2>
            <div>
              <h3 className="text-lg font-bold text-on-surface mb-2">{APP_TEXT.POLICY.SHIPPING_CONTENT.TITLE_1}</h3>
              <p className="text-on-surface-variant leading-relaxed mb-6">{APP_TEXT.POLICY.SHIPPING_CONTENT.DESC_1}</p>
              
              <h3 className="text-lg font-bold text-on-surface mb-2">{APP_TEXT.POLICY.SHIPPING_CONTENT.TITLE_2}</h3>
              <p className="text-on-surface-variant leading-relaxed mb-6">{APP_TEXT.POLICY.SHIPPING_CONTENT.DESC_2}</p>
            </div>
          </div>
        );
      case 'wholesale':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-primary border-b border-outline-variant/30 pb-4 mb-6">
              {APP_TEXT.POLICY.TABS.WHOLESALE}
            </h2>
            <div>
              <h3 className="text-lg font-bold text-on-surface mb-2">{APP_TEXT.POLICY.WHOLESALE_CONTENT.TITLE_1}</h3>
              <p className="text-on-surface-variant leading-relaxed mb-6">{APP_TEXT.POLICY.WHOLESALE_CONTENT.DESC_1}</p>
              
              <h3 className="text-lg font-bold text-on-surface mb-2">{APP_TEXT.POLICY.WHOLESALE_CONTENT.TITLE_2}</h3>
              <p className="text-on-surface-variant leading-relaxed mb-6">{APP_TEXT.POLICY.WHOLESALE_CONTENT.DESC_2}</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-8">
      {/* Sidebar Navigation */}
      <div className="w-full md:w-1/3 lg:w-1/4">
        <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 overflow-hidden sticky top-24">
          <Menu
            mode="inline"
            selectedKeys={[activeTab]}
            onClick={(e) => setActiveTab(e.key as PolicyTab)}
            items={menuItems}
            className="border-none w-full py-2"
          />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full md:w-2/3 lg:w-3/4">
        <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 p-6 md:p-8">
          {renderContent()}
          
          <div className="mt-12 pt-6 border-t border-outline-variant/30">
            <p className="text-sm text-on-surface-variant italic bg-surface-container-low p-4 rounded-lg border-l-4 border-primary">
              {APP_TEXT.POLICY.LAST_UPDATED}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
