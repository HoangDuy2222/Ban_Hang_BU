'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ZoomIn } from 'lucide-react';

interface ProductGalleryProps {
  imageUrls?: string[];
}

export const ProductGallery = ({ imageUrls = [] }: ProductGalleryProps) => {
  const hasImages = imageUrls.length > 0;
  const list = hasImages ? imageUrls : [];
  const [activeImage, setActiveImage] = useState(hasImages ? list[0] : '');
  const [zoomStyle, setZoomStyle] = useState({ transformOrigin: 'center center', transform: 'scale(1)' });

  if (!hasImages) {
    return null;
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(1.5)',
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({
      transformOrigin: 'center center',
      transform: 'scale(1)',
    });
  };

  return (
    <div className="lg:col-span-7 flex flex-col gap-md">
      {/* Active Main Image */}
      <div 
        className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden aspect-[4/3] flex items-center justify-center relative group cursor-zoom-in"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <Image
          src={activeImage}
          alt="Main product view"
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority
<<<<<<< HEAD
          className="object-cover transition-transform duration-200 pointer-events-none"
          style={zoomStyle}
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-md right-md bg-surface-container-lowest/70 backdrop-blur-md hover:bg-surface-container-lowest/90 p-sm rounded-full shadow-sm z-10 flex items-center justify-center transition-all">
=======
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-md right-md bg-white/80 backdrop-blur px-sm py-xs rounded-full shadow-sm z-10 flex items-center justify-center">
>>>>>>> develop
          <ZoomIn className="text-primary w-5 h-5" />
        </div>
      </div>
      
<<<<<<< HEAD
      {/* Thumbnail List */}
      <div className="grid grid-cols-5 gap-sm">
        {list.slice(0, 5).map((src, idx) => {
          const isActive = src === activeImage;
          const isLastAndMore = idx === 4 && list.length > 5;
          return (
            <div 
              key={idx} 
              onClick={() => setActiveImage(src)}
              className={`col-span-1 bg-surface-container-lowest border rounded-lg overflow-hidden aspect-square cursor-pointer transition-all relative ${
                isActive ? 'border-primary ring-2 ring-primary/20 scale-95 shadow-sm' : 'border-outline-variant hover:border-primary'
              }`}
            >
              <Image 
                src={src} 
                alt={`Detail ${idx + 1}`} 
                fill 
                sizes="(max-width: 768px) 25vw, 15vw" 
                className={`object-cover ${isLastAndMore ? 'opacity-40' : ''}`}
                referrerPolicy="no-referrer"
              />
              {isLastAndMore && (
                <div className="absolute inset-0 flex items-center justify-center font-bold text-on-surface z-10 text-body-lg bg-on-surface/10">
                  +{list.length - 4}
                </div>
              )}
            </div>
          );
        })}
=======
      {IMAGES.slice(1, 4).map((src, idx) => (
        <div key={idx} className="col-span-1 bg-white border border-outline-variant rounded-lg overflow-hidden aspect-square cursor-pointer hover:border-primary transition-colors relative">
          <Image src={src} alt={`Detail ${idx + 1}`} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" referrerPolicy="no-referrer"/>
        </div>
      ))}
      
      <div className="col-span-1 bg-white border border-outline-variant rounded-lg overflow-hidden aspect-square cursor-pointer relative group">
        <Image src={IMAGES[4]} alt="More images" fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover opacity-50" referrerPolicy="no-referrer"/>
        <div className="absolute inset-0 flex items-center justify-center font-bold text-on-surface z-10">+3</div>
>>>>>>> develop
      </div>
    </div>
  );
};
