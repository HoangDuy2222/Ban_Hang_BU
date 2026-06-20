import React from 'react';
import { Header } from '@/components/shared/header';
import { AuthFooter } from '@/components/shared/auth-footer';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-surface-container-low">
      <Header />
      {/* We don't add <main> here because some pages like page.tsx, about/page.tsx have their own <main> tags with specific classes. */}
      {/* We simply render children. */}
      <div className="flex-1 w-full flex flex-col">
        {children}
      </div>
      <AuthFooter />
    </div>
  );
}
