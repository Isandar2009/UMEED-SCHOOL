import React, { useState } from 'react';
import {
  CreditCard,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Calendar,
  X
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Badge } from '../common/Badge';
import { PaymentStatus } from '../../types';

export const PaymentTracker: React.FC = () => {
  const { payments, updatePaymentStatus, createPayment, allUsers } = useData();

  const [filter, setFilter] = useState<'all' | PaymentStatus>('all');
  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingDueDateId, setEditingDueDateId] = useState<string | null>(null);
  const [newDueDate, setNewDueDate] = useState('');

  // Add new payment form states
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [month, setMonth] = useState('October 2026');
  const [amount, setAmount] = useState('500000');
  const [dueDate, setDueDate] = useState('2026-11-10');
  const [initialStatus, setInitialStatus] = useState<PaymentStatus>('pending');

  const students = allUsers.filter(u => u.role === 'student');

  const filteredPayments = payments.filter(p => {
    const matchesFilter = filter === 'all' || p.status === filter;
    const matchesSearch =
      (p.student_name?.toLowerCase() || '').includes(search.toLowerCase()) ||
      p.month.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const totalAmount = payments.reduce((acc, p) => acc + Number(p.amount), 0);
  const collectedAmount = payments
    .filter(p => p.status === 'paid')
    .reduce((acc, p) => acc + Number(p.amount), 0);

  const handleCreatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;

    createPayment({
      student_id: selectedStudentId,
      month,
      amount: Number(amount),
      status: initialStatus,
      due_date: dueDate
    });

    setIsAddModalOpen(false);
  };

  const handleSaveDueDate = (id: string) => {
    if (newDueDate) {
      updatePaymentStatus(id, payments.find(p => p.id === id)?.status || 'pending', newDueDate);
      setEditingDueDateId(null);
      setNewDueDate('');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <CreditCard className="w-6 h-6 text-emerald-400" />
            Student Payment Tracker
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track tuition fee status (Paid, Pending, Overdue) and set monthly deadlines
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Tuition Invoice
        </button>
      </div>

      {/* Financial Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-4 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold uppercase">Total Invoiced</span>
          <p className="text-2xl font-extrabold text-white mt-1">
            {totalAmount.toLocaleString()} UZS
          </p>
          <p className="text-[11px] text-slate-500 mt-1">{payments.length} student records</p>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-emerald-500/20 bg-emerald-950/10">
          <span className="text-xs text-emerald-400 font-semibold uppercase flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Collected Tuition
          </span>
          <p className="text-2xl font-extrabold text-emerald-400 mt-1">
            {collectedAmount.toLocaleString()} UZS
          </p>
          <p className="text-[11px] text-emerald-400/70 mt-1">
            {payments.filter(p => p.status === 'paid').length} payments settled
          </p>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-rose-500/20 bg-rose-950/10">
          <span className="text-xs text-rose-400 font-semibold uppercase flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> Outstanding / Overdue
          </span>
          <p className="text-2xl font-extrabold text-rose-400 mt-1">
            {(totalAmount - collectedAmount).toLocaleString()} UZS
          </p>
          <p className="text-[11px] text-rose-400/70 mt-1">
            {payments.filter(p => p.status !== 'paid').length} pending/overdue
          </p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {(['all', 'paid', 'pending', 'overdue'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize whitespace-nowrap transition-colors ${
                filter === tab
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              {tab === 'all' ? 'All Invoices' : tab}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search student or billing month..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Billing Month</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4 text-right">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-xs">
              {filteredPayments.map(p => (
                <tr key={p.id} className="hover:bg-slate-900/40 transition-colors">
                  <td className="py-3 px-4">
                    <p className="font-bold text-white">{p.student_name}</p>
                    <p className="text-[11px] text-slate-400">{p.student_email}</p>
                  </td>

                  <td className="py-3 px-4 text-slate-300 font-medium">{p.month}</td>

                  <td className="py-3 px-4 font-mono font-bold text-white">
                    {Number(p.amount).toLocaleString()} UZS
                  </td>

                  <td className="py-3 px-4">
                    <Badge type="payment" value={p.status} />
                  </td>

                  <td className="py-3 px-4">
                    {editingDueDateId === p.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="date"
                          defaultValue={p.due_date}
                          onChange={e => setNewDueDate(e.target.value)}
                          className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                        />
                        <button
                          onClick={() => handleSaveDueDate(p.id)}
                          className="p-1 rounded bg-emerald-600 text-white"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => {
                          setEditingDueDateId(p.id);
                          setNewDueDate(p.due_date);
                        }}
                        className="cursor-pointer hover:text-indigo-400 flex items-center gap-1.5 text-slate-300"
                        title="Click to edit due date"
                      >
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {p.due_date}
                      </div>
                    )}
                  </td>

                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => updatePaymentStatus(p.id, 'paid')}
                        className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                          p.status === 'paid'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-slate-800 text-slate-400 hover:bg-emerald-600 hover:text-white'
                        }`}
                      >
                        Paid
                      </button>

                      <button
                        onClick={() => updatePaymentStatus(p.id, 'pending')}
                        className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                          p.status === 'pending'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-slate-800 text-slate-400 hover:bg-amber-600 hover:text-white'
                        }`}
                      >
                        Pending
                      </button>

                      <button
                        onClick={() => updatePaymentStatus(p.id, 'overdue')}
                        className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                          p.status === 'overdue'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'bg-slate-800 text-slate-400 hover:bg-rose-600 hover:text-white'
                        }`}
                      >
                        Overdue
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Invoice Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="glass-panel w-full max-w-md rounded-2xl border border-slate-700 p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-400" />
                Add Student Tuition Fee
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePayment} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Select Student
                </label>
                <select
                  value={selectedStudentId}
                  onChange={e => setSelectedStudentId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                  required
                >
                  <option value="">Choose student...</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.full_name} ({s.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Billing Month
                </label>
                <input
                  type="text"
                  value={month}
                  onChange={e => setMonth(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Amount (UZS)
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Initial Status
                </label>
                <select
                  value={initialStatus}
                  onChange={e => setInitialStatus(e.target.value as PaymentStatus)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white shadow-lg shadow-emerald-600/30"
                >
                  Issue Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
