import React from 'react';
import Image from 'next/image';
import { ZoomIn } from 'lucide-react';

const IMAGES = [
  'https://picsum.photos/seed/vibrant/800/600',
  'https://picsum.photos/seed/vibrant/400/400',
  'https://picsum.photos/seed/tech/400/400',
  'https://picsum.photos/seed/macro/400/400',
  'https://picsum.photos/seed/pharma/400/400',
];

export const ProductGallery = () => {
  return (
    <div className="lg:col-span-7 grid grid-cols-4 gap-md">
      <div className="col-span-4 bg-white border border-outline-variant rounded-xl overflow-hidden aspect-[4/3] flex items-center justify-center relative group">
        <Image
          src={IMAGES[0]}
          alt="Main product view"
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-md right-md bg-white/80 backdrop-blur px-sm py-xs rounded-full shadow-sm z-10 flex items-center justify-center">
          <ZoomIn className="text-primary w-5 h-5" />
        </div>
      </div>
      
      {IMAGES.slice(1, 4).map((src, idx) => (
        <div key={idx} className="col-span-1 bg-white border border-outline-variant rounded-lg overflow-hidden aspect-square cursor-pointer hover:border-primary transition-colors relative">
          <Image src={src} alt={`Detail ${idx + 1}`} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" referrerPolicy="no-referrer"/>
        </div>
      ))}
      
      <div className="col-span-1 bg-white border border-outline-variant rounded-lg overflow-hidden aspect-square cursor-pointer relative group">
        <Image src={IMAGES[4]} alt="More images" fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover opacity-50" referrerPolicy="no-referrer"/>
        <div className="absolute inset-0 flex items-center justify-center font-bold text-on-surface z-10">+3</div>
      </div>
    </div>
  );
};
