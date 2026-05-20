import React from 'react';
import Image from 'next/image';
import { APP_TEXT } from '@/constants/text';

const RELATED_PRODUCTS = [
  {
    id: 1,
    name: 'Paracetamol 500mg',
    category: 'Hỗ trợ giảm đau',
    price: '45.000 ₫',
    image: 'https://picsum.photos/seed/med1/400/400'
  },
  {
    id: 2,
    name: 'Panadol Extra (Đỏ)',
    category: 'Giảm đau hạ sốt',
    price: '62.000 ₫',
    image: 'https://picsum.photos/seed/med2/400/400'
  },
  {
    id: 3,
    name: 'Amoxicillin 500mg',
    category: 'Kháng sinh',
    price: '110.000 ₫',
    image: 'https://picsum.photos/seed/med3/400/400'
  },
  {
    id: 4,
    name: 'Vitamin C 1000mg',
    category: 'Thực phẩm chức năng',
    price: '85.000 ₫',
    image: 'https://picsum.photos/seed/med4/400/400'
  },
  {
    id: 5,
    name: 'Cefuroxim 500mg',
    category: 'Kháng sinh thế hệ 2',
    price: '240.000 ₫',
    image: 'https://picsum.photos/seed/med5/400/400'
  }
];

export const RelatedProducts = () => {
  return (
    <div className="mt-xl">
      <h2 className="text-headline-md font-bold text-on-surface mb-lg">{APP_TEXT.PRODUCT.RELATED_PRODUCTS}</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-md">
        {RELATED_PRODUCTS.map((product) => (
          <div key={product.id} className="bg-white border border-outline-variant rounded-xl p-sm hover:shadow-md transition-shadow cursor-pointer group flex flex-col">
            <div className="aspect-square rounded-lg overflow-hidden bg-surface-container-low mb-sm relative">
              <Image 
                src={product.image} 
                alt={product.name} 
                fill 
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
                className="object-cover group-hover:scale-105 transition-transform" 
                referrerPolicy="no-referrer"
              />
            </div>
            <p className="text-label-md text-on-surface-variant mb-xs">{product.category}</p>
            <h3 className="font-bold text-on-surface text-body-md truncate mb-sm">{product.name}</h3>
            <p className="text-primary font-bold text-price-lg mt-auto">{product.price}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
