'use client';

import React, { useState, useEffect } from 'react';
import { Star, CheckCircle, User, MessageSquare, Edit2 } from 'lucide-react';
import { APP_TEXT } from '@/constants/text';
import type { Product, Review } from '@/types/product';
import { authService } from '@/services/auth-service';
import type { User as AuthUser } from '@/types/auth';
import { Button } from 'antd';
import UserReviewModal from '@/components/features/orders/user-review-modal';
import { useRouter } from 'next/navigation';

interface ProductReviewsProps {
  product: Product;
}

export const ProductReviews = ({ product }: ProductReviewsProps) => {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [editingReview, setEditingReview] = useState<Review | null>(null);

  useEffect(() => {
    setUser(authService.getUser());
  }, []);

  const reviews = product.reviews || [];
  const totalReviews = product.reviewCount || 0;
  const avgStar = product.star || 0;
  const breakdown = product.ratingBreakdown || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  if (totalReviews === 0) {
    return (
      <div className="mt-8 p-6 bg-surface rounded-2xl border border-outline-variant text-center">
        <h2 className="text-title-lg font-bold text-on-surface mb-2">{APP_TEXT.PRODUCT_REVIEW.SECTION_TITLE}</h2>
        <p className="text-on-surface-variant mb-4">{APP_TEXT.PRODUCT_REVIEW.NO_REVIEWS}</p>
        <p className="text-body-sm text-primary">{APP_TEXT.PRODUCT_REVIEW.WRITE_REVIEW_PROMPT}</p>
      </div>
    );
  }

  // Generate breakdown array [5, 4, 3, 2, 1]
  const renderBreakdown = () => {
    return [5, 4, 3, 2, 1].map(star => {
      const pct = breakdown[star] || 0;
      return (
        <div key={star} className="flex items-center gap-2 mb-1">
          <div className="flex items-center gap-1 w-12 shrink-0">
            <span className="font-medium text-body-md">{star}</span>
            <Star className="w-4 h-4 fill-orange text-orange" />
          </div>
          <div className="flex-1 h-2 bg-surface-container rounded-full overflow-hidden">
            <div className="h-full bg-orange rounded-full" style={{ width: `${pct}%` }} />
          </div>
          <div className="w-10 text-right text-body-sm text-on-surface-variant">
            {pct}%
          </div>
        </div>
      );
    });
  };

  return (
    <div className="mt-8 bg-surface rounded-2xl border border-outline-variant overflow-hidden">
      <div className="p-6 border-b border-outline-variant">
        <h3 className="text-title-lg font-bold text-on-surface mb-6">{APP_TEXT.PRODUCT_REVIEW.SECTION_TITLE}</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex flex-col items-center justify-center p-6 bg-surface-container-lowest rounded-xl border border-outline-variant">
            <div className="text-5xl font-black text-on-surface mb-2">{avgStar.toFixed(1)}</div>
            <div className="flex gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className={`w-5 h-5 ${s <= avgStar ? 'fill-orange text-orange' : 'fill-surface-container-highest text-surface-container-highest'}`} />
              ))}
            </div>
            <div className="text-on-surface-variant text-body-md">
              {totalReviews} {APP_TEXT.PRODUCT_REVIEW.AVERAGE_RATING}
            </div>
          </div>

          <div className="md:col-span-2 flex flex-col justify-center">
            {renderBreakdown()}
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="space-y-6">
          {reviews.map((review) => (
            <div key={review.idReview} className="flex gap-4 pb-6 border-b border-outline-variant last:border-0 last:pb-0">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <div>
                    <h4 className="font-bold text-on-surface">{review.authorName}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={`w-3.5 h-3.5 ${s <= review.star ? 'fill-orange text-orange' : 'fill-surface-container-highest text-surface-container-highest'}`} />
                        ))}
                      </div>
                      {review.isVerified && (
                        <span className="flex items-center gap-1 text-[11px] text-tertiary bg-tertiary/10 px-1.5 py-0.5 rounded border border-tertiary/20 font-medium">
                          <CheckCircle className="w-3 h-3" /> {APP_TEXT.PRODUCT_REVIEW.VERIFIED_BUYER}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-body-sm text-on-surface-variant">{review.createdDate}</span>
                    {user?.id && Number(user.id) === review.userId && review.orderDetailId && review.isEditable && (
                      <Button 
                        type="text" 
                        size="small" 
                        icon={<Edit2 className="w-3.5 h-3.5" />} 
                        className="text-primary hover:bg-primary/5 -mr-2"
                        onClick={() => setEditingReview(review)}
                      >
                        {APP_TEXT.USER_REVIEW.BTN_EDIT_REVIEW}
                      </Button>
                    )}
                  </div>
                </div>

                <p className="text-on-surface mt-3 whitespace-pre-wrap">{review.comment}</p>

                {review.adminResponse && (
                  <div className="mt-4 p-4 bg-surface-container rounded-xl border border-outline-variant relative">
                    <div className="absolute -top-3 left-6 flex items-center gap-1 bg-surface-container border border-outline-variant px-2 py-0.5 rounded-full text-[11px] font-bold text-primary">
                      <MessageSquare className="w-3 h-3" /> {APP_TEXT.PRODUCT_REVIEW.ADMIN_REPLY}
                    </div>
                    <p className="text-on-surface text-body-md pt-1 whitespace-pre-wrap">{review.adminResponse}</p>
                    {/* {review.responseDate && (
                      <div className="text-[11px] text-on-surface-variant mt-2 text-right">
                        {review.responseDate}
                      </div>
                    )} */}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <UserReviewModal
        open={!!editingReview}
        orderDetailId={editingReview?.orderDetailId || null}
        existingReview={editingReview as any}
        productName={product.name}
        onCancel={() => setEditingReview(null)}
        onSuccess={() => {
          setEditingReview(null);
          router.refresh();
        }}
      />
    </div>
  );
};
