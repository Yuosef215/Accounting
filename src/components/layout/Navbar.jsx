import { useState } from 'react';
import { Menu, Bell, ChevronDown, LogOut, UserCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({ onMenuClick, title }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur border-b border-ink-200/70 flex items-center justify-between px-4 sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="lg:hidden text-ink-500 hover:bg-ink-100 rounded-lg p-2 -mr-2"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-base sm:text-lg font-bold text-ink-900 truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button className="relative text-ink-500 hover:bg-ink-100 rounded-lg p-2 transition-colors">
          <Bell size={19} />
          <span className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-rose-500" />
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2 rounded-xl hover:bg-ink-100 pl-2 pr-1 py-1 transition-colors"
          >
            <div className="text-right hidden sm:block leading-tight">
              <p className="text-sm font-bold text-ink-800">{user?.name}</p>
              <p className="text-[11px] text-ink-400">{user?.jobTitle}</p>
            </div>
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
              style={{ backgroundColor: user?.avatarColor }}
            >
              {user?.name?.charAt(0)}
            </div>
            <ChevronDown size={15} className="text-ink-400 hidden sm:block" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute left-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg shadow-ink-900/10 ring-1 ring-ink-200/70 py-1.5 z-20 animate-in">
                <div className="px-3.5 py-2 border-b border-ink-100 sm:hidden">
                  <p className="text-sm font-bold text-ink-800">{user?.name}</p>
                  <p className="text-xs text-ink-400">{user?.jobTitle}</p>
                </div>
                <button className="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm text-ink-600 hover:bg-ink-50">
                  <UserCircle size={16} /> الملف الشخصي
                </button>
                <button
                  onClick={logout}
                  className="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm text-rose-600 hover:bg-rose-50"
                >
                  <LogOut size={16} /> تسجيل الخروج
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
