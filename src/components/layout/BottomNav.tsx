import { Bookmark, LayoutGrid, Newspaper, Settings } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: '오늘', icon: Newspaper, end: true },
  { to: '/categories', label: '분야별', icon: LayoutGrid, end: false },
  { to: '/saved', label: '저장함', icon: Bookmark, end: false },
  { to: '/settings', label: '설정', icon: Settings, end: false },
] as const;

export function DesktopNav() {
  return (
    <nav
      className="sticky top-0 z-40 hidden border-b border-rule bg-paper/95 backdrop-blur-md lg:block"
      aria-label="데스크톱 주요 메뉴"
    >
      <div className="mx-auto flex max-w-[1560px] items-center justify-between px-10 py-3">
        <NavLink
          to="/"
          className="font-serif text-[1.15rem] font-extrabold tracking-[-0.02em] text-ink transition hover:text-accent"
        >
          TECH DAILY
        </NavLink>
        <div className="flex items-center gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-sm px-4 py-1.5 text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-ink text-paper font-semibold'
                    : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="h-4 w-4" strokeWidth={isActive ? 2.1 : 1.7} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}

export function BottomNav() {
  return (
    <nav
      className="safe-bottom-nav fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper/95 backdrop-blur-md lg:hidden"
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
