import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  ScrollText,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ADMIN_LINKS = [
  { to: '/admin', label: 'الرئيسية', icon: LayoutDashboard, end: true },
  { to: '/admin/employees', label: 'الموظفون', icon: Users },
  { to: '/admin/jobs', label: 'الأعمال', icon: Briefcase },
  { to: '/admin/invoices', label: 'الفواتير', icon: FileText },
  { to: '/admin/reports', label: 'التقارير', icon: BarChart3 },
  { to: '/admin/settings', label: 'الإعدادات', icon: Settings },
];

const EMPLOYEE_LINKS = [
  { to: '/employee', label: 'الرئيسية', icon: LayoutDashboard, end: true },
  { to: '/employee/jobs', label: 'أعمالي', icon: Briefcase },
  { to: '/employee/invoices', label: 'فواتيري', icon: FileText },
];

export default function Sidebar({ role, open, onClose }) {
  const { logout } = useAuth();
  const links = role === 'admin' ? ADMIN_LINKS : EMPLOYEE_LINKS;

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-ink-950/40 z-40 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed lg:sticky top-0 right-0 z-50 lg:z-0 h-screen w-72 bg-ink-950 text-white flex flex-col shrink-0 transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center shrink-0">
              <ScrollText size={18} className="text-white" />
            </div>
            <div className="leading-tight">
              <p className="font-bold text-sm">ميزان</p>
              <p className="text-[11px] text-ink-400">مكتب المحاسبة</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-ink-400 hover:text-white p-1">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-sm shadow-brand-900/40'
                    : 'text-ink-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <link.icon size={18} />
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-ink-300 hover:bg-white/5 hover:text-rose-300 transition-colors"
          >
            <LogOut size={18} />
            تسجيل الخروج
          </button>
        </div>
      </aside>
    </>
  );
}
