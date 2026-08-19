import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FolderOpen, GitBranch, Clock, Radio, Lightbulb, Database,
  FileText, User, Phone, CreditCard, Globe, ChevronRight, AlertCircle
} from 'lucide-react';
import { getCase, getEntities, getLeads } from '../api';
import { LoadingState, PriorityBadge, StatusBadge, DisclaimerBar, SourceBadge, formatDateTime } from '../components/UI';

const CASE_ID = 'case-001';

const EntityChip = ({ icon: Icon, label, type }) => {
  const colors = {
    Person: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
    Phone: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    BankAccount: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    SocialAccount: 'bg-pink-500/10 border-pink-500/30 text-pink-400',
  };
  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-medium ${colors[type] || 'bg-navy-800 border-surface-border text-slate-400'}`}>
      <Icon size={11} />
      <span className="font-mono">{label}</span>
    </div>
  );
};

export default function CaseDetail() {
  const { caseId } = useParams();
  const navigate = useNavigate();
  const [caseData, setCaseData] = useState(null);
  const [entities, setEntities] = useState(null);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getCase(caseId),
      getEntities(caseId),
      getLeads(caseId),
    ]).then(([c, e, l]) => {
      setCaseData(c);
      setEntities(e);
      setLeads(l);
    }).finally(() => setLoading(false));
  }, [caseId]);

  if (loading) return <div className="p-6"><LoadingState message="Loading case workspace..." /></div>;
  if (!caseData || caseData.error) return (
    <div className="p-6 flex items-center gap-2 text-red-400">
      <AlertCircle size={16} /> Case not found or backend unavailable.
    </div>
  );

  const ACTIONS = [
    { label: 'Investigation Graph', icon: GitBranch, path: 'graph', color: 'text-blue-400' },
    { label: 'Timeline · RECON', icon: Clock, path: 'timeline', color: 'text-emerald-400' },
    { label: 'Bridge Analysis', icon: Radio, path: 'bridge', color: 'text-gold-500', highlight: true },
    { label: 'Leads · NEXT', icon: Lightbulb, path: 'leads', color: 'text-violet-400' },
    { label: 'Source Records', icon: Database, path: 'evidence', color: 'text-slate-400' },
    { label: 'Investigation Report', icon: FileText, path: 'report', color: 'text-slate-400' },
  ];

  return (
    <div className="h-full overflow-y-auto">
      {/* Header */}
      <div className="px-6 py-4 border-b border-surface-border bg-navy-900/50">
        <div className="flex items-center gap-2 text-xs text-slate-600 mb-2 font-mono">
          <span className="hover:text-slate-400 cursor-pointer" onClick={() => navigate('/cases')}>Cases</span>
          <ChevronRight size={10} />
          <span className="text-gold-500">{caseData.case_number}</span>
        </div>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-slate-100">{caseData.title}</h1>
              <PriorityBadge priority={caseData.priority?.toUpperCase()} />
              <StatusBadge status={caseData.status} />
            </div>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">{caseData.description}</p>
          </div>
          <div className="text-right text-xs text-slate-500 space-y-1 flex-shrink-0 ml-6">
            <div>Investigator: <span className="text-slate-300">{caseData.investigator}</span></div>
            <div>Opened: <span className="text-slate-300 font-mono">{formatDateTime(caseData.opened_at)}</span></div>
            <div className="font-mono text-gold-500 font-semibold">{caseData.case_number}</div>
          </div>
        </div>

        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-surface-border text-xs text-slate-500">
          <span className="text-slate-200 font-semibold">{caseData.entity_count}</span> entities
          <span className="text-slate-600">·</span>
          <span className="text-slate-200 font-semibold">{caseData.record_count}</span> records
          <span className="text-slate-600">·</span>
          <span className="text-slate-200 font-semibold">{caseData.lead_count}</span> leads
        </div>
      </div>

      <DisclaimerBar />

      <div className="p-6 grid grid-cols-12 gap-4">
        {/* Quick Actions */}
        <div className="col-span-12">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Investigation Modules</div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
            {ACTIONS.map(a => (
              <button key={a.path}
                onClick={() => navigate(`/cases/${caseId}/${a.path}`)}
                className={`card p-3 text-left hover:border-gold-500/30 transition-all duration-200 group ${a.highlight ? 'border-gold-500/30 bg-gold-500/5' : ''}`}>
                <a.icon size={18} className={`${a.color} mb-2 group-hover:scale-110 transition-transform`} />
                <div className="text-xs font-semibold text-slate-300 group-hover:text-white transition-colors leading-tight">{a.label}</div>
                {a.highlight && <div className="text-[9px] text-gold-500 mt-1">Hero Feature</div>}
              </button>
            ))}
          </div>
        </div>

        {/* Entities Panel */}
        {entities && (
          <div className="col-span-12 lg:col-span-7">
            <div className="card p-4">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Entities in Case</div>
              <div className="space-y-3">
                {/* Persons */}
                {entities.persons?.length > 0 && (
                  <div>
                    <div className="text-[10px] text-slate-600 uppercase tracking-wider mb-2">Persons</div>
                    <div className="space-y-2">
                      {entities.persons.map(p => (
                        <div key={p.id} className={`flex items-center gap-3 p-2.5 rounded-md border ${p.id === 'person-003' ? 'border-gold-500/30 bg-gold-500/8' : 'border-surface-border bg-navy-900/40'}`}>
                          <div className="w-7 h-7 rounded-full bg-blue-500/20 flex items-center justify-center">
                            <User size={13} className="text-blue-400" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-200">{p.name}</span>
                              {p.id === 'person-003' && <span className="badge-high text-[9px]">BRIDGE ENTITY</span>}
                            </div>
                            <div className="text-xs text-slate-500">{p.location} · Risk: {p.risk_score}/10</div>
                          </div>
                          <div className="text-[10px] text-slate-600">{p.alias}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Phones */}
                  <div>
                    <div className="text-[10px] text-slate-600 uppercase tracking-wider mb-2">Phones</div>
                    <div className="space-y-1">
                      {entities.phones?.map(p => (
                        <div key={p.id} className={`p-2 rounded border text-xs font-mono ${p.id === 'phone-003' ? 'border-gold-500/30 bg-gold-500/8 text-gold-400' : 'border-surface-border text-slate-400'}`}>
                          {p.number}
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Accounts */}
                  <div>
                    <div className="text-[10px] text-slate-600 uppercase tracking-wider mb-2">Bank Accounts</div>
                    <div className="space-y-1">
                      {entities.bank_accounts?.map(a => (
                        <div key={a.id} className={`p-2 rounded border text-xs font-mono ${a.id === 'acc-003' ? 'border-gold-500/30 bg-gold-500/8 text-gold-400' : 'border-surface-border text-slate-400'}`}>
                          {a.account_number}
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Social */}
                  <div>
                    <div className="text-[10px] text-slate-600 uppercase tracking-wider mb-2">Social Accounts</div>
                    <div className="space-y-1">
                      {entities.social_accounts?.map(s => (
                        <div key={s.id} className={`p-2 rounded border text-xs font-mono ${s.id === 'soc-003' ? 'border-gold-500/30 bg-gold-500/8 text-gold-400' : 'border-surface-border text-slate-400'}`}>
                          {s.handle}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Leads Panel */}
        <div className="col-span-12 lg:col-span-5">
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Investigative Leads</div>
              <button className="btn-ghost text-xs" onClick={() => navigate(`/cases/${caseId}/leads`)}>View all</button>
            </div>
            <div className="space-y-2">
              {leads.map(l => (
                <div key={l.id} className="p-3 rounded-md bg-navy-900/60 border border-surface-border hover:border-gold-500/20 transition-colors cursor-pointer"
                  onClick={() => navigate(`/cases/${caseId}/leads`)}>
                  <div className="flex items-start justify-between gap-2">
                    <PriorityBadge priority={l.priority} />
                    <div className="flex gap-1 flex-wrap">
                      {l.sources?.map(s => <SourceBadge key={s} source={s} />)}
                    </div>
                  </div>
                  <div className="text-xs text-slate-300 mt-2 leading-relaxed">{l.title}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
