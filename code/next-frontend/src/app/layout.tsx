import type {Metadata} from 'next';
import '../index.css'; // Global styles
import { AntdProvider } from '@/providers/antd-registry';
import { APP_TEXT } from '@/constants/text';

import { RouteGuard } from '@/components/layout/route-guard';

export const metadata: Metadata = {
  
  title: APP_TEXT.META_TITLE,
  description: APP_TEXT.META_DESCRIPTION,
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="vi" data-scroll-behavior="smooth">
      <body suppressHydrationWarning>
        <AntdProvider>
          <RouteGuard>
            {children}
          </RouteGuard>
        </AntdProvider>
      </body>
    </html>
  );
}
