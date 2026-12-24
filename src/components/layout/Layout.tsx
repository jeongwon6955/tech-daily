import type { ReactNode } from 'react';
import { BottomNav, DesktopNav } from './BottomNav';

interface LayoutProps {
  children: ReactNode;
  hideBottomNav?: boolean;
}

export function Layout({ children, hideBottomNav = false }: LayoutProps) {
  return (
    <div className="min-h-dvh w-full overflow-x-clip bg-paper text-ink">
      {!hideBottomNav && <DesktopNav />}
      <div
        className={`mx-auto min-h-dvh w-full min-w-0 max-w-lg lg:max-w-[1560px] ${
          hideBottomNav ? '' : 'safe-bottom-page lg:pb-14'
        }`}
      >
        {children}
      </div>
      {!hideBottomNav && <BottomNav />}
    </div>
  );
}
