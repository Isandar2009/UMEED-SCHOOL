import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  color?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'purple' | 'cyan';
  trend?: string;
  trendUp?: boolean;
  variant?: 'default' | 'featured';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtext,
  icon: Icon,
  color = 'indigo',
  trend,
  trendUp = true,
  variant = 'default',
  onClick
}) => {
  const colorMap = {
    indigo: {
      bg: 'bg-indigo-500/15',
      text: 'text-indigo-300',
      border: 'border-indigo-500/30 hover:border-indigo-400',
      ring: 'ring-indigo-400/30',
      glow: 'group-hover:shadow-[0_0_35px_rgba(99,102,241,0.35)]',
      accent: 'from-indigo-400 via-indigo-500 to-purple-500',
      gradient: 'from-indigo-500/10 via-transparent to-transparent'
    },
    emerald: {
      bg: 'bg-emerald-500/15',
      text: 'text-emerald-300',
      border: 'border-emerald-500/30 hover:border-emerald-400',
      ring: 'ring-emerald-400/30',
      glow: 'group-hover:shadow-[0_0_35px_rgba(16,185,129,0.35)]',
      accent: 'from-emerald-400 via-teal-500 to-emerald-600',
      gradient: 'from-emerald-500/10 via-transparent to-transparent'
    },
    amber: {
      bg: 'bg-amber-500/15',
      text: 'text-amber-300',
      border: 'border-amber-500/30 hover:border-amber-400',
      ring: 'ring-amber-400/30',
      glow: 'group-hover:shadow-[0_0_35px_rgba(245,158,11,0.35)]',
      accent: 'from-amber-400 via-yellow-500 to-amber-600',
      gradient: 'from-amber-500/10 via-transparent to-transparent'
    },
    rose: {
      bg: 'bg-rose-500/15',
      text: 'text-rose-300',
      border: 'border-rose-500/30 hover:border-rose-400',
      ring: 'ring-rose-400/30',
      glow: 'group-hover:shadow-[0_0_35px_rgba(244,63,94,0.35)]',
      accent: 'from-rose-400 via-pink-500 to-rose-600',
      gradient: 'from-rose-500/10 via-transparent to-transparent'
    },
    purple: {
      bg: 'bg-purple-500/15',
      text: 'text-purple-300',
      border: 'border-purple-500/30 hover:border-purple-400',
      ring: 'ring-purple-400/30',
      glow: 'group-hover:shadow-[0_0_35px_rgba(168,85,247,0.35)]',
      accent: 'from-purple-400 via-indigo-500 to-purple-600',
      gradient: 'from-purple-500/10 via-transparent to-transparent'
    },
    cyan: {
      bg: 'bg-cyan-500/15',
      text: 'text-cyan-300',
      border: 'border-cyan-500/30 hover:border-cyan-400',
      ring: 'ring-cyan-400/30',
      glow: 'group-hover:shadow-[0_0_35px_rgba(6,182,212,0.35)]',
      accent: 'from-cyan-400 via-sky-500 to-indigo-600',
      gradient: 'from-cyan-500/10 via-transparent to-transparent'
    }
  };

  const scheme = colorMap[color];

  return (
    <div
      onClick={onClick}
      className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-b from-slate-900/90 via-slate-950/80 to-[#030712] p-4 sm:p-5 border border-white/10 backdrop-blur-2xl shadow-[0_16px_36px_-10px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-white/10 transition-all duration-300 hover:-translate-y-1.5 hover:border-white/20 touch-manipulation active:scale-[0.99] ${scheme.glow} ${
        onClick ? 'cursor-pointer' : ''
      } ${variant === 'featured' ? 'ring-2 ring-indigo-500/40 shadow-[0_0_30px_rgba(99,102,241,0.2)]' : ''}`}
    >
      {/* Top subtle chromatic accent glow bar */}
      <div className={`absolute inset-x-0 top-0 h-1 sm:h-1.5 bg-gradient-to-r ${scheme.accent} opacity-90 shadow-[0_0_12px_rgba(255,255,255,0.4)]`} />
      
      {/* Ambient volumetric spatial glow orb */}
      <div className={`absolute -top-12 -right-12 w-32 sm:w-36 h-32 sm:h-36 rounded-full bg-gradient-to-br ${scheme.gradient} blur-3xl pointer-events-none group-hover:scale-125 transition-transform duration-500`} />

      <div className="relative flex items-start justify-between gap-2 sm:gap-3">
        <span className="min-w-0 line-clamp-2 break-words text-[11px] sm:text-xs font-bold tracking-wider uppercase text-slate-400 group-hover:text-slate-300 transition-colors">
          {title}
        </span>
        <div
          className={`shrink-0 p-2 sm:p-2.5 rounded-xl sm:rounded-2xl ${scheme.bg} ${scheme.text} ring-1 ${scheme.ring} shadow-[0_0_20px_rgba(0,0,0,0.4)] transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}
        >
          <Icon className="w-4 h-4 sm:w-5 sm:h-5 drop-shadow-[0_0_8px_currentColor]" />
        </div>
      </div>

      <div className="relative mt-3 sm:mt-4 flex min-w-0 items-center justify-between gap-2">
        <div className="shrink-0 text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight font-mono">
          {value}
        </div>
        {trend && (
          <span
            className={`inline-flex max-w-[62%] items-center gap-1 text-[10px] sm:text-[11px] font-black px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full shrink-0 shadow-sm ${
              trendUp
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                : 'bg-rose-500/15 text-rose-300 border border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.2)]'
            }`}
          >
            {trendUp ? (
              <TrendingUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            ) : (
              <TrendingDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            )}
            <span className="truncate">{trend}</span>
          </span>
        )}
      </div>

      {subtext && (
        <p className="relative mt-2 sm:mt-3 text-[11px] sm:text-xs text-slate-400 font-medium line-clamp-2 leading-relaxed">
          {subtext}
        </p>
      )}
    </div>
  );
};
