'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle2, Star, ShoppingCart, Truck, ShieldCheck } from 'lucide-react';
import { Button, InputNumber, message } from 'antd';
import { useRouter } from 'next/navigation';
import { APP_TEXT } from '@/constants/text';
import { authService } from '@/services/auth-service';
import { User } from '@/types/auth';

export const ProductInfo = () => {
  const [user, setUser] = useState<User | null>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const router = useRouter();

  useEffect(() => {
    setUser(authService.getUser());
  }, []);

  const handleAddToCart = () => {
    if (!user) {
      messageApi.warning('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!');
      router.push('/login');
    } else {
      messageApi.success('Đã thêm sản phẩm vào giỏ hàng thành công!');
    }
  };

  const handleRequestQuote = () => {
    if (!user) {
      messageApi.warning('Vui lòng đăng nhập để yêu cầu báo giá sỉ!');
      router.push('/login');
    } else {
      messageApi.success('Yêu cầu báo giá đã được gửi tới bộ phận bán sỉ!');
    }
  };

  return (
    <>
      {contextHolder}
      <div className="lg:col-span-5 flex flex-col gap-lg">
        <div className="space-y-sm">
          <div className="flex items-center gap-sm">
            <span className="bg-primary-container/10 text-primary px-sm py-xs rounded text-label-md font-bold uppercase tracking-wider">
              {APP_TEXT.PRODUCT.ANTIBIOTIC}
            </span>
            <span className="text-tertiary font-label-md flex items-center gap-xs">
              <CheckCircle2 className="w-4 h-4" />
              {APP_TEXT.PRODUCT.IN_STOCK} (2,450 {APP_TEXT.PRODUCT.BOX})
            </span>
          </div>
          <h1 className="text-headline-lg font-bold text-on-surface">Augmentin 625mg (Amoxicillin/Clavulanate)</h1>
          
          <div className="flex items-center gap-md">
            <div className="flex items-center text-secondary">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className={`w-4 h-4 ${star <= 4 ? 'fill-current' : ''}`} />
              ))}
            </div>
            <span className="text-on-surface-variant text-body-md">(128 {APP_TEXT.PRODUCT.REVIEWS})</span>
            <span className="text-outline">|</span>
            <span className="text-on-surface-variant text-body-md font-semibold">{APP_TEXT.PRODUCT.SKU} GS-AUG-625</span>
          </div>
        </div>

        <div className="bg-white border border-outline-variant rounded-xl p-lg shadow-sm space-y-lg">
          <div className="flex justify-between items-end border-b border-outline-variant pb-md">
            <div>
              <p className="text-on-surface-variant text-label-md mb-xs">{APP_TEXT.PRODUCT.RETAIL_PRICE}</p>
              <p className="text-primary font-bold text-price-lg">185.000 ₫</p>
            </div>
            <div className="text-right">
              <p className="text-on-surface-variant text-label-md mb-xs">{APP_TEXT.PRODUCT.SAVE_UP_TO}</p>
              <p className="text-secondary font-bold text-price-lg">15%</p>
            </div>
          </div>

          <div className="space-y-sm">
            <p className="text-on-surface font-semibold text-label-md">{APP_TEXT.PRODUCT.WHOLESALE_PRICING}</p>
            <div className="grid grid-cols-3 gap-sm">
              <div className="bg-surface-container rounded-lg p-sm border border-outline-variant hover:border-primary transition-colors">
                <p className="text-label-md text-on-surface-variant">10 - 49 {APP_TEXT.PRODUCT.BOX}</p>
                <p className="text-on-surface font-bold">172.000 ₫</p>
              </div>
              <div className="bg-surface-container rounded-lg p-sm border border-outline-variant hover:border-primary transition-colors">
                <p className="text-label-md text-on-surface-variant">50 - 199 {APP_TEXT.PRODUCT.BOX}</p>
                <p className="text-on-surface font-bold">165.000 ₫</p>
              </div>
              <div className="bg-secondary-container/10 border-secondary border rounded-lg p-sm">
                <p className="text-label-md text-secondary font-bold">200+ {APP_TEXT.PRODUCT.BOX}</p>
                <p className="text-secondary font-bold">157.000 ₫</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-md">
            <div className="flex items-center gap-md">
              <InputNumber 
                min={1} 
                defaultValue={1} 
                className="h-12 w-32 flex items-center justify-center font-bold text-lg [&_.ant-input-number-input]:text-center" 
              />
              <Button 
                type="primary" 
                size="large" 
                onClick={handleAddToCart}
                className="flex-1 h-12 font-bold flex items-center justify-center gap-sm bg-primary text-white hover:opacity-90 shadow-sm"
              >
                <ShoppingCart className="w-5 h-5" />
                {APP_TEXT.PRODUCT.ADD_TO_CART}
              </Button>
            </div>
            <Button 
              size="large" 
              onClick={handleRequestQuote}
              className="w-full h-12 text-primary border-primary font-bold hover:bg-primary-container/10 transition-colors"
            >
              {APP_TEXT.PRODUCT.REQUEST_BULK_QUOTE}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-md">
          <div className="flex items-center gap-sm p-sm bg-surface-container-low rounded-lg">
            <Truck className="text-primary w-6 h-6" />
            <div>
              <p className="text-label-md font-bold">{APP_TEXT.PRODUCT.FAST_SHIPPING}</p>
              <p className="text-[10px] text-on-surface-variant">{APP_TEXT.PRODUCT.WITHIN_HOURS}</p>
            </div>
          </div>
          <div className="flex items-center gap-sm p-sm bg-surface-container-low rounded-lg">
            <ShieldCheck className="text-primary w-6 h-6" />
            <div>
              <p className="text-label-md font-bold">{APP_TEXT.PRODUCT.AUTHENTIC}</p>
              <p className="text-[10px] text-on-surface-variant">{APP_TEXT.PRODUCT.GPP_CERTIFIED}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
