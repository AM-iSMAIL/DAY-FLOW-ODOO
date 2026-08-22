import React from 'react';

interface BadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ status, size = 'sm' }) => {
  const normalized = status.toUpperCase();

  const getStyle = () => {
    switch (normalized) {
      case 'PRESENT':
      case 'ACTIVE':
      case 'APPROVED':
      case 'PAID':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
      case 'ABSENT':
      case 'REJECTED':
      case 'TERMINATED':
        return 'bg-rose-50 text-rose-700 border-rose-200/80';
      case 'HALF_DAY':
      case 'PENDING':
      case 'DRAFT':
      case 'PROCESSED':
        return 'bg-amber-50 text-amber-700 border-amber-200/80';
      case 'LEAVE':
      case 'ON_LEAVE':
      case 'SICK':
      case 'PAID_LEAVE':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200/80';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const formatText = (text: string) => {
    return text.replace(/_/g, ' ');
  };

  const sizeClasses = size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold rounded-full border uppercase tracking-wider ${sizeClasses} ${getStyle()}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
      {formatText(status)}
    </span>
  );
};
