import React from 'react';
import { Tabs, Button } from 'antd';
import { Phone, Mail, Star } from 'lucide-react';
import { APP_TEXT } from '@/constants/text';

const { TabPane } = Tabs;

export const ProductDetailsTab = () => {
  return (
    <div className="mt-xl">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-xl">
        <div className="md:col-span-8 space-y-lg">
          <Tabs 
            defaultActiveKey="1" 
            className="[&_.ant-tabs-nav::before]:border-outline-variant"
            items={[
              {
                key: '1',
                label: <span className="font-bold text-body-md">{APP_TEXT.PRODUCT.DESCRIPTION}</span>,
                children: (
                  <>
                    <section className="space-y-md pt-sm">
                      <h2 className="text-headline-md font-bold text-on-surface">{APP_TEXT.PRODUCT.DETAILS_TITLE} Augmentin 625mg</h2>
                      <p className="text-body-lg text-on-surface-variant leading-relaxed">
                        Augmentin 625mg là một loại kháng sinh phổ rộng, sự kết hợp giữa Amoxicillin và Acid Clavulanic. Sự kết hợp này giúp thuốc chống lại các loại vi khuẩn có khả năng tiết ra men beta-lactamase, từ đó mở rộng hiệu quả điều trị đối với nhiều chủng vi khuẩn đã kháng thuốc Amoxicillin đơn thuần.
                      </p>
                      <div className="bg-white border border-outline-variant rounded-xl p-lg space-y-sm">
                        <h3 className="font-bold text-on-surface">Chỉ định:</h3>
                        <ul className="list-disc pl-lg text-body-md text-on-surface-variant space-y-xs">
                          <li>Nhiễm khuẩn đường hô hấp trên: Viêm xoang, viêm tai giữa, viêm amidan.</li>
                          <li>Nhiễm khuẩn đường hô hấp dưới: Viêm phế quản cấp và mãn tính, viêm phổi thùy.</li>
                          <li>Nhiễm khuẩn đường tiết niệu - sinh dục: Viêm bàng quang, viêm niệu đạo, viêm bể thận.</li>
                          <li>Nhiễm khuẩn da và mô mềm: Nhọt, áp xe, nhiễm khuẩn vết thương.</li>
                        </ul>
                      </div>
                    </section>

                    <section className="space-y-md pt-lg mt-lg border-t border-outline-variant">
                      <h2 className="text-headline-md font-bold text-on-surface">{APP_TEXT.PRODUCT.EXPERT_REVIEWS}</h2>
                      <div className="flex flex-col gap-lg">
                        <div className="bg-white p-lg rounded-xl border border-outline-variant">
                          <div className="flex justify-between mb-sm">
                            <div className="flex gap-md items-center">
                              <div className="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center font-bold text-primary">NT</div>
                              <div>
                                <p className="font-bold text-on-surface">Nhà thuốc Tâm An</p>
                                <p className="text-label-md text-on-surface-variant">Đối tác VIP - Đã mua 500+ sản phẩm</p>
                              </div>
                            </div>
                            <div className="text-secondary flex gap-xs">
                              {[1, 2, 3, 4, 5].map(star => <Star key={star} className="w-4 h-4 fill-current" />)}
                            </div>
                          </div>
                          <p className="text-body-md text-on-surface-variant">
                            Sản phẩm luôn có date xa, đóng gói cực kỳ cẩn thận. Chính sách giá sỉ cho số lượng lớn rất tốt, giúp nhà thuốc chúng tôi tối ưu hóa lợi nhuận. Sẽ tiếp tục ủng hộ lâu dài.
                          </p>
                        </div>
                      </div>
                    </section>
                  </>
                ),
              },
              {
                key: '2',
                label: <span className="text-body-md">{APP_TEXT.PRODUCT.INGREDIENTS}</span>,
                children: <div className="p-md text-on-surface-variant">Thành phần chi tiết...</div>,
              },
              {
                key: '3',
                label: <span className="text-body-md">{APP_TEXT.PRODUCT.CUSTOMER_REVIEWS} (128)</span>,
                children: <div className="p-md text-on-surface-variant">Đánh giá khách hàng...</div>,
              },
              {
                key: '4',
                label: <span className="text-body-md">{APP_TEXT.PRODUCT.FAQ}</span>,
                children: <div className="p-md text-on-surface-variant">Câu hỏi thường gặp...</div>,
              },
            ]}
          />
        </div>

        <div className="md:col-span-4 space-y-lg mt-14">
          <div className="bg-surface-container rounded-xl p-lg sticky top-24">
            <h3 className="text-title-lg font-bold text-on-surface mb-md">{APP_TEXT.FOOTER.SUPPORT}</h3>
            <p className="text-body-md text-on-surface-variant mb-lg">{APP_TEXT.FOOTER.SUPPORT_DESC}</p>
            
            <Button size="large" className="w-full mb-sm font-bold flex items-center justify-center gap-sm">
              <Phone className="w-4 h-4 text-primary" />
              {APP_TEXT.FOOTER.HOTLINE}
            </Button>
            
            <Button type="primary" size="large" className="w-full font-bold flex items-center justify-center gap-sm">
              <Mail className="w-4 h-4" />
              {APP_TEXT.FOOTER.CONTACT_QUOTE}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
