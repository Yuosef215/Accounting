import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';

const TITLES = {
  '/admin': 'لوحة التحكم',
  '/admin/employees': 'الموظفون',
  '/admin/jobs': 'الأعمال',
  '/admin/invoices': 'الفواتير',
  '/admin/invoices/new': 'إنشاء فاتورة',
  '/admin/reports': 'التقارير',
  '/admin/settings': 'الإعدادات',
};

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const title =
    TITLES[pathname] ||
    (pathname.startsWith('/admin/invoices/') ? 'تفاصيل الفاتورة' : 'لوحة التحكم');

  return (
    <div className="flex min-h-screen bg-ink-50">
      <Sidebar role="admin" open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title={title} />
        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
