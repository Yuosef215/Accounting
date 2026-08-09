import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ScrollText, Mail, Lock, Eye, EyeOff, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Input, Field } from '../../components/ui/Field';
import Button from '../../components/ui/Button';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('admin');
  const [email, setEmail] = useState('admin@office.com');
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function pickRole(r) {
    setRole(r);
    setEmail(r === 'admin' ? 'admin@office.com' : 'ahmed.mohamed@office.com');
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTimeout(() => {
      try {
        const account = login({ email, password: password || '1', role });
        navigate(account.role === 'admin' ? '/admin' : '/employee', { replace: true });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }, 550);
  }

  return (
    <div className="min-h-screen bg-ink-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-brand-700/30 blur-3xl" />
      <div className="absolute -bottom-40 -left-20 w-96 h-96 rounded-full bg-brand-500/20 blur-3xl" />

      <div className="relative w-full max-w-md">
        <div className="flex flex-col items-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-900/40 mb-4">
            <ScrollText size={26} className="text-white" />
          </div>
          <h1 className="text-white text-2xl font-bold">ميزان</h1>
          <p className="text-ink-400 text-sm mt-1">نظام إدارة مكتب المحاسبة</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl shadow-black/30 p-6 sm:p-8 animate-in">
          <h2 className="text-lg font-bold text-ink-900 mb-1">تسجيل الدخول</h2>
          <p className="text-sm text-ink-500 mb-5">أدخل بياناتك للوصول إلى حسابك</p>

          <div className="grid grid-cols-2 gap-2 mb-5 p-1 bg-ink-100 rounded-xl">
            <button
              type="button"
              onClick={() => pickRole('admin')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-bold transition-all ${
                role === 'admin' ? 'bg-white text-brand-700 shadow-sm' : 'text-ink-500'
              }`}
            >
              <ShieldCheck size={15} /> مدير
            </button>
            <button
              type="button"
              onClick={() => pickRole('employee')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-bold transition-all ${
                role === 'employee' ? 'bg-white text-brand-700 shadow-sm' : 'text-ink-500'
              }`}
            >
              <UserRound size={15} /> موظف
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="البريد الإلكتروني" required>
              <div className="relative">
                <Mail size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pr-10"
                  placeholder="example@office.com"
                  required
                />
              </div>
            </Field>

            <Field label="كلمة المرور" required>
              <div className="relative">
                <Lock size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10 pl-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </Field>

            {error && (
              <p className="text-sm text-rose-600 bg-rose-50 rounded-lg px-3 py-2">{error}</p>
            )}

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-ink-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
                />
                تذكرني
              </label>
              <button type="button" className="text-sm font-medium text-brand-700 hover:underline">
                نسيت كلمة المرور؟
              </button>
            </div>

            <Button type="submit" className="w-full" loading={loading} size="lg">
              تسجيل الدخول
            </Button>
          </form>

          <p className="text-center text-xs text-ink-400 mt-5">
            هذه نسخة تجريبية — اختر دور المدير أو الموظف ثم سجّل الدخول ببيانات وهمية.
          </p>
        </div>
      </div>
    </div>
  );
}
