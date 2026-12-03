import React from 'react';
import { Outlet } from 'react-router-dom';
import { AppShell } from '../common/AppShell';
import { StudentPaymentNotice } from './StudentPaymentNotice';

export const StudentLayout: React.FC = () => {
  return (
    <AppShell>
      <StudentPaymentNotice />
      <Outlet />
    </AppShell>
  );
};
