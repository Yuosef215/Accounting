import { createContext, useContext, useEffect, useState } from 'react';
import { initialEmployees } from '../data/employees';

const AuthContext = createContext(null);

const DEMO_ACCOUNTS = {
  admin: {
    id: 'ADMIN-001',
    role: 'admin',
    name: 'سارة إبراهيم',
    email: 'admin@office.com',
    jobTitle: 'مديرة المكتب',
    avatarColor: '#3d34ac',
  },
  employee: {
    id: 'EMP-001',
    role: 'employee',
    name: initialEmployees[0].name,
    email: initialEmployees[0].email,
    jobTitle: initialEmployees[0].jobTitle,
    avatarColor: initialEmployees[0].avatarColor,
  },
};

const STORAGE_KEY = 'accounting-mvp-session';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        // ignore corrupted session
      }
    }
    setInitializing(false);
  }, []);

  function loginAs(role) {
    const account = DEMO_ACCOUNTS[role];
    setUser(account);
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(account));
    return account;
  }

  function login({ email, password, role }) {
    // Mock authentication — accepts any credentials, uses role to pick a demo account.
    if (!email || !password) {
      throw new Error('من فضلك أدخل البريد الإلكتروني وكلمة المرور');
    }
    return loginAs(role);
  }

  function logout() {
    setUser(null);
    sessionStorage.removeItem(STORAGE_KEY);
  }

  return (
    <AuthContext.Provider value={{ user, initializing, login, loginAs, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
