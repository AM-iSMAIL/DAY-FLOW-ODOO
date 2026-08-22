import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'purple';
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'indigo',
  trend,
}) => {
  const colorMap = {
    indigo: {
      bg: 'bg-indigo-50',
      border: 'border-indigo-100',
      icon: 'text-indigo-600',
    },
    emerald: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-100',
      icon: 'text-emerald-600',
    },
    amber: {
      bg: 'bg-amber-50',
      border: 'border-amber-100',
      icon: 'text-amber-600',
    },
    rose: {
      bg: 'bg-rose-50',
      border: 'border-rose-100',
      icon: 'text-rose-600',
    },
    purple: {
      bg: 'bg-purple-50',
      border: 'border-purple-100',
      icon: 'text-purple-600',
    },
  };

  const scheme = colorMap[color] || colorMap.indigo;

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs oneui-card-hover flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider">
          {title}
        </span>
        <div className={`p-2.5 rounded-2xl ${scheme.bg} border ${scheme.border} shadow-2xs`}>
          <Icon className={`w-5 h-5 ${scheme.icon}`} />
        </div>
      </div>
      <div className="mt-4">
        <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-['Outfit'] tracking-tight">
          {value}
        </p>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          {subtitle && <p className="text-xs text-slate-700 font-semibold truncate">{subtitle}</p>}
          {trend && (
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 shrink-0 ${
                trend.isPositive
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                  : 'bg-rose-50 text-rose-700 border border-rose-100'
              }`}
            >
              {trend.isPositive ? '↑' : '↓'} {trend.value}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
