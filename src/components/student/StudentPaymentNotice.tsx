import React from 'react';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { getStudentPaymentNotice } from '../../lib/payments';
import { formatDate } from '../../lib/date';

export const StudentPaymentNotice: React.FC = () => {
  const { currentUser } = useAuth();
  const { payments } = useData();
  const { language } = useLanguage();

  if (!currentUser) return null;

  const notice = getStudentPaymentNotice(payments, currentUser.id);
  if (!notice.status) return null;

  const payment = notice.payment;
  const amountText = payment
    ? `${Number(payment.amount).toLocaleString()} ${language === 'uz' ? "so'm" : 'UZS'}`
    : '';
  const monthText = payment
    ? formatDate(new Date(`${payment.due_date}T00:00:00`), 'month-year', language)
    : formatDate(new Date(), 'month-year', language);
  const overduePayments = notice.overduePayments || (payment ? [payment] : []);
  const overdueMonths = [...new Set(overduePayments.map(overdue =>
    formatDate(new Date(`${overdue.due_date}T00:00:00`), 'month-year', language)
  ))];
  const totalOverdue = overduePayments.reduce((total, overdue) => total + Number(overdue.amount), 0);

  if (notice.status === 'paid') {
    return (
      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 shadow-lg shadow-emerald-950/20">
        <div className="rounded-xl bg-emerald-500/20 p-2.5 text-emerald-400">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <p className="text-sm font-extrabold uppercase tracking-wide text-emerald-200">
          {language === 'uz' ? "To'lov to'langan" : 'Payment received'}
        </p>
      </div>
    );
  }

  if (notice.status === 'overdue') {
    return (
      <div
        role="alert"
        aria-live="assertive"
        className="mb-6 rounded-2xl border-2 border-rose-500/60 bg-rose-950/40 p-4 shadow-lg shadow-rose-950/30"
      >
        <div className="flex items-start gap-3">
          <div className="shrink-0 rounded-xl bg-rose-500/20 p-2.5 text-rose-300">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-extrabold uppercase tracking-wide text-rose-200">
              {language === 'uz' ? "Muhim xabar: To'lov muddati o'tgan" : 'Important: Payment overdue'}
            </p>
            <p className="mt-1 text-sm font-semibold leading-relaxed text-white">
              {overduePayments.length
                ? overduePayments.length > 1
                  ? language === 'uz'
                    ? `${overdueMonths.join(', ')} to'lovlari muddati o'tgan. Jami qarzdorlik: ${totalOverdue.toLocaleString()} so'm. Iltimos, imkon qadar tezroq to'lang yoki ma'muriyat bilan bog'laning.`
                    : `Payments for ${overdueMonths.join(', ')} are overdue. Total due: ${totalOverdue.toLocaleString()} UZS. Please pay as soon as possible or contact the administration.`
                  : language === 'uz'
                    ? `${monthText} to'lovi muddati o'tgan (${payment?.due_date}). ${amountText} to'lang yoki ma'muriyat bilan bog'laning.`
                    : `Your ${monthText} payment is overdue (due ${payment?.due_date}). Please pay ${amountText} or contact the administration.`
                : language === 'uz'
                  ? `${monthText} uchun to'lov muddati 5-kuni edi. Iltimos, to'lovni amalga oshiring yoki ma'muriyat bilan bog'laning.`
                  : `Your ${monthText} payment was due on the 5th. Please pay or contact the administration.`}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (notice.status === 'payment-day') {
    return (
      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-indigo-500/40 bg-indigo-950/30 p-4 shadow-lg shadow-indigo-950/20">
        <div className="rounded-xl bg-indigo-500/20 p-2.5 text-indigo-300">
          <Clock className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-extrabold uppercase tracking-wide text-indigo-200">
            {language === 'uz' ? "Bugun to'lov kuni — 5-sana" : 'Today is payment day — the 5th'}
          </p>
          {payment && (
            <p className="mt-1 text-sm font-semibold text-white">{monthText}: {amountText}.</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6 flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4 shadow-lg shadow-amber-950/20">
      <div className="rounded-xl bg-amber-500/20 p-2.5 text-amber-400">
        <Clock className="h-5 w-5" />
      </div>
      <div>
        <p className="text-sm font-extrabold uppercase tracking-wide text-amber-200">
          {language === 'uz' ? "To'lov eslatmasi" : 'Payment reminder'}
        </p>
        <p className="text-sm font-semibold text-white">
          {payment
            ? language === 'uz'
              ? `${monthText} to'lovi 5-kungacha: ${amountText}.`
              : `${monthText} payment is due by the 5th: ${amountText}.`
            : language === 'uz'
              ? `${monthText} uchun oylik to'lov 5-kuni.`
              : `Monthly payment for ${monthText} is due on the 5th.`}
        </p>
      </div>
    </div>
  );
};
