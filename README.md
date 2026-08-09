# ميزان — نظام إدارة مكتب المحاسبة (MVP - Frontend Only)

نسخة تجريبية احترافية (Frontend فقط) لواجهة نظام إدارة مكتب محاسبة، مبنية باستخدام React + Vite + Tailwind CSS، وتدعم اللغة العربية بالكامل مع اتجاه RTL.

## التشغيل محليًا

```bash
npm install
npm run dev
```

يفتح المشروع تلقائيًا على `http://localhost:5173`.

للبناء للإنتاج:

```bash
npm run build
npm run preview
```

## تسجيل الدخول التجريبي

في صفحة تسجيل الدخول، اختر أحد الدورين ثم اضغط "تسجيل الدخول" (يقبل أي بريد إلكتروني/كلمة مرور):

- **مدير** → يفتح لوحة تحكم المدير (`/admin`)
- **موظف** → يفتح لوحة تحكم الموظف (`/employee`)

## البنية التقنية

- **React 19 + Vite** — بنية المشروع
- **Tailwind CSS v4** — التصميم (عبر `@tailwindcss/vite`)
- **React Router v7** — التنقل بين الصفحات، مع حماية المسارات حسب الدور (`ProtectedRoute`)
- **Lucide React** — الأيقونات
- **Recharts** — الرسم البياني للإيرادات
- **Mock Data + React Context** — كل البيانات مخزنة محليًا في `src/data/*.js` وتُدار عبر `AppContext` (بدون Backend أو API حقيقي)

## البنية الجاهزة للربط بـ Backend

كل التعاملات مع البيانات (`addEmployee`, `updateJob`, `createInvoice`, `recordPayment`, ...) موجودة في `src/context/AppContext.jsx` كدوال منفصلة. عند تطوير الـ Backend، يكفي استبدال محتوى هذه الدوال بطلبات `fetch`/`axios` نحو REST API حقيقي (Node.js + Express + MongoDB) دون الحاجة لتعديل أي صفحة أو مكوّن في الواجهة.

المنطق الحسابي والمنطق التجاري (حساب الإجمالي، المتبقي، حالة الفاتورة) معزول بالكامل في `src/utils/calculations.js` و `src/utils/invoice.js`، وهو أيضًا جاهز لإعادة الاستخدام مع الـ Backend.

## هيكل المجلدات

```
src/
  components/      مكونات قابلة لإعادة الاستخدام (ui, layout, dashboard, employees, jobs, invoices)
  pages/           صفحات المشروع (auth, admin, employee)
  data/            بيانات وهمية (Mock Data)
  context/         AuthContext, AppContext, ToastContext
  layouts/         AdminLayout, EmployeeLayout
  utils/           دوال الحسابات والمساعدة
  routes/          حماية المسارات (ProtectedRoute)
```
