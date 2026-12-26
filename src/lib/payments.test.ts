import { describe, expect, it } from 'vitest';
import { PaymentRecord } from '../types';
import { getPaymentStatus, getPaymentSummary, getPaymentsForStudents } from './payments';

const createPayment = (status: PaymentRecord['status'], due_date: string): PaymentRecord => ({
  id: 'payment-1',
  student_id: 'student-1',
  month: 'November 2026',
  amount: 100,
  status,
  due_date
});

describe('getPaymentStatus', () => {
  const today = new Date(2026, 10, 6, 12);

  it('keeps a payment due today pending for the full day', () => {
    expect(getPaymentStatus(createPayment('pending', '2026-11-06'), today)).toBe('pending');
  });

  it('marks an unpaid payment due yesterday as overdue', () => {
    expect(getPaymentStatus(createPayment('pending', '2026-11-05'), today)).toBe('overdue');
  });

  it('keeps a payment due tomorrow pending', () => {
    expect(getPaymentStatus(createPayment('pending', '2026-11-07'), today)).toBe('pending');
  });

  it('keeps an already paid payment paid after its due date', () => {
    expect(getPaymentStatus(createPayment('paid', '2026-11-05'), today)).toBe('paid');
  });
});

describe('getPaymentsForStudents', () => {
  it('excludes payment records that are not linked to current student profiles', () => {
    const payments = [
      createPayment('paid', '2026-11-05'),
      { ...createPayment('pending', '2026-11-06'), id: 'payment-2', student_id: 'missing-student' }
    ];

    expect(getPaymentsForStudents(payments, new Set(['student-1']))).toEqual([payments[0]]);
    expect(getPaymentsForStudents(payments, new Set())).toEqual([]);
  });
});

describe('getPaymentSummary', () => {
  it('uses the same status buckets, totals, and amount-based percentages for dashboards and invoices', () => {
    const today = new Date(2026, 10, 6, 12);
    const payments = [
      { ...createPayment('paid', '2026-11-05'), amount: 50 },
      { ...createPayment('pending', '2026-11-06'), id: 'payment-2', amount: 25 },
      { ...createPayment('pending', '2026-11-05'), id: 'payment-3', amount: 25 },
      { ...createPayment('overdue', '2026-11-07'), id: 'payment-4', amount: 0 }
    ];

    const summary = getPaymentSummary(payments, today);

    expect(summary).toMatchObject({
      totalCount: 4,
      totalAmount: 100,
      paidCount: 1,
      pendingCount: 2,
      overdueCount: 1,
      paidAmount: 50,
      pendingAmount: 25,
      overdueAmount: 25,
      paidPercentage: 50,
      pendingPercentage: 25,
      overduePercentage: 25,
      collectionRate: 50
    });
    expect(summary.paidAmount + summary.pendingAmount + summary.overdueAmount).toBe(summary.totalAmount);
    expect(summary.paidPercentage + summary.pendingPercentage + summary.overduePercentage).toBe(100);
  });
});
