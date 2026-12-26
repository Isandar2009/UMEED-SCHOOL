import React from 'react';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { MobileBottomNav } from './MobileBottomNav';
import { NewsNotifications } from './NewsNotifications';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="relative flex min-h-[100dvh] flex-col bg-[#030712] text-slate-100 selection:bg-indigo-500/40 selection:text-indigo-200 lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden overflow-x-hidden w-full max-w-full">
    {/* Spatial Ambient Volumetric Glow Orbs */}
    <div className="pointer-events-none fixed -top-40 -left-40 h-[650px] w-[650px] rounded-full bg-gradient-to-br from-indigo-600/20 via-purple-600/10 to-transparent blur-[140px] animate-pulse-subtle" />
    <div className="pointer-events-none fixed -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-gradient-to-tl from-cyan-600/15 via-indigo-600/10 to-transparent blur-[150px] animate-pulse-subtle" style={{ animationDelay: '3s' }} />
    <div className="pointer-events-none fixed top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-indigo-500/5 blur-[160px]" />
    
    {/* Spatial Dot Matrix Grid Overlay */}
    <div className="pointer-events-none fixed inset-0 bg-spatial-grid opacity-35" />

    <Navbar />
    <NewsNotifications />

    <div className="relative z-10 mx-auto flex w-full max-w-7xl min-w-0 flex-1 lg:h-[calc(100dvh-4rem)] lg:min-h-0 lg:overflow-hidden">
      <Sidebar />
      <main className="min-w-0 flex-1 p-3.5 sm:p-6 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:p-8 pb-24 lg:pb-8">
        {children}
      </main>
    </div>

    {/* Dedicated Mobile Bottom Navigation Bar */}
    <MobileBottomNav />
  </div>
);
