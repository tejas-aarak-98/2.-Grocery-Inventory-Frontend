import { NavLink, Outlet } from 'react-router-dom';
import Icon from './Icon';
import { useAuth } from '../context/AuthContext';
import { InventoryProvider, useInventory } from '../context/InventoryContext';

function Shell() {
  const { user, isAdmin, logout } = useAuth();
  const { outCount, lowCount } = useInventory();
  const needsAttention = outCount + lowCount;

  const links = [
    { to: '/', label: 'Stock', icon: 'stock', end: true },
    { to: '/shopping', label: 'Shopping list', icon: 'cart', badge: needsAttention },
    { to: '/activity', label: 'Activity', icon: 'activity' },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin', icon: 'admin' }] : []),
  ];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-paper-line bg-paper-card/95 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-6">
            <span className="font-display text-xl font-bold text-brand">Shared Pantry</span>
            <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                      isActive ? 'bg-brand-tint text-brand-dark' : 'text-ink-soft hover:bg-paper'
                    }`
                  }
                >
                  <Icon name={l.icon} className="h-4 w-4" />
                  {l.label}
                  {l.badge > 0 && (
                    <span className="rounded-full bg-out px-1.5 text-xs font-bold text-white">{l.badge}</span>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <p className="max-w-[9rem] truncate text-sm font-semibold">{user.name}</p>
              <p className="text-xs text-ink-mute">{isAdmin ? 'Admin' : 'Member'}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              aria-label="Log out"
              className="grid h-10 w-10 place-items-center rounded-xl text-ink-soft hover:bg-paper"
            >
              <Icon name="logout" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-28 pt-5 md:pb-10">
        <Outlet />
      </main>

      {/* Mobile bottom tab bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-paper-line bg-paper-card pb-[env(safe-area-inset-bottom)] md:hidden"
        aria-label="Main"
      >
        <ul className="mx-auto flex max-w-md">
          {links.map((l) => (
            <li key={l.to} className="flex-1">
              <NavLink
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `relative flex flex-col items-center gap-0.5 px-1 py-2.5 text-[11px] font-semibold ${
                    isActive ? 'text-brand' : 'text-ink-mute'
                  }`
                }
              >
                <span className="relative">
                  <Icon name={l.icon} className="h-6 w-6" />
                  {l.badge > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 min-w-[18px] rounded-full bg-out px-1 text-center text-[10px] font-bold leading-[18px] text-white">
                      {l.badge}
                    </span>
                  )}
                </span>
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export default function AppShell() {
  return (
    <InventoryProvider>
      <Shell />
    </InventoryProvider>
  );
}
