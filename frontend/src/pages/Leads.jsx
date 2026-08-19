import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Lightbulb, Filter, ArrowLeft, ChevronDown, ChevronUp, Link2, Info, CheckCircle2 } from 'lucide-react';
import { getLeads } from '../api';
import { LoadingState, PriorityBadge, SourceBadge, formatDateTime, DisclaimerBar } from '../components/UI';

export default function Leads() {
  const { caseId } = useParams();
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [expandedLeadId, setExpandedLeadId] = useState(null);

  useEffect(() => {
    getLeads(caseId, priorityFilter === 'ALL' ? null : priorityFilter)
      .then(setLeads)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [caseId, priorityFilter]);

  const toggleLead = (leadId) => {
    setExpandedLeadId(expandedLeadId === leadId ? null : leadId);
  };

  return (
    <div className="h-full overflow-y-auto">
      {/* Header */}
      <div className="px-6 py-4 border-b border-surface-border bg-navy-900/40 sticky top-0 z-10 backdrop-blur-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(`/cases/${caseId}`)} className="btn-ghost p-1.5 rounded-full">
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Lightbulb size={18} className="text-gold-500" /> Leads · NEXT
            </h1>
            <p className="text-xs text-slate-500">Prioritized investigative recommendations</p>
          </div>
        </div>
      </div>

      <DisclaimerBar />

      <div className="p-6 max-w-4xl mx-auto space-y-6">
        {/* Priority Filters */}
        <div className="flex items-center justify-between border-b border-surface-border pb-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            <Filter size={14} /> Filter Priority
          </div>
          <div className="flex gap-1.5">
            {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map((prio) => (
              <button
                key={prio}
                id={`btn-prio-${prio}`}
                onClick={() => setPriorityFilter(prio)}
                className={`px-3 py-1.5 rounded text-xs font-mono font-bold transition-all duration-150 ${
                  priorityFilter === prio
                    ? 'bg-gold-500/15 text-gold-500 border border-gold-500/30'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-navy-800'
                }`}
              >
                {prio}
              </button>
            ))}
          </div>
        </div>

        {/* Leads List */}
        {loading ? (
          <LoadingState message="Ranking leads by risk weights..." />
        ) : leads.length === 0 ? (
          <div className="card p-12 text-center text-slate-500 space-y-2">
            <Lightbulb size={32} className="mx-auto text-slate-700" />
            <div className="text-sm font-semibold">No prioritized leads found</div>
          </div>
        ) : (
          <div className="space-y-3">
            {leads.map((l) => {
              const isExpanded = expandedLeadId === l.id;

              return (
                <div
                  key={l.id}
                  className={`card transition-all duration-200 ${
                    l.priority === 'HIGH' ? 'border-red-500/30' : 'border-surface-border'
                  } ${isExpanded ? 'bg-navy-900/60' : 'hover:border-surface-border/85'}`}
                >
                  {/* Lead Header Summary */}
                  <div
                    className="p-4 flex items-start justify-between gap-4 cursor-pointer"
                    onClick={() => toggleLead(l.id)}
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <PriorityBadge priority={l.priority} />
                        <span className="text-[10px] text-slate-500 font-mono">
                          Generated {formatDateTime(l.created_at)}
                        </span>
                        <div className="flex gap-1.5">
                          {l.sources?.map((s) => (
                            <SourceBadge key={s} source={s} />
                          ))}
                        </div>
                      </div>
                      <h3 className="text-sm font-bold text-slate-200 mt-1 leading-snug">
                        {l.title}
                      </h3>
                    </div>

                    <div className="text-slate-500 flex-shrink-0 self-center">
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </div>
                  </div>

                  {/* Expanded Lead Details */}
                  {isExpanded && (
                    <div className="px-4 pb-4 pt-2 border-t border-surface-border/60 space-y-4 animate-fade-in text-xs">
                      {/* Description */}
                      <div className="space-y-1">
                        <div className="font-semibold text-slate-400">Analysis Description</div>
                        <p className="text-slate-300 leading-relaxed">{l.description}</p>
                      </div>

                      {/* AI Reasoning / Pattern */}
                      <div className="space-y-1">
                        <div className="font-semibold text-gold-500 flex items-center gap-1">
                          <Info size={12} /> Why this lead? (AI Reasoning)
                        </div>
                        <p className="text-slate-300 leading-relaxed bg-navy-950 p-3 rounded border border-surface-border font-mono text-[11px]">
                          {l.reason}
                        </p>
                      </div>

                      {/* Supporting entities and navigation */}
                      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-surface-border/40">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-500">Related Entities:</span>
                          <div className="flex gap-1 flex-wrap">
                            {l.related_entities?.map((ent) => (
                              <span
                                key={ent}
                                className="px-1.5 py-0.5 rounded bg-navy-800 border border-surface-border text-[10px] font-mono text-slate-400"
                              >
                                {ent}
                              </span>
                            ))}
                          </div>
                        </div>

                        <button
                          className="btn-secondary text-xs flex items-center gap-1 px-3 py-1.5"
                          onClick={() =>
                            navigate(`/cases/${caseId}/evidence`, {
                              state: { sourceFilter: l.sources[0] || 'ALL' },
                            })
                          }
                        >
                          <Link2 size={12} /> Inspect Evidence Records
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
