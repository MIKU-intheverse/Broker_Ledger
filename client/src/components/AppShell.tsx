import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Users, Receipt, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import TickerTape from './TickerTape';

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/clients', label: 'Clients', icon: Users },
  { to: '/trades', label: 'Trade log', icon: Receipt },
];

export default function AppShell() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-ink">
      <TickerTape />

      <div className="mx-auto flex max-w-[1400px]">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border-soft px-4 py-6 md:flex">
          <div className="mb-8 flex items-center gap-2 px-2">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-amber-soft font-display text-sm font-bold text-amber">
              B
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">BrokerDash</span>
          </div>

          <nav className="flex flex-1 flex-col gap-1">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-surface-2 text-fg'
                      : 'text-muted hover:bg-surface-2/60 hover:text-fg'
                  }`
                }
              >
                <Icon size={16} strokeWidth={1.75} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-border-soft pt-4">
            <div className="mb-3 px-2">
              <p className="truncate text-sm font-medium text-fg">{user?.name}</p>
              <p className="truncate font-mono text-xs text-faint">{user?.employeeId}</p>
            </div>
            <button
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-muted transition-colors hover:bg-loss-soft hover:text-loss"
            >
              <LogOut size={16} strokeWidth={1.75} />
              Sign out
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-5 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
