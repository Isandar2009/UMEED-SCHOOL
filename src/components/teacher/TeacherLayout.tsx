import React from 'react';
import { Outlet } from 'react-router-dom';
import { AppShell } from '../common/AppShell';

export const TeacherLayout: React.FC = () => {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
};
