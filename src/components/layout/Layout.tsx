import type { ReactNode } from 'react';
import { BottomNav } from './BottomNav';

interface LayoutProps {
  children: ReactNode;
  hideBottomNav?: boolean;
}

export function Layout({ children, hideBottomNav = false }: LayoutProps) {
  return (
    <div className="min-h-dvh bg-paper text-ink">
      <div className={`mx-auto min-h-dvh max-w-lg ${hideBottomNav ? '' : 'pb-20'}`}>
        {children}
      </div>
      {!hideBottomNav && <BottomNav />}
    </div>
  );
}
