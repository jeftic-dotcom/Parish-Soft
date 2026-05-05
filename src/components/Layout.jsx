import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { BookOpen, Droplets, Mail, BookMarked, LayoutDashboard } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Почетна', icon: LayoutDashboard, exact: true },
  { to: '/knjiga', label: 'Књига', icon: BookOpen },
  { to: '/vodice', label: 'Водице', icon: Droplets },
  { to: '/poslanica', label: 'Посланица', icon: Mail },
  { to: '/propoved', label: 'Проповед', icon: BookMarked },
];

export default function Layout() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-2.5 select-none">
            <span className="w-8 h-8 rounded-lg bg-[#534AB7] text-white flex items-center justify-center font-bold text-base leading-none">
              П
            </span>
            <span className="font-semibold text-gray-800 text-sm tracking-tight hidden sm:block">
              Парохијски ОС
            </span>
          </NavLink>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.slice(1).map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#534AB7]/10 text-[#534AB7]'
                      : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
                  }`
                }
              >
                <Icon size={15} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 pb-24 md:pb-6">
        <Outlet />
      </main>

      {/* Mobile bottom tab bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-100 flex">
        {NAV_ITEMS.map(({ to, label, icon: Icon, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-xs font-medium transition-colors ${
                isActive ? 'text-[#534AB7]' : 'text-gray-400'
              }`
            }
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
