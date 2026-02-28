import { type ReactNode } from 'react';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { useTutorialStore } from '@/store/tutorialStore';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { isMobileMenuOpen } = useTutorialStore();

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* Background grid */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(0,255,136,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,136,0.02) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <Header />

      {/* Mobile overlay menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden absolute inset-0 z-40 top-[49px]">
          <MobileNav />
        </div>
      )}

      <main className="flex-1 overflow-hidden relative z-10">{children}</main>
    </div>
  );
}
