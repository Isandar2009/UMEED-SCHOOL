import React, { useState } from 'react';
import {
  CreditCard,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Calendar,
  X,
  Filter,
  ArrowUpDown,
  Check,
  User
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge } from '../common/Badge';
import { StatCard } from '../common/StatCard';
import { PaymentRecord, PaymentStatus, UserProfile } from '../../types';
import { formatDate } from '../../lib/date';
import { getPaymentStatus, getPaymentSummary, getPaymentsForStudents } from '../../lib/payments';
import { confirmMutation } from '../../lib/confirmMutation';

type PaymentTableRow =
  | {
      kind: 'invoice';
      student: UserProfile;
      payment: PaymentRecord;
      courses: string;
      groupNames: string;
    }
  | {
      kind: 'missing';
      student: UserProfile;
      courses: string;
      groupNames: string;
    };

export const PaymentTracker: React.FC = () => {
  const {
    payments,
    updatePaymentStatus,
    createPayment,
    allUsers,
    courses,
    groups,
    enrollments
  } = useData();
  const { t, language } = useLanguage();
  const today = new Date();
  const defaultBillingMonth = formatDate(today, 'month-year', language);
  const defaultDueDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-05`;

  const [filter, setFilter] = useState<'all' | PaymentStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingDueDateId, setEditingDueDateId] = useState<string | null>(null);
  const [newDueDate, setNewDueDate] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  // Add new payment form states
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [month, setMonth] = useState(defaultBillingMonth);
  const [amount, setAmount] = useState('500000');
  const [dueDate, setDueDate] = useState(defaultDueDate);
  const [initialStatus, setInitialStatus] = useState<PaymentStatus>('pending');

  const students = allUsers.filter(u => u.role === 'student' && u.is_active !== false);
  const studentPayments = getPaymentsForStudents(payments, new Set(students.map(student => student.id)));

  const availableGroups = selectedCourseId
    ? groups.filter(g => g.course_id === selectedCourseId)
    : groups;

  const getStudentGroups = (studentId: string) => {
    const studentGroupIds = new Set(
      enrollments.filter(e => e.student_id === studentId).map(e => e.group_id)
    );
    return groups
      .filter(group =>
        studentGroupIds.has(group.id) &&
        (!selectedCourseId || group.course_id === selectedCourseId) &&
        (!selectedGroupId || group.id === selectedGroupId)
      )
      .sort((first, second) =>
        (first.course_name || '').localeCompare(second.course_name || '') ||
        first.name.localeCompare(second.name)
      );
  };

  const courseName = (name?: string) => {
    if (name === 'Mathematics') return t('course_mathematics');
    if (name === 'Computer Literacy') return t('course_computer_literacy');
    return name || t('unassigned');
  };

  const matchingStudents = students
    .filter(student => {
      const studentGroupIds = new Set(
        enrollments.filter(enrollment => enrollment.student_id === student.id).map(enrollment => enrollment.group_id)
      );
      if (selectedGroupId) return studentGroupIds.has(selectedGroupId);
      if (selectedCourseId) {
        return groups.some(group =>
          group.course_id === selectedCourseId && studentGroupIds.has(group.id)
        );
      }
      return true;
    })
    .filter(student => {
      const query = search.trim().toLowerCase();
      return !query ||
        student.full_name.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query);
    })
    .sort((first, second) => {
      const firstGroup = getStudentGroups(first.id)[0];
      const secondGroup = getStudentGroups(second.id)[0];
      return (firstGroup?.course_name || '\uffff').localeCompare(secondGroup?.course_name || '\uffff') ||
        (firstGroup?.name || '\uffff').localeCompare(secondGroup?.name || '\uffff') ||
        first.full_name.localeCompare(second.full_name);
    });

  const tableRows = matchingStudents.reduce<PaymentTableRow[]>((rows, student) => {
    const studentGroups = getStudentGroups(student.id);
    const courseLabels = [...new Set(studentGroups.map(group => courseName(group.course_name)))];
    const groupLabels = [...new Set(studentGroups.map(group => group.name))];
    const invoiceRows = studentPayments.filter(payment =>
      payment.student_id === student.id && (filter === 'all' || getPaymentStatus(payment, today) === filter)
    );
    const details = {
      courses: courseLabels.length ? courseLabels.join(', ') : t('unassigned'),
      groupNames: groupLabels.length ? groupLabels.join(', ') : t('unassigned')
    };

    if (invoiceRows.length) {
      rows.push(...invoiceRows.map(payment => ({
        kind: 'invoice' as const,
        student,
        payment,
        ...details
      })));
      return rows;
    }
    if (filter === 'all') rows.push({ kind: 'missing', student, ...details });
    return rows;
  }, []);

  const openAddInvoice = (studentId = '') => {
    setSelectedStudentId(studentId);
    setActionError(null);
    setIsAddModalOpen(true);
  };

  const paymentSummary = getPaymentSummary(studentPayments, today);
  const {
    totalCount,
    totalAmount,
    paidCount,
    overdueCount,
    paidAmount: collectedAmount,
    pendingAmount,
    overdueAmount,
    collectionRate
  } = paymentSummary;

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    const selectedStudent = students.find(student => student.id === selectedStudentId);
    if (!confirmMutation(language, 'save', `${selectedStudent?.full_name || ''} · ${month}`)) return;

    setActionError(null);
    try {
      await createPayment({
        student_id: selectedStudentId,
        month,
        amount: Number(amount),
        status: initialStatus,
        due_date: dueDate
      });
      setIsAddModalOpen(false);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t('payment_create_failed'));
    }
  };

  const handleSaveDueDate = async (id: string) => {
    if (newDueDate) {
      const payment = payments.find(item => item.id === id);
      if (!confirmMutation(language, 'save', `${payment?.student_name || ''} · ${payment?.month || ''}`)) return;
      setActionError(null);
      try {
        await updatePaymentStatus(id, payments.find(p => p.id === id)?.status || 'pending', newDueDate);
        setEditingDueDateId(null);
        setNewDueDate('');
      } catch (error) {
        setActionError(error instanceof Error ? error.message : t('payment_update_failed'));
      }
    }
  };

  const handlePaymentStatus = async (id: string, status: PaymentStatus) => {
    const payment = payments.find(item => item.id === id);
    if (!confirmMutation(language, 'save', `${payment?.student_name || ''} · ${payment?.month || ''}`)) return;
    setActionError(null);
    try {
      await updatePaymentStatus(id, status);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t('payment_update_failed'));
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-emerald-950/30 to-slate-900 border border-slate-800 p-6 sm:p-8 shadow-2xl shadow-emerald-950/20">
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5" />
                {t('financial_suite')}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-2 flex items-center gap-2.5">
              {t('student_payment_tracker')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {t('payment_tracker_description')}
            </p>
          </div>

          <button
            onClick={() => openAddInvoice()}
            className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] self-start sm:self-auto shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t('add_tuition_invoice')}</span>
          </button>
        </div>
      </div>

      {actionError && (
        <div role="alert" className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs font-semibold text-rose-300">
          {actionError}
        </div>
      )}

      {/* Financial Overview Metrics with StatCard */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
        <StatCard
          title={t('total_invoiced')}
          value={`${totalAmount.toLocaleString()} UZS`}
          subtext={t('student_records', { count: totalCount })}
          icon={CreditCard}
          color="indigo"
          trend={`${totalCount} ${t('records_word')}`}
          trendUp={true}
        />

        <StatCard
          title={t('collected_tuition')}
          value={`${collectedAmount.toLocaleString()} UZS`}
          subtext={t('payments_settled', { count: paidCount })}
          icon={CheckCircle2}
          color="emerald"
          trend={`${collectionRate}% ${t('collected_word')}`}
          trendUp={collectionRate >= 70}
        />

        <StatCard
          title={t('outstanding_overdue')}
          value={`${(pendingAmount + overdueAmount).toLocaleString()} UZS`}
          subtext={`${overdueCount} ${t('overdue_word')}`}
          icon={AlertTriangle}
          color="rose"
          trend={overdueCount > 0 ? t('overdue_count', { count: overdueCount }) : t('payment_healthy')}
          trendUp={overdueCount === 0}
        />
      </div>

      {/* Controls Bar */}
      <div className="rounded-3xl bg-slate-900/80 p-5 sm:p-6 border border-slate-800 backdrop-blur-xl space-y-4 shadow-xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              {t('course_label')}
            </label>
            <select
              value={selectedCourseId}
              onChange={event => {
                setSelectedCourseId(event.target.value);
                setSelectedGroupId('');
              }}
              aria-label={t('course_label')}
              className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="">{t('all_courses')}</option>
              {courses.map(course => (
                <option key={course.id} value={course.id}>{courseName(course.name)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              {t('group_label')}
            </label>
            <select
              value={selectedGroupId}
              onChange={event => setSelectedGroupId(event.target.value)}
              aria-label={t('group_label')}
              className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="">{t('all_groups')}</option>
              {availableGroups.map(group => (
                <option key={group.id} value={group.id}>{group.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center justify-between pt-2 border-t border-slate-800/80">
          <div className="grid w-full grid-cols-2 gap-2 pb-1 sm:flex sm:w-auto sm:flex-wrap sm:pb-0">
            {(['all', 'paid', 'pending', 'overdue'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`min-w-0 rounded-2xl border px-3 py-2 text-xs font-bold capitalize whitespace-normal transition-all sm:px-4 ${
                  filter === tab
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-600/30'
                    : 'bg-slate-950/60 text-slate-400 border-slate-800/80 hover:text-white hover:bg-slate-800'
                }`}
              >
                {tab === 'all'
                  ? t('all_invoices')
                  : tab === 'paid'
                    ? t('pay_paid')
                    : tab === 'pending'
                      ? t('pay_pending')
                      : t('pay_overdue')}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder={t('search_student_name')}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-2xl backdrop-blur-xl">
        <div className="overflow-x-visible md:overflow-x-auto xl:overflow-x-visible">
          <table className="block w-full border-collapse text-left md:table md:min-w-[1200px] md:table-fixed xl:min-w-0">
            <colgroup className="hidden md:table-column-group">
              <col className="w-[19%]" />
              <col className="w-[9%]" />
              <col className="w-[10%]" />
              <col className="w-[10%]" />
              <col className="w-[14%]" />
              <col className="w-[10%]" />
              <col className="w-[11%]" />
              <col className="w-[17%]" />
            </colgroup>
            <thead className="hidden md:table-header-group">
              <tr className="border-b border-slate-800 bg-slate-950/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="px-3 py-4">{t('student_label')}</th>
                <th className="px-2 py-4">{t('course_label')}</th>
                <th className="px-2 py-4">{t('group_label')}</th>
                <th className="px-2 py-4">{t('billing_month')}</th>
                <th className="px-2 py-4">{t('amount_label')}</th>
                <th className="px-2 py-4">{t('status_label')}</th>
                <th className="px-2 py-4">{t('due_date_label')}</th>
                <th className="sticky-action-header whitespace-normal px-2 py-4 text-right">{t('update_status')}</th>
              </tr>
            </thead>
            <tbody className="block text-xs md:table-row-group md:divide-y md:divide-slate-800/80">
              {tableRows.map(row => {
                if (row.kind === 'missing') {
                  return (
                    <tr key={`missing-${row.student.id}`} className="mb-3 block overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/40 p-2 transition-colors hover:bg-slate-800/40 md:mb-0 md:table-row md:rounded-none md:border-0 md:p-0">
                      <td className="block border-b border-slate-800/60 px-3 py-3 md:table-cell md:border-0 md:px-3 md:py-4">
                        <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('student_label')}</span>
                        <p className="font-bold text-white">{row.student.full_name}</p>
                        <p title={row.student.email} className="break-all text-[11px] text-slate-400">{row.student.email}</p>
                      </td>
                      <td title={row.courses} className="block break-words border-b border-slate-800/60 px-3 py-3 text-slate-300 md:table-cell md:border-0 md:px-2 md:py-4">
                        <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('course_label')}</span>{row.courses}
                      </td>
                      <td title={row.groupNames} className="block break-words border-b border-slate-800/60 px-3 py-3 text-slate-300 md:table-cell md:border-0 md:px-2 md:py-4">
                        <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('group_label')}</span>{row.groupNames}
                      </td>
                      <td colSpan={4} className="block border-b border-slate-800/60 px-3 py-3 font-medium italic text-amber-400 md:table-cell md:border-0 md:px-5 md:py-4">
                        <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('status_label')}</span>
                        {t('no_payment_record')}
                      </td>
                      <td className="sticky-action-cell block px-3 py-3 text-left md:table-cell md:px-2 md:py-4 md:text-right">
                        <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('update_status')}</span>
                        <button
                          type="button"
                          onClick={() => openAddInvoice(row.student.id)}
                          className="max-w-full whitespace-normal rounded-xl bg-emerald-600 px-2 py-1.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-500 md:w-full"
                        >
                          {t('add_tuition_invoice')}
                        </button>
                      </td>
                    </tr>
                  );
                }
                const { student, payment: p } = row;
                const paymentStatus = getPaymentStatus(p, today);
                return (
                  <tr key={p.id} className="mb-3 block overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/40 p-2 transition-colors hover:bg-slate-800/40 md:mb-0 md:table-row md:rounded-none md:border-0 md:p-0">
                    <td className="block border-b border-slate-800/60 px-3 py-3 md:table-cell md:border-0 md:px-3 md:py-4">
                      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('student_label')}</span>
                      <p className="break-words font-bold text-white">{student.full_name}</p>
                      <p title={student.email} className="break-all text-[11px] text-slate-400">{student.email}</p>
                    </td>

                    <td title={row.courses} className="block break-words border-b border-slate-800/60 px-3 py-3 text-slate-300 md:table-cell md:border-0 md:px-2 md:py-4">
                      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('course_label')}</span>{row.courses}
                    </td>
                    <td title={row.groupNames} className="block break-words border-b border-slate-800/60 px-3 py-3 text-slate-300 md:table-cell md:border-0 md:px-2 md:py-4">
                      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('group_label')}</span>{row.groupNames}
                    </td>
                    <td className="block border-b border-slate-800/60 px-3 py-3 font-medium text-slate-300 md:table-cell md:px-2 md:py-4">
                      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('billing_month')}</span>
                      {formatDate(new Date(`${p.due_date}T00:00:00`), 'month-year', language)}
                    </td>

                    <td className="block whitespace-nowrap border-b border-slate-800/60 px-3 py-3 font-mono font-bold text-white md:table-cell md:border-0 md:px-2 md:py-4">
                      <span className="mb-2 block font-sans text-[10px] uppercase tracking-wider text-slate-500 md:hidden">{t('amount_label')}</span>
                      {Number(p.amount).toLocaleString()} UZS
                    </td>

                    <td className="block border-b border-slate-800/60 px-3 py-3 md:table-cell md:border-0 md:px-2 md:py-4">
                      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('status_label')}</span>
                      <Badge type="payment" value={paymentStatus} />
                    </td>

                    <td className="block border-b border-slate-800/60 px-3 py-3 md:table-cell md:border-0 md:px-2 md:py-4">
                      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('due_date_label')}</span>
                      {editingDueDateId === p.id ? (
                        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                          <input
                            type="date"
                            defaultValue={p.due_date}
                            onChange={e => setNewDueDate(e.target.value)}
                            className="min-w-0 max-w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                          />
                          <button
                            onClick={() => handleSaveDueDate(p.id)}
                            className="p-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-500"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div
                          onClick={() => {
                            setEditingDueDateId(p.id);
                            setNewDueDate(p.due_date);
                          }}
                          className="cursor-pointer flex flex-wrap items-center gap-1.5 text-slate-300 transition-colors hover:text-indigo-400"
                          title={t('edit_due_date')}
                        >
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          <span>{formatDate(new Date(`${p.due_date}T00:00:00`), 'short', language)}</span>
                        </div>
                      )}
                    </td>

                    <td className="sticky-action-cell block px-3 py-3 text-left md:table-cell md:px-2 md:py-4 md:text-right">
                      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('update_status')}</span>
                      <select
                        aria-label={t('update_status')}
                        value={paymentStatus}
                        onChange={event => void handlePaymentStatus(p.id, event.target.value as PaymentStatus)}
                        className={`w-full min-w-0 max-w-[130px] rounded-lg border bg-slate-950 px-2 py-2 text-[11px] font-bold outline-none transition-colors md:max-w-[120px] ${
                          paymentStatus === 'paid'
                            ? 'border-emerald-500/40 text-emerald-300 focus:border-emerald-400'
                            : paymentStatus === 'pending'
                              ? 'border-amber-500/40 text-amber-300 focus:border-amber-400'
                              : 'border-rose-500/40 text-rose-300 focus:border-rose-400'
                        }`}
                      >
                        <option value="paid">{t('pay_paid')}</option>
                        <option value="pending">{t('pay_pending')}</option>
                        <option value="overdue">{t('pay_overdue')}</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
              {tableRows.length === 0 && (
                <tr>
                  <td colSpan={8} className="block rounded-2xl border border-slate-800 py-10 px-4 text-center text-sm text-slate-400 md:table-cell md:rounded-none md:border-0">
                    {t('no_accounts_match')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Invoice Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-slate-700 p-6 sm:p-7 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-400" />
                {t('add_student_tuition_fee')}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePayment} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {t('student_label')}
                </label>
                <select
                  value={selectedStudentId}
                  onChange={e => setSelectedStudentId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                  required
                >
                  <option value="">{t('choose_student')}</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.full_name} ({s.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {t('billing_month')}
                </label>
                <input
                  type="text"
                  value={month}
                  onChange={e => setMonth(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {t('amount_label')} (UZS)
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {t('due_date_label')}
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {t('initial_status')}
                </label>
                <select
                  value={initialStatus}
                  onChange={e => setInitialStatus(e.target.value as PaymentStatus)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="pending">{t('pay_pending')}</option>
                  <option value="paid">{t('pay_paid')}</option>
                  <option value="overdue">{t('pay_overdue')}</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  {t('cancel_action')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-lg shadow-emerald-600/30 transition-all hover:scale-[1.02]"
                >
                  {t('issue_invoice')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
