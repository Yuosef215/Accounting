import { createContext, useContext, useMemo, useState } from 'react';
import { initialEmployees } from '../data/employees';
import { initialJobs } from '../data/jobs';
import { initialInvoices } from '../data/invoices';
import { initialClients } from '../data/clients';
import { calcInvoiceTotal, calcRemaining, clampPaidAmount, resolvePaymentStatus } from '../utils/calculations';
import { generateInvoiceNumber } from '../utils/invoice';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [employees, setEmployees] = useState(initialEmployees);
  const [jobs, setJobs] = useState(initialJobs);
  const [invoices, setInvoices] = useState(initialInvoices);
  const [clients] = useState(initialClients);

  // ---------- selectors ----------
  const getEmployeeById = (id) => employees.find((e) => e.id === id);
  const getClientById = (id) => clients.find((c) => c.id === id);

  // ---------- employees CRUD ----------
  function addEmployee(data) {
    const id = `EMP-${String(employees.length + 1).padStart(3, '0')}-${Date.now().toString().slice(-4)}`;
    const colors = ['#4a3fc4', '#0d9488', '#d97706', '#e11d48', '#0284c7', '#7c3aed'];
    const employee = {
      id,
      ...data,
      avatarColor: colors[employees.length % colors.length],
      joinDate: new Date().toISOString().slice(0, 10),
    };
    setEmployees((prev) => [employee, ...prev]);
    return employee;
  }

  function updateEmployee(id, data) {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, ...data } : e)));
  }

  function deleteEmployee(id) {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
  }

  // ---------- jobs CRUD ----------
  function addJob(data) {
    const id = `JOB-${1000 + jobs.length + 1}`;
    const job = { id, invoiceId: null, ...data };
    setJobs((prev) => [job, ...prev]);
    return job;
  }

  function updateJob(id, data) {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...data } : j)));
  }

  function deleteJob(id) {
    setJobs((prev) => prev.filter((j) => j.id !== id));
  }

  // ---------- invoices CRUD ----------
  function createInvoice(data) {
    const number = generateInvoiceNumber(invoices);
    const total = calcInvoiceTotal(data.items);
    const paid = clampPaidAmount(data.paid, total);
    const status = resolvePaymentStatus({ total, paid, dueDate: data.dueDate, currentStatus: data.status });
    const invoice = {
      id: number,
      number,
      ...data,
      paid,
      status,
    };
    setInvoices((prev) => [invoice, ...prev]);
    return invoice;
  }

  function updateInvoice(id, data) {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== id) return inv;
        const merged = { ...inv, ...data };
        const total = calcInvoiceTotal(merged.items);
        const paid = clampPaidAmount(merged.paid, total);
        const status = resolvePaymentStatus({ total, paid, dueDate: merged.dueDate, currentStatus: merged.status });
        return { ...merged, paid, status };
      })
    );
  }

  function recordPayment(id, amount) {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== id) return inv;
        const total = calcInvoiceTotal(inv.items);
        const paid = clampPaidAmount(Number(inv.paid || 0) + Number(amount || 0), total);
        const status = resolvePaymentStatus({ total, paid, dueDate: inv.dueDate, currentStatus: inv.status });
        return { ...inv, paid, status };
      })
    );
  }

  // ---------- computed stats ----------
  const stats = useMemo(() => {
    const invoiceTotals = invoices.map((inv) => ({
      ...inv,
      total: calcInvoiceTotal(inv.items),
    }));

    const totalRevenue = invoiceTotals.reduce((sum, inv) => sum + inv.total, 0);
    const totalPaid = invoiceTotals.reduce((sum, inv) => sum + Number(inv.paid || 0), 0);
    const totalDue = invoiceTotals.reduce((sum, inv) => sum + calcRemaining(inv.total, inv.paid), 0);

    const employeePerf = employees.map((emp) => {
      const empJobs = jobs.filter((j) => j.employeeId === emp.id);
      const empInvoices = invoiceTotals.filter((inv) => inv.employeeId === emp.id);
      const revenue = empInvoices.reduce((sum, inv) => sum + inv.total, 0);
      return {
        ...emp,
        jobsCount: empJobs.length,
        invoicesCount: empInvoices.length,
        revenue,
      };
    });

    return {
      totalRevenue,
      totalPaid,
      totalDue,
      invoicesCount: invoices.length,
      jobsCount: jobs.length,
      employeesCount: employees.length,
      employeePerf,
      invoiceTotals,
    };
  }, [employees, jobs, invoices]);

  function getEmployeeStats(employeeId) {
    const empJobs = jobs.filter((j) => j.employeeId === employeeId);
    const empInvoices = invoices
      .filter((inv) => inv.employeeId === employeeId)
      .map((inv) => ({ ...inv, total: calcInvoiceTotal(inv.items) }));
    const totalValue = empJobs.reduce((sum, j) => sum + Number(j.price || 0), 0);
    const collected = empInvoices.reduce((sum, inv) => sum + Number(inv.paid || 0), 0);
    return {
      jobs: empJobs,
      invoices: empInvoices,
      jobsCount: empJobs.length,
      invoicesCount: empInvoices.length,
      totalValue,
      collected,
    };
  }

  const value = {
    employees,
    jobs,
    invoices,
    clients,
    stats,
    getEmployeeById,
    getClientById,
    getEmployeeStats,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    addJob,
    updateJob,
    deleteJob,
    createInvoice,
    updateInvoice,
    recordPayment,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
