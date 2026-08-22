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
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'ABSENT':
      case 'REJECTED':
      case 'TERMINATED':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'HALF_DAY':
      case 'PENDING':
      case 'DRAFT':
      case 'PROCESSED':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'LEAVE':
      case 'ON_LEAVE':
      case 'SICK':
      case 'PAID_LEAVE':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const formatText = (text: string) => {
    return text.replace(/_/g, ' ');
  };

  const sizeClasses = size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1 font-semibold rounded-full border uppercase tracking-wider ${sizeClasses} ${getStyle()}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
      {formatText(status)}
    </span>
  );
};
