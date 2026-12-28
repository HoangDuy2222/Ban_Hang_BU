'use client';

import React from 'react';
import { Row, Col, Typography, Flex, Divider } from 'antd';
import Link from 'next/link';
import { APP_TEXT } from '@/constants/text';
import { ROUTES } from '@/constants/routes';

const { Title, Text } = Typography;

export const AuthFooter: React.FC = () => {
  return (
    <footer 
      className="pt-16 pb-3 px-10 lg:px-20 border-t border-white/50 shadow-inner"
      style={{ background: 'linear-gradient(to right, var(--primary-fixed-dim), var(--secondary-fixed-dim), var(--tertiary-fixed-dim))' }}
    >
      <div className="max-w-[1440px] mx-auto">
        <Row gutter={[40, 40]} >
          <Col xs={24} md={8}>
            <Title level={4} className="!text-primary !mb-4 !font-extrabold tracking-wide">
              {APP_TEXT.BRAND_NAME}
            </Title>
            <p className="!text-on-surface-variant !mb-6 !leading-relaxed">
              {APP_TEXT.AUTH.AUTH_FOOTER.DESCRIPTION}
            </p>
          </Col>

          <Col xs={12} md={5}>
            <Title level={5} className="!text-primary !mb-4 uppercase !text-xs tracking-widest">
              {APP_TEXT.FOOTER.ABOUT}
            </Title>
            <Flex vertical gap={12}>
              <Link href={ROUTES.ABOUT} className="text-on-surface-variant hover:text-primary transition-all hover:translate-x-1 inline-block font-medium">
                {APP_TEXT.FOOTER.ABOUT_PHARMAFLOW}
              </Link>
              {/* <Link href="" className="text-on-surface-variant hover:text-primary transition-all hover:translate-x-1 inline-block font-medium">
                {APP_TEXT.FOOTER.CAREERS}
              </Link> */}
              <Link href={ROUTES.CONTACT} className="text-on-surface-variant hover:text-primary transition-all hover:translate-x-1 inline-block font-medium">
                {APP_TEXT.FOOTER.CONTACT}
              </Link>
            </Flex>
          </Col>

          <Col xs={12} md={5}>
            <Title level={5} className="!text-primary !mb-4 uppercase !text-xs tracking-widest">
              {APP_TEXT.AUTH.AUTH_FOOTER.CUSTOMER_SERVICE}
            </Title>
            <Flex vertical gap={12}>
              <Link href={ROUTES.POLICY} className="text-on-surface-variant hover:text-primary transition-all hover:translate-x-1 inline-block font-medium">
                {APP_TEXT.AUTH.AUTH_FOOTER.HELP_CENTER}
              </Link>
              <Link href={ROUTES.BLOG} className="text-on-surface-variant hover:text-primary transition-all hover:translate-x-1 inline-block font-medium">
                {APP_TEXT.AUTH.AUTH_FOOTER.BLOG}
              </Link>
              <Link href={ROUTES.CONTACT} className="text-on-surface-variant hover:text-primary transition-all hover:translate-x-1 inline-block font-medium">
                {APP_TEXT.AUTH.AUTH_FOOTER.GUIDE}
              </Link>
            </Flex>
          </Col>

          <Col xs={24} md={6}>
            <Title level={5} className="!text-primary !mb-4 uppercase !text-xs tracking-widest">
              {APP_TEXT.AUTH.AUTH_FOOTER.DOWNLOAD_APP}
            </Title>
            <div className="w-full overflow-hidden rounded-lg shadow-sm border border-white/60 bg-white/40 p-1 backdrop-blur-md hover:bg-white/60 transition-colors">
              <iframe
                src={`https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(APP_TEXT.AUTH.AUTH_FOOTER.FACEBOOK_EMBED_URL)}&tabs=timeline&width=270&height=130&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true&appId`}
                width="100%"
                height="130"
                style={{ border: 'none', overflow: 'hidden', background: 'white', borderRadius: '4px' }}
                scrolling="no"
                frameBorder="0"
                allowFullScreen={true}
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share; unload"
                title="Facebook Page"
              />
            </div>
          </Col>
        </Row>

        <Divider className="mt-12! mb-4! border-outline-variant/30" />

        <Flex justify="center" align="center" className="w-full flex-wrap gap-4 text-center">
          <Text className="text-xs text-on-surface-variant font-medium">
            {APP_TEXT.FOOTER.COPYRIGHT}
          </Text>
        </Flex>
      </div>
    </footer>
  );
};
