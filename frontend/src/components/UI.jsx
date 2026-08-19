import React from 'react';

export function SourceBadge({ source }) {
  const map = {
    CDR: 'source-cdr',
    BANKING: 'source-banking',
    IPDR: 'source-ipdr',
    SOCIAL: 'source-social',
  };
  return <span className={map[source] || 'source-cdr'}>{source}</span>;
}

export function PriorityBadge({ priority }) {
  const map = {
    HIGH: 'badge-high',
    MEDIUM: 'badge-medium',
    LOW: 'badge-low',
    CRITICAL: 'badge-critical',
  };
  return <span className={map[priority] || 'badge-low'}>{priority}</span>;
}

export function StatusBadge({ status }) {
  const map = {
    active: 'badge-active',
    review: 'badge-review',
    closed: 'text-slate-500 text-xs font-semibold',
    open: 'badge-active',
  };
  return <span className={map[status] || 'badge-low'}>{status?.toUpperCase()}</span>;
}

export function Spinner({ size = 'md' }) {
  const s = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-8 h-8' : 'w-6 h-6';
  return (
    <div className={`${s} border-2 border-gold-500/30 border-t-gold-500 rounded-full animate-spin`} />
  );
}

export function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center h-48 gap-3">
      <Spinner />
      <div className="text-sm text-slate-500">{message}</div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex flex-col items-center justify-center h-48 gap-2 text-center p-6">
      {Icon && <Icon size={28} className="text-slate-600 mb-2" />}
      <div className="text-sm font-medium text-slate-400">{title}</div>
      {subtitle && <div className="text-xs text-slate-600">{subtitle}</div>}
    </div>
  );
}

export function PageHeader({ title, subtitle, actions, breadcrumb }) {
  return (
    <div className="px-6 py-4 border-b border-surface-border bg-navy-900/50">
      {breadcrumb && (
        <div className="text-xs text-slate-600 mb-1 font-mono">{breadcrumb}</div>
      )}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-100">{title}</h1>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function DisclaimerBar() {
  return (
    <div className="disclaimer-bar mx-6 mt-4">
      <span className="font-semibold">⚠</span>
      AI assists the investigator. It does not determine guilt. &nbsp;·&nbsp; Synthetic / Simulated Data — Hackathon Prototype
    </div>
  );
}

export function StatCard({ label, value, sub, accent }) {
  const accentMap = {
    gold: 'border-t-gold-500',
    red: 'border-t-red-500',
    emerald: 'border-t-emerald-500',
    blue: 'border-t-blue-500',
    violet: 'border-t-violet-500',
  };
  return (
    <div className={`stat-card border-t-2 ${accentMap[accent] || 'border-t-navy-600'}`}>
      <div className="text-2xl font-bold text-slate-100">{value}</div>
      <div className="text-xs font-medium text-slate-400">{label}</div>
      {sub && <div className="text-[10px] text-slate-600 mt-0.5">{sub}</div>}
    </div>
  );
}

export function formatTime(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function formatDateTime(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: false
  });
}
