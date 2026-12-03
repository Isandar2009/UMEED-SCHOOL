import React from 'react';
import { Outlet } from 'react-router-dom';
import { AppShell } from '../common/AppShell';

export const AdminLayout: React.FC = () => {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
};
