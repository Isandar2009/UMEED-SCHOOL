import React from 'react';
import { UserRole, AttendanceStatus, PaymentStatus } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface BadgeProps {
  type?: 'role' | 'attendance' | 'payment' | 'custom';
  value: string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ type = 'custom', value, className = '' }) => {
  const { t, language } = useLanguage();

  const getBadgeStyle = () => {
    switch (type) {
      case 'role': {
        const role = value as UserRole;
        if (role === 'admin') {
          return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
        }
        if (role === 'teacher_assistant') {
          return 'bg-violet-500/10 text-violet-300 border-violet-500/20';
        }
        if (role === 'teacher') {
          return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
        }
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      }

      case 'attendance': {
        const att = value as AttendanceStatus;
        if (att === 'present') {
          return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
        }
        if (att === 'late') {
          return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
        }
        if (att === 'excused') {
          return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
        }
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      }

      case 'payment': {
        const pay = value as PaymentStatus;
        if (pay === 'paid') {
          return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
        }
        if (pay === 'pending') {
          return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
        }
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      }

      default:
        return 'bg-slate-700/50 text-slate-300 border-slate-600/30';
    }
  };

  const formatText = () => {
    if (type === 'role') {
      if (value === 'admin') return t('role_admin');
      if (value === 'teacher_assistant') return t('role_teacher_assistant');
      if (value === 'teacher') return t('role_teacher');
      if (value === 'student') return t('role_student');
    }
    if (type === 'attendance') {
      if (value === 'present') return t('att_present');
      if (value === 'late') return t('att_late');
      if (value === 'absent') return t('att_absent');
      if (value === 'excused') return t('att_excused');
    }
    if (type === 'payment') {
      if (value === 'paid') return t('pay_paid');
      if (value === 'pending') return t('pay_pending');
      if (value === 'overdue') return t('pay_overdue');
    }
    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  return (
    <span
      className={`inline-flex max-w-full items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-normal text-center break-words border ${getBadgeStyle()} ${className}`}
    >
      {formatText()}
    </span>
  );
};
