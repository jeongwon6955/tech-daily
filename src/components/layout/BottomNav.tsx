import { Bookmark, LayoutGrid, Newspaper, Settings } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: '오늘', icon: Newspaper, end: true },
  { to: '/categories', label: '분야별', icon: LayoutGrid, end: false },
  { to: '/saved', label: '저장함', icon: Bookmark, end: false },
  { to: '/settings', label: '설정', icon: Settings, end: false },
] as const;

export function BottomNav() {
  return (
    <nav
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper/95 backdrop-blur-md"
      aria-label="주요 메뉴"
    >
      <div className="mx-auto grid max-w-lg grid-cols-4 px-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                isActive ? 'text-accent font-semibold' : 'text-ink-tertiary hover:text-ink-secondary'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    className="absolute top-0 h-[2px] w-8 bg-accent"
                    aria-hidden="true"
                  />
                )}
                <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.2 : 1.7} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
