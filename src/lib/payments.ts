import type { PaymentRecord, PaymentStatus } from '../types';

const getLocalDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export type StudentPaymentNoticeStatus = PaymentStatus | 'payment-day' | null;

export interface StudentPaymentNoticeState {
  status: StudentPaymentNoticeStatus;
  payment?: PaymentRecord;
  overduePayments?: PaymentRecord[];
  paidAmount?: number;
}

export const getPaymentsForStudents = (
  payments: readonly PaymentRecord[],
  studentIds: ReadonlySet<string>
): PaymentRecord[] => payments.filter(payment => studentIds.has(payment.student_id));

export const getPaymentStatus = (
  payment: PaymentRecord,
  today = new Date()
): PaymentStatus => {
  if (payment.status === 'paid') return 'paid';
  return payment.due_date < getLocalDateKey(today) ? 'overdue' : 'pending';
};

export interface PaymentSummary {
  totalCount: number;
  totalAmount: number;
  paidCount: number;
  pendingCount: number;
  overdueCount: number;
  paidAmount: number;
  pendingAmount: number;
  overdueAmount: number;
  paidPercentage: number;
  pendingPercentage: number;
  overduePercentage: number;
  collectionRate: number;
}

export const getPaymentSummary = (
  payments: readonly PaymentRecord[],
  today = new Date()
): PaymentSummary => {
  const amounts: Record<PaymentStatus, number> = { paid: 0, pending: 0, overdue: 0 };
  const counts: Record<PaymentStatus, number> = { paid: 0, pending: 0, overdue: 0 };
  let totalAmount = 0;

  payments.forEach(payment => {
    const amount = Number(payment.amount || 0);
    const status = getPaymentStatus(payment, today);
    totalAmount += amount;
    amounts[status] += amount;
    counts[status] += 1;
  });

  const percentages: Record<PaymentStatus, number> = { paid: 0, pending: 0, overdue: 0 };
  if (totalAmount > 0) {
    const shares = (['paid', 'pending', 'overdue'] as const).map(status => ({
      status,
      whole: (amounts[status] / totalAmount) * 100
    }));
    shares.forEach(({ status, whole }) => {
      percentages[status] = Math.floor(whole);
    });
    const pointsLeft = 100 - Object.values(percentages).reduce((sum, percentage) => sum + percentage, 0);
    shares
      .sort((first, second) => (second.whole % 1) - (first.whole % 1))
      .slice(0, pointsLeft)
      .forEach(({ status }) => {
        percentages[status] += 1;
      });
  }

  return {
    totalCount: payments.length,
    totalAmount,
    paidCount: counts.paid,
    pendingCount: counts.pending,
    overdueCount: counts.overdue,
    paidAmount: amounts.paid,
    pendingAmount: amounts.pending,
    overdueAmount: amounts.overdue,
    paidPercentage: percentages.paid,
    pendingPercentage: percentages.pending,
    overduePercentage: percentages.overdue,
    collectionRate: percentages.paid
  };
};

export const getStudentPaymentNotice = (
  payments: PaymentRecord[],
  studentId: string,
  today = new Date()
): StudentPaymentNoticeState => {
  const studentPayments = payments
    .filter(payment => payment.student_id === studentId)
    .sort((first, second) => second.due_date.localeCompare(first.due_date));
  const todayKey = getLocalDateKey(today);
  const currentMonthKey = todayKey.slice(0, 7);
  const currentMonthPayments = studentPayments.filter(payment => payment.due_date.startsWith(currentMonthKey));
  const currentMonthPayment = currentMonthPayments[0];
  const recentPaidPayments = studentPayments.filter(payment => {
    if (payment.status !== 'paid' || !payment.paid_at) return false;
    const paidAt = new Date(payment.paid_at).getTime();
    const timeSincePayment = today.getTime() - paidAt;
    return timeSincePayment >= 0 && timeSincePayment < 24 * 60 * 60 * 1000;
  });

  if (recentPaidPayments.length) {
    const latestPaidPayment = recentPaidPayments.sort(
      (first, second) => new Date(second.paid_at || 0).getTime() - new Date(first.paid_at || 0).getTime()
    )[0];
    return { status: 'paid', payment: latestPaidPayment };
  }

  const overduePayments = studentPayments.filter(payment => getPaymentStatus(payment, today) === 'overdue');
  if (overduePayments.length) {
    return { status: 'overdue', payment: overduePayments[0], overduePayments };
  }

  if (currentMonthPayment) {
    const status = getPaymentStatus(currentMonthPayment, today);
    return status === 'paid' ? { status: null } : { status, payment: currentMonthPayment };
  }

  const paymentDay = today.getDate();
  if (paymentDay < 5) return { status: 'pending', payment: currentMonthPayment };
  if (paymentDay === 5) return { status: 'payment-day', payment: currentMonthPayment };
  return { status: 'overdue', payment: currentMonthPayment };
};
