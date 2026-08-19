import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, Filter, ArrowLeft, Database, Phone, CreditCard, Globe, Link2 } from 'lucide-react';
import { getTimeline } from '../api';
import { LoadingState, SourceBadge, formatDateTime, DisclaimerBar } from '../components/UI';

export default function Timeline() {
  const { caseId } = useParams();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    getTimeline(caseId, filter)
      .then(setEvents)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [caseId, filter]);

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
              <Clock size={18} className="text-gold-500" /> Timeline · RECON
            </h1>
            <p className="text-xs text-slate-500">Cross-source chronological logs</p>
          </div>
        </div>
      </div>

      <DisclaimerBar />

      <div className="p-6 max-w-4xl mx-auto space-y-6">
        {/* Source Filter Tabs */}
        <div className="flex items-center justify-between border-b border-surface-border pb-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            <Filter size={14} /> Filter Timeline Sources
          </div>
          <div className="flex gap-1.5">
            {['ALL', 'CDR', 'BANKING', 'IPDR', 'SOCIAL'].map((src) => (
              <button
                key={src}
                id={`btn-filter-${src}`}
                onClick={() => setFilter(src)}
                className={`px-3 py-1.5 rounded text-xs font-mono font-bold transition-all duration-150 ${
                  filter === src
                    ? 'bg-gold-500/15 text-gold-500 border border-gold-500/30'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-navy-800'
                }`}
              >
                {src}
              </button>
            ))}
          </div>
        </div>

        {/* Timeline Log Feed */}
        {loading ? (
          <LoadingState message="Reconstructing chronological feed..." />
        ) : events.length === 0 ? (
          <div className="card p-12 text-center text-slate-500 space-y-2">
            <Clock size={32} className="mx-auto text-slate-700" />
            <div className="text-sm font-semibold">No records matches this filter</div>
            <p className="text-xs text-slate-600">Try switching to "ALL" to inspect the complete sequence.</p>
          </div>
        ) : (
          <div className="relative border-l-2 border-surface-border pl-6 ml-3 py-2 space-y-6">
            {events.map((ev, index) => {
              // Pick dot colors based on source
              let dotClass = 'timeline-dot-cdr';
              if (ev.source === 'BANKING') dotClass = 'timeline-dot-banking';
              if (ev.source === 'IPDR') dotClass = 'timeline-dot-ipdr';
              if (ev.source === 'SOCIAL') dotClass = 'timeline-dot-social';

              // Hero pattern highlight: Rohan Das's actions
              const isHeroEvent = ev.entities.includes('person-003');

              return (
                <div key={ev.id} className="relative group animate-fade-in">
                  {/* Absolute positioning of timeline dot connector */}
                  <div className={`absolute -left-[31px] top-1.5 ${dotClass}`} />

                  <div className={`card p-4 hover:border-surface-border/80 transition-all duration-200 ${isHeroEvent ? 'border-gold-500/20 bg-gold-500/3' : ''}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <SourceBadge source={ev.source} />
                          <span className="text-[10px] text-slate-500 font-mono tracking-wider">
                            {ev.event_type.toUpperCase()}
                          </span>
                          <span className="text-[10px] text-slate-500">•</span>
                          <span className="text-[10px] text-slate-400 font-mono font-semibold">
                            {formatDateTime(ev.timestamp)}
                          </span>
                          {isHeroEvent && (
                            <span className="text-[9px] bg-gold-500/10 text-gold-500 px-1 rounded border border-gold-500/20 font-bold">
                              BRIDGE SUBJECT ACTIVE
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-slate-200 mt-1 leading-snug">
                          {ev.description}
                        </p>
                      </div>
                      
                      <button
                        className="btn-ghost p-1 text-slate-500 hover:text-slate-300 flex-shrink-0"
                        title="View Original Records"
                        onClick={() => navigate(`/cases/${caseId}/evidence`, { state: { highlightRecordId: ev.record_id, sourceFilter: ev.source } })}
                      >
                        <Link2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
