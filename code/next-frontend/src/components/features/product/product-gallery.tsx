'use client';

import React, { useState } from 'react';
import { ASSETS } from '@/constants/assets';
import Image from 'next/image';
import { ZoomIn, PlayCircle } from 'lucide-react';

interface ProductGalleryProps {
  imageUrls?: string[];
  videoUrl?: string | null;
}

type MediaType = 'image' | 'video';

interface MediaItem {
  type: MediaType;
  url: string;
  thumbnail: string;
}

export const ProductGallery = ({ imageUrls = [], videoUrl }: ProductGalleryProps) => {
  const mediaList: MediaItem[] = [];

  imageUrls.forEach(url => {
    mediaList.push({
      type: 'image',
      url,
      thumbnail: url,
    });
  });

  if (videoUrl) {
    // Check if it's YouTube
    const ytRegExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
    const ytMatch = videoUrl.match(ytRegExp);
    const ytId = ytMatch && ytMatch[2].length === 11 ? ytMatch[2] : null;
    
    if (ytId) {
      mediaList.push({
        type: 'video',
        url: `https://www.youtube.com/embed/${ytId}`,
        thumbnail: `https://img.youtube.com/vi/${ytId}/0.jpg`,
      });
    } else if (videoUrl.includes('tiktok.com')) {
      // Check if it's TikTok
      // TikTok URLs might be complicated to embed without oEmbed, but we can try generic embed
      const tiktokRegExp = /video\/(\d+)/;
      const tiktokMatch = videoUrl.match(tiktokRegExp);
      const tiktokId = tiktokMatch ? tiktokMatch[1] : null;
      
      mediaList.push({
        type: 'video',
        url: tiktokId ? `https://www.tiktok.com/embed/v2/${tiktokId}` : videoUrl,
        thumbnail: ASSETS.LOGO, // Generic fallback thumbnail
      });
    } else {
      // Generic video (mp4, Vimeo, etc)
      mediaList.push({
        type: 'video',
        url: videoUrl,
        thumbnail: ASSETS.LOGO, // Generic fallback thumbnail
      });
    }
  }

  const hasMedia = mediaList.length > 0;
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomStyle, setZoomStyle] = useState({ transformOrigin: 'center center', transform: 'scale(1)' });

  if (!hasMedia) {
    return null;
  }

  const activeMedia = mediaList[activeIndex];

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
        className={`bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden aspect-[4/3] flex items-center justify-center relative group ${activeMedia.type === 'image' ? 'cursor-zoom-in' : ''}`}
        onMouseMove={activeMedia.type === 'image' ? handleMouseMove : undefined}
        onMouseLeave={activeMedia.type === 'image' ? handleMouseLeave : undefined}
      >
        {activeMedia.type === 'image' ? (
          <>
            <Image
              src={activeMedia.url}
              alt="Main product view"
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              priority
              className="object-cover transition-transform duration-200 pointer-events-none"
              style={zoomStyle}
              referrerPolicy="no-referrer"
            />
            <div className="absolute top-md right-md bg-surface-container-lowest/70 backdrop-blur-md hover:bg-surface-container-lowest/90 p-sm rounded-full shadow-sm z-10 flex items-center justify-center transition-all">
              <ZoomIn className="text-primary w-5 h-5" />
            </div>
          </>
        ) : (
          <iframe
            src={activeMedia.url}
            title="Product Video"
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; unload"
            allowFullScreen
          ></iframe>
        )}
      </div>
      
      {/* Thumbnail List */}
      <div className="grid grid-cols-5 gap-sm">
        {mediaList.slice(0, 5).map((media, idx) => {
          const isActive = idx === activeIndex;
          const isLastAndMore = idx === 4 && mediaList.length > 5;
          return (
            <div 
              key={idx} 
              onClick={() => setActiveIndex(idx)}
              className={`col-span-1 bg-surface-container-lowest border rounded-lg overflow-hidden aspect-square cursor-pointer transition-all relative ${
                isActive ? 'border-primary ring-2 ring-primary/20 scale-95 shadow-sm' : 'border-outline-variant hover:border-primary'
              }`}
            >
              <Image 
                src={media.thumbnail} 
                alt={`Detail ${idx + 1}`} 
                fill 
                sizes="(max-width: 768px) 25vw, 15vw" 
                priority={idx === 0}
                className={`object-cover ${isLastAndMore ? 'opacity-40' : ''}`}
                referrerPolicy="no-referrer"
              />
              {media.type === 'video' && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <PlayCircle className="text-white w-6 h-6 drop-shadow-md" />
                </div>
              )}
              {isLastAndMore && (
                <div className="absolute inset-0 flex items-center justify-center font-bold text-on-surface z-10 text-body-lg bg-on-surface/50">
                  +{mediaList.length - 4}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
