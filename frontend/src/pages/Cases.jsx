import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderOpen, Search, GitBranch, Clock, Radio, Lightbulb, ChevronRight, Filter } from 'lucide-react';
import { getCases } from '../api';
import { LoadingState, PriorityBadge, StatusBadge, formatDateTime } from '../components/UI';

const PRIORITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

export default function Cases() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    getCases().then(setCases).finally(() => setLoading(false));
  }, []);

  const filtered = cases
    .filter(c => filter === 'all' || c.status === filter)
    .filter(c => !search || c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.case_number.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 9) - (PRIORITY_ORDER[b.priority] ?? 9));

  return (
    <div className="h-full overflow-y-auto">
      <div className="px-6 py-4 border-b border-surface-border bg-navy-900/40 sticky top-0 z-10 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <FolderOpen size={18} className="text-gold-500" /> Investigations
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">{cases.length} cases in system</p>
          </div>
          <button className="btn-primary text-xs" onClick={() => navigate('/cases/case-001')}>
            Open Active Case <ChevronRight size={12} />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {/* Filters */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              id="cases-search"
              type="text"
              placeholder="Search cases..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-8 text-xs"
            />
          </div>
          <div className="flex gap-1">
            {['all', 'active', 'review', 'closed'].map(f => (
              <button key={f} id={`filter-${f}`}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${filter === f
                  ? 'bg-gold-500/15 text-gold-500 border border-gold-500/30'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-navy-800'}`}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {loading ? <LoadingState /> : (
          <div className="space-y-2">
            {filtered.map(c => (
              <div key={c.id}
                onClick={() => navigate(`/cases/${c.id}`)}
                className={`card p-4 cursor-pointer hover:border-gold-500/30 transition-all duration-200 group ${c.id === 'case-001' ? 'border-gold-500/25 bg-gold-500/4' : ''}`}>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-navy-700 border border-surface-border flex items-center justify-center flex-shrink-0 group-hover:border-gold-500/30 transition-colors">
                    <FolderOpen size={16} className="text-slate-400 group-hover:text-gold-500 transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-gold-500 font-semibold">{c.case_number}</span>
                      {c.id === 'case-001' && (
                        <span className="flex items-center gap-1 text-[10px] text-red-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" /> LIVE
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-semibold text-slate-200 mt-0.5 group-hover:text-white transition-colors">{c.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{c.investigator} · Opened {formatDateTime(c.opened_at)}</div>
                  </div>
                  <div className="flex items-center gap-3 text-center flex-shrink-0">
                    <div>
                      <div className="text-base font-bold text-slate-200">{c.entity_count}</div>
                      <div className="text-[10px] text-slate-600">entities</div>
                    </div>
                    <div>
                      <div className="text-base font-bold text-slate-200">{c.record_count}</div>
                      <div className="text-[10px] text-slate-600">records</div>
                    </div>
                    <div>
                      <div className="text-base font-bold text-slate-200">{c.lead_count}</div>
                      <div className="text-[10px] text-slate-600">leads</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <PriorityBadge priority={c.priority?.toUpperCase()} />
                    <StatusBadge status={c.status} />
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                    <button className="btn-ghost text-xs p-1.5" onClick={e => { e.stopPropagation(); navigate(`/cases/${c.id}/graph`); }} title="Graph">
                      <GitBranch size={13} />
                    </button>
                    <button className="btn-ghost text-xs p-1.5" onClick={e => { e.stopPropagation(); navigate(`/cases/${c.id}/timeline`); }} title="Timeline">
                      <Clock size={13} />
                    </button>
                    <button className="btn-ghost text-xs p-1.5" onClick={e => { e.stopPropagation(); navigate(`/cases/${c.id}/bridge`); }} title="Bridge">
                      <Radio size={13} />
                    </button>
                    <ChevronRight size={14} className="text-slate-600 group-hover:text-gold-500 transition-colors" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
