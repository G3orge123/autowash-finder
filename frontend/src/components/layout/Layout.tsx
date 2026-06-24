import React, { ReactNode } from 'react';
import Header from './Header';
import Footer from './Footer';

interface LayoutProps {
  children: ReactNode;
  variant?: 'default' | 'fullscreen';
}

export const Layout: React.FC<LayoutProps> = ({ children, variant = 'default' }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className={variant === 'fullscreen' ? 'flex-1' : 'flex-1'}>
        {children}
      </main>
      <Footer />
    </div>
  );
};

Layout.displayName = 'Layout';

export default Layout;
