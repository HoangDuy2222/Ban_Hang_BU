'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Pill, ShieldPlus, HeartPulse, Stethoscope, Snowflake, Zap, ShoppingCart, Download, Flame, ArrowRight, Star } from 'lucide-react';
import { Button, InputNumber, message, Progress, Tag } from 'antd';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth-service';
import { User } from '@/types/auth';

export const HomeContent = () => {
  const [user, setUser] = useState<User | null>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const router = useRouter();

  const checkAuth = () => {
    setUser(authService.getUser());
  };

  useEffect(() => {
    checkAuth();
    window.addEventListener('pharmaflow_auth_change', checkAuth);
    return () => {
      window.removeEventListener('pharmaflow_auth_change', checkAuth);
    };
  }, []);

  const handleProtectedAction = (successMsg: string) => {
    if (!user) {
      messageApi.warning('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!');
      router.push('/login');
    } else {
      messageApi.success(successMsg);
    }
  };

  const handleProtectedOrder = () => {
    if (!user) {
      messageApi.warning('Vui lòng đăng nhập để đặt hàng!');
      router.push('/login');
    } else {
      router.push('/orders');
    }
  };

  return (
    <>
      {contextHolder}
      <div className="w-full max-w-[1280px] mx-auto px-lg py-xl space-y-12">
        
        {/* 1. Hero Banner */}
        <div className="relative w-full rounded-2xl overflow-hidden bg-gradient-to-r from-[#0B1E40] via-[#1E4B8F] to-[#2167DD] text-white p-8 md:p-16 shadow-lg min-h-[360px] flex flex-col justify-center">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#FA8C16_1px,transparent_1px)] [background-size:16px_16px]"></div>
          <div className="relative z-10 max-w-2xl space-y-6">
            <span className="bg-[#FA8C16] text-white px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider inline-block shadow-sm">
              SỬ DỤNG ĐỂ BÁN SỈ & LẺ
            </span>
            <h1 className="text-headline-lg md:text-display-lg font-bold leading-tight tracking-tight">
              Giải Pháp Dược Phẩm Toàn Diện
            </h1>
            
            <div className="flex flex-wrap gap-4 pt-2">
              <Button 
                type="primary" 
                size="large" 
                onClick={handleProtectedOrder}
                className="bg-[#2167DD] text-white font-bold h-12 px-8 rounded-lg shadow-md hover:bg-blue-600 border-none"
              >
                Đặt Hàng Ngay
              </Button>
              <Link href="/register">
                <Button 
                  size="large" 
                  className="bg-transparent text-white border-white/80 hover:border-white font-bold h-12 px-8 rounded-lg hover:bg-white/10"
                >
                  Đăng Ký Đại Lý
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* 2. Danh Mục Nổi Bật */}
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-headline-md font-bold text-on-surface tracking-tight">Danh Mục Nổi Bật</h2>
            <Link href="/product/augmentin" className="text-primary hover:underline font-semibold flex items-center gap-1 text-sm">
              Xem tất cả <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { title: 'Medicines', icon: <Pill className="w-8 h-8 text-primary" />, link: '/product/augmentin' },
              { title: 'Health Care', icon: <HeartPulse className="w-8 h-8 text-[#FA8C16]" />, link: '/product/augmentin' },
              { title: 'Personal Care', icon: <ShieldPlus className="w-8 h-8 text-[#52C41A]" />, link: '/product/augmentin' },
              { title: 'Equipment', icon: <Stethoscope className="w-8 h-8 text-primary" />, link: '/product/augmentin' },
              { title: 'Wholesale Hub', icon: <Snowflake className="w-8 h-8 text-[#FA8C16]" />, link: '/product/augmentin' },
            ].map((cat, idx) => (
              <Link key={idx} href={cat.link}>
                <div className="flex flex-col items-center justify-center p-6 bg-white border border-outline-variant/60 rounded-xl hover:border-primary hover:shadow-md transition-all group cursor-pointer text-center gap-3">
                  <div className="p-3 bg-surface-container rounded-full group-hover:scale-110 transition-transform">
                    {cat.icon}
                  </div>
                  <span className="font-semibold text-on-surface group-hover:text-primary transition-colors text-sm">{cat.title}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* 3. Flash Sale & Hot Deals */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Flash Sale (8 cols) */}
          <div className="lg:col-span-8 bg-white border border-[#FA8C16]/30 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4 border-b border-outline-variant/40 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#FA8C16]/10 text-[#FA8C16] rounded-lg">
                  <Zap className="w-6 h-6 fill-current" />
                </div>
                <h2 className="text-headline-md font-bold text-[#FA8C16]">Flash Sale</h2>
                <div className="flex items-center gap-1.5 bg-[#FA8C16] text-white px-3 py-1 rounded font-mono font-bold text-sm shadow-inner">
                  <span>02</span>:<span>45</span>:<span>12</span>
                </div>
              </div>
              <Link href="/product/augmentin" className="text-[#FA8C16] hover:underline font-semibold text-sm">
                Xem thêm
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { name: 'Vitamin C 1000mg Booster Pack', price: '150.000đ', oldPrice: '215.000đ', discount: '-30%', rating: '4.8 (1.2k)', img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400' },
                { name: 'Máy Đo Huyết Áp Omron Smart V3', price: '1.250.000đ', oldPrice: '1.470.000đ', discount: '-15%', rating: '4.9 (850)', img: 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&q=80&w=400' },
                { name: 'Paracetamol 500mg (Hộp 100 viên)', price: '45.000đ', oldPrice: '58.000đ', discount: '-22%', rating: '4.7 (2.1k)', img: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&q=80&w=400' },
              ].map((prod, idx) => (
                <div key={idx} className="flex flex-col bg-surface-container-lowest border border-outline-variant/60 rounded-xl overflow-hidden hover:shadow-md transition-all group">
                  <div className="relative h-44 w-full bg-surface-container overflow-hidden">
                    <img src={prod.img} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <span className="absolute top-3 left-3 bg-[#FA8C16] text-white px-2 py-0.5 rounded text-xs font-bold shadow-sm">{prod.discount}</span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1">
                      <Link href="/product/augmentin">
                        <h3 className="font-semibold text-on-surface hover:text-primary transition-colors line-clamp-2 text-sm">{prod.name}</h3>
                      </Link>
                      <div className="flex items-center gap-1 text-xs text-secondary">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span className="font-medium text-on-surface-variant">{prod.rating}</span>
                      </div>
                    </div>
                    <div className="space-y-2 pt-2 border-t border-outline-variant/30">
                      <div className="flex items-baseline gap-2">
                        <span className="text-price-lg font-bold text-primary">{prod.price}</span>
                        <span className="text-xs text-outline line-through">{prod.oldPrice}</span>
                      </div>
                      <Button 
                        type="primary" 
                        onClick={() => handleProtectedAction(`Đã thêm ${prod.name} vào giỏ hàng!`)}
                        className="w-full bg-primary hover:bg-blue-600 text-white font-semibold h-9 shadow-sm"
                      >
                        Thêm vào giỏ
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hot Deals (4 cols) */}
          <div className="lg:col-span-4 bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              <div className="flex items-center gap-2 border-b border-outline-variant/40 pb-4">
                <Flame className="w-6 h-6 text-[#FA8C16]" />
                <h2 className="text-headline-md font-bold text-on-surface">Hot Deals</h2>
              </div>

              <div className="space-y-4">
                {[
                  { name: 'Khẩu Trang N95 Pro', price: '120.000đ', sold: 75, img: 'https://images.unsplash.com/photo-1586942296512-33b8b11a0ff0?auto=format&fit=crop&q=80&w=200' },
                  { name: 'Nhiệt Kế Hồng Ngoại', price: '450.000đ', sold: 50, img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=200' },
                ].map((deal, idx) => (
                  <div key={idx} className="flex gap-4 p-3 bg-surface-container-lowest border border-outline-variant/60 rounded-xl hover:shadow-sm transition-shadow">
                    <img src={deal.img} alt={deal.name} className="w-20 h-20 object-cover rounded-lg border border-outline-variant/40" />
                    <div className="flex-1 space-y-1 py-0.5">
                      <Link href="/product/augmentin">
                        <h4 className="font-semibold text-on-surface hover:text-primary transition-colors text-sm line-clamp-1">{deal.name}</h4>
                      </Link>
                      <p className="text-primary font-bold text-base">{deal.price}</p>
                      <div className="space-y-1 pt-1">
                        <div className="flex justify-between text-[10px] text-on-surface-variant font-medium">
                          <span>Đã bán {deal.sold}%</span>
                        </div>
                        <Progress percent={deal.sold} showInfo={false} size="small" strokeColor="#FA8C16" className="m-0" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Button 
              type="primary" 
              size="large" 
              onClick={() => handleProtectedAction('Đang chuyển tới trang Hot Deals!')}
              className="w-full bg-[#FA8C16] hover:bg-orange-600 text-white font-bold h-12 shadow-sm border-none"
            >
              Tất cả Hot Deals
            </Button>
          </div>

        </div>

        {/* 4. Wholesale Specials Banner Section */}
        <div className="bg-[#0B1E40] rounded-2xl p-8 md:p-12 text-white shadow-xl space-y-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="flex flex-wrap justify-between items-center gap-6 relative z-10 border-b border-white/10 pb-6">
            <div className="space-y-1">
              <h2 className="text-headline-lg font-bold tracking-tight text-white">Wholesale Specials</h2>
            </div>
            <Button 
              size="large" 
              onClick={() => handleProtectedAction('Đang tải xuống Bảng báo giá sỉ!')}
              className="bg-white text-[#0B1E40] hover:bg-blue-50 font-bold h-12 px-6 rounded-lg flex items-center gap-2 shadow-md border-none"
            >
              Xem thêm
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            {[
              { sku: 'PH-9021', name: 'Augmentin 625mg (Kiện 50 hộp)', status: 'CÒN HÀNG', statusColor: '#52C41A', tier1: '4.200.000đ/k', tier2: '4.850.000đ/k', retail: '120.000đ/hộp', spec: 'GS-AUG-625' },
              { sku: 'PH-1142', name: 'Bộ Kit Xét Nghiệm Nhanh (Thùng 500 kit)', status: 'HÀNG ĐẶT', statusColor: '#FA8C16', tier1: '7.500.000đ/t', tier2: '8.200.000đ/t', retail: 'Hạn dùng: 24 tháng', spec: 'Kit test chuẩn GSP' },
              { sku: 'PH-8801', name: 'Găng Tay Y Tế Latex (Thùng 20 hộp)', status: 'GIÁ TỐT', statusColor: '#2167DD', tier1: '2.100.000đ/t', tier2: '2.450.000đ/t', retail: 'Chất liệu: Latex cao cấp', spec: 'Thùng 20 hộp' },
            ].map((ws, idx) => (
              <div key={idx} className="bg-surface-container-lowest/10 backdrop-blur-md border border-white/15 rounded-xl p-6 flex flex-col justify-between space-y-6 hover:border-white/40 transition-all shadow-lg">
                <div className="space-y-4">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-xs font-mono font-bold text-blue-300">SKU: {ws.sku}</span>
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold text-white shadow-sm" style={{ backgroundColor: ws.statusColor }}>{ws.status}</span>
                  </div>
                  <Link href="/product/augmentin">
                    <h3 className="font-bold text-title-lg text-white hover:text-blue-300 transition-colors line-clamp-2">{ws.name}</h3>
                  </Link>
                  
                  <div className="space-y-2 pt-4 border-t border-white/10 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-blue-200">Sỉ (&gt;= 10 kiện)</span>
                      <span className="font-bold text-[#52C41A] text-base">{ws.tier1}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-blue-200">Lẻ (&gt;= 1 kiện)</span>
                      <span className="font-bold text-white">{ws.tier2}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-blue-300 pt-1 border-t border-white/5">
                      <span>Giá bán lẻ đề xuất</span>
                      <span className="italic">{ws.retail}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <InputNumber min={1} defaultValue={10} className="h-11 w-20 font-bold flex items-center justify-center bg-white/20 border-white/30 text-white [&_.ant-input-number-input]:text-white [&_.ant-input-number-input]:text-center" />
                  <Button 
                    type="primary" 
                    onClick={() => handleProtectedAction(`Đã thêm ${ws.name} vào đơn hàng sỉ!`)}
                    className="flex-1 bg-primary hover:bg-blue-600 text-white font-bold h-11 shadow-md border-none"
                  >
                    Thêm vào kiện
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Tất Cả Sản Phẩm */}
        <div className="space-y-8">
          <div className="flex flex-wrap justify-between items-center gap-4 border-b border-outline-variant/60 pb-4">
            <h2 className="text-headline-md font-bold text-on-surface tracking-tight">Tất Cả Sản Phẩm</h2>
            <div className="flex flex-wrap gap-2">
              {['Tất cả', 'Kháng sinh', 'Tim mạch', 'Vitamin', 'Thiết bị'].map((chip, idx) => (
                <Tag 
                  key={idx} 
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold cursor-pointer border-none transition-all ${idx === 0 ? 'bg-primary text-white shadow-sm' : 'bg-surface-container hover:bg-surface-variant text-on-surface-variant'}`}
                >
                  {chip}
                </Tag>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { cat: 'NHÓM KHÁNG SINH', name: 'Amoxicillin + Acid Clavulanic 1g', oldPrice: '185k', price: '8.5tr', img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400' },
              { cat: 'TIM MẠCH', name: 'Amlodipin 5mg - Hộp 30 viên', oldPrice: '45k', price: '2.1tr', img: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&q=80&w=400' },
              { cat: 'SƠ CỨU', name: 'Băng Gạc Tiệt Trùng Cao Cấp', oldPrice: '12k', price: '1.2tr', img: 'https://images.unsplash.com/photo-1586942296512-33b8b11a0ff0?auto=format&fit=crop&q=80&w=400' },
              { cat: 'THIẾT BỊ', name: 'Máy Thử Đường Huyết Accu-Chek', oldPrice: '850k', price: '18.5tr', img: 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&q=80&w=400' },
              { cat: 'THỰC PHẨM CN', name: 'Omega-3 Fish Oil (Lọ 200v)', oldPrice: '320k', price: '14.8tr', img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400' },
            ].map((prod, idx) => (
              <div key={idx} className="bg-white border border-outline-variant/60 rounded-2xl overflow-hidden hover:shadow-lg hover:border-primary/50 transition-all flex flex-col justify-between group">
                <div className="relative h-56 w-full bg-surface-container overflow-hidden p-4 flex items-center justify-center">
                  <img src={prod.img} alt={prod.name} className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300" />
                  <span className="absolute top-3 right-3 bg-primary/10 text-primary px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider">{prod.cat}</span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-6 border-t border-outline-variant/30">
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">{prod.cat}</span>
                    <Link href="/product/augmentin">
                      <h3 className="font-bold text-title-lg text-on-surface hover:text-primary transition-colors line-clamp-2">{prod.name}</h3>
                    </Link>
                  </div>
                  <div className="space-y-4 pt-4 border-t border-outline-variant/40">
                    <div className="grid grid-cols-2 gap-2 bg-surface-container-lowest p-3 rounded-xl border border-outline-variant/40 text-center">
                      <div className="border-r border-outline-variant/40">
                        <span className="block text-[10px] text-on-surface-variant uppercase font-medium">GIÁ LẺ</span>
                        <span className="font-bold text-on-surface text-base">{prod.oldPrice}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-primary uppercase font-bold">GIÁ SỈ</span>
                        <span className="font-bold text-primary text-base">{prod.price}</span>
                      </div>
                    </div>
                    <Button 
                      type="default" 
                      onClick={() => handleProtectedAction(`Đã chọn phân loại ${prod.name}!`)}
                      className="w-full h-11 text-primary border-primary font-bold hover:bg-primary hover:text-white transition-colors shadow-sm"
                    >
                      Chọn phân loại
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center pt-6">
            <Button 
              size="large" 
              onClick={() => handleProtectedAction('Đang tải thêm danh sách sản phẩm!')}
              className="bg-[#EAEFFA] text-[#2167DD] border-none font-bold h-12 px-12 rounded-full hover:bg-blue-100 transition-colors shadow-sm"
            >
              Xem thêm 1,240 sản phẩm
            </Button>
          </div>
        </div>

      </div>
    </>
  );
};
