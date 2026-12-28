'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from 'antd';
import { ShoppingCart } from 'lucide-react';
import { ChatMessage } from '@/services/chat-service';
import { CHAT_COMMON_TEXTS } from '@/constants/chat';

export function formatChatMessageContent(text: string) {
  if (!text) return '';
  return text.split('\n').map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={i} className="h-1.5" />;
    }

    let content = trimmed;
    const isBullet = content.startsWith('- ') || content.startsWith('* ');
    if (isBullet) {
      content = content.replace(/^[-*]\s+/, '');
    }

    const parts = content.split('**');
    const processedLine = parts.map((part, index) => {
      if (index % 2 === 1) {
        return (
          <strong key={index} className="font-bold">
            {part}
          </strong>
        );
      }
      return part;
    });

    if (isBullet) {
      return (
        <div key={i} className="flex items-start gap-2 my-1 pl-2">
          <span className="w-1.5 h-1.5 mt-2 rounded-full bg-current opacity-60 shrink-0" />
          <span className="flex-1">{processedLine}</span>
        </div>
      );
    }

    return (
      <p key={i} className="my-1 leading-relaxed">
        {processedLine}
      </p>
    );
  });
}

interface ProductChatCardProps {
  msg: ChatMessage;
  onAddToCart: (productId: number, productName: string) => void;
}

export const ProductChatCard: React.FC<ProductChatCardProps> = ({ msg, onAddToCart }) => {
  if (!msg.productId) return null;

  return (
    <div className="mt-2 w-[250px] bg-white border border-outline-variant rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-200 text-left">
      <div className="h-32 bg-surface-container-low flex items-center justify-center overflow-hidden border-b border-outline-variant relative">
        <img
          src={msg.productImage || '/img/logo.png'}
          alt={msg.productName}
          className="object-cover h-full w-full"
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.dataset.fallback) {
              img.dataset.fallback = 'true';
              img.src = '/img/logo.png';
            }
          }}
        />
        {msg.productSku && (
          <span className="absolute top-2 left-2 bg-on-surface/85 backdrop-blur-sm text-white px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider">
            SKU: {msg.productSku}
          </span>
        )}
      </div>
      <div className="p-3">
        <div className="font-bold text-xs text-on-surface line-clamp-2 min-h-[32px] leading-tight">
          {msg.productName}
        </div>
        <div className="text-primary font-black text-sm mt-1.5">
          {msg.productPrice ? msg.productPrice.toLocaleString('vi-VN') : '0'} VND
        </div>
        <div className="flex gap-2 mt-3">
          <Link href={`/product/${msg.productSlug}`} className="flex-1">
            <Button size="small" className="w-full text-[11px] font-bold h-8">
              {CHAT_COMMON_TEXTS.btnDetail}
            </Button>
          </Link>
          <Button
            type="primary"
            size="small"
            icon={<ShoppingCart className="w-3.5 h-3.5" />}
            onClick={() => onAddToCart(msg.productId!, msg.productName!)}
            className="bg-primary flex items-center justify-center border-0 w-8 h-8 rounded-lg shrink-0"
          />
        </div>
      </div>
    </div>
  );
};
