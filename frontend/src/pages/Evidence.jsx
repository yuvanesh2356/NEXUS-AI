import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Database, Filter, ArrowLeft, Search, Eye, AlertTriangle } from 'lucide-react';
import { getEvidence } from '../api';
import { LoadingState, SourceBadge, formatDateTime, DisclaimerBar } from '../components/UI';

export default function Evidence() {
  const { caseId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // State for filter tab
  const [activeTab, setActiveTab] = useState(() => {
    return location.state?.sourceFilter?.toUpperCase() || 'ALL';
  });
  
  const [search, setSearch] = useState('');
  const [highlightId, setHighlightId] = useState(() => {
    return location.state?.highlightRecordId || null;
  });

  useEffect(() => {
    setLoading(true);
    getEvidence(caseId, activeTab === 'ALL' ? null : activeTab)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [caseId, activeTab]);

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
              <Database size={18} className="text-gold-500" /> Source Records &amp; Evidence
            </h1>
            <p className="text-xs text-slate-500">Authorized synthetic registry data dumps</p>
          </div>
        </div>
      </div>

      <DisclaimerBar />

      <div className="p-6 max-w-6xl mx-auto space-y-4">
        {/* Filters and search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-surface-border pb-3">
          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {['ALL', 'CDR', 'BANKING', 'IPDR', 'SOCIAL'].map((tab) => (
              <button
                key={tab}
                id={`tab-evidence-main-${tab}`}
                onClick={() => {
                  setActiveTab(tab);
                  setHighlightId(null);
                }}
                className={`px-3 py-1.5 rounded text-xs font-mono font-bold transition-all duration-150 flex-shrink-0 ${
                  activeTab === tab
                    ? 'bg-gold-500/15 text-gold-500 border border-gold-500/30'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-navy-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              id="evidence-search"
              type="text"
              placeholder="Search records content..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-8 text-xs"
            />
          </div>
        </div>

        {/* Records Lists */}
        {loading ? (
          <LoadingState message="Extracting source payload tables..." />
        ) : !data ? (
          <div className="text-red-400 text-xs text-center py-8">Failed to fetch evidence records.</div>
        ) : (
          <div className="space-y-6">
            {/* CDR Records Table */}
            {data.cdr && (activeTab === 'ALL' || activeTab === 'CDR') && (
              <div className="card p-4">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">CDR — Call Data Records</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-surface-border text-slate-500 font-mono">
                        <th className="pb-2">Timestamp</th>
                        <th className="pb-2">Caller Number</th>
                        <th className="pb-2">Receiver Number</th>
                        <th className="pb-2">Duration</th>
                        <th className="pb-2">Cell Tower Location</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-border/50 text-slate-300 font-mono">
                      {data.cdr
                        .filter(r => !search || r.caller.includes(search) || r.receiver.includes(search) || r.tower_location.toLowerCase().includes(search.toLowerCase()))
                        .map((r) => (
                          <tr key={r.id} className={`hover:bg-navy-800/40 ${highlightId === r.id ? 'bg-gold-500/10 text-gold-400 font-bold' : ''}`}>
                            <td className="py-2.5">{formatDateTime(r.timestamp)}</td>
                            <td className="py-2.5">{r.caller}</td>
                            <td className="py-2.5">{r.receiver}</td>
                            <td className="py-2.5">{r.duration_seconds}s</td>
                            <td className="py-2.5 text-slate-400">{r.tower_location}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Banking Ledger Table */}
            {data.banking && (activeTab === 'ALL' || activeTab === 'BANKING') && (
              <div className="card p-4">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Banking Transfers &amp; Ledgers</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-surface-border text-slate-500 font-mono">
                        <th className="pb-2">Timestamp</th>
                        <th className="pb-2">From Account</th>
                        <th className="pb-2">To Account</th>
                        <th className="pb-2">Amount</th>
                        <th className="pb-2">Reference/Note</th>
                        <th className="pb-2">Indicator</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-border/50 text-slate-300 font-mono">
                      {data.banking
                        .filter(r => !search || r.from_account.includes(search) || r.to_account.includes(search) || (r.note && r.note.toLowerCase().includes(search.toLowerCase())))
                        .map((r) => (
                          <tr key={r.id} className={`hover:bg-navy-800/40 ${highlightId === r.id ? 'bg-gold-500/10 text-gold-400 font-bold' : ''}`}>
                            <td className="py-2.5">{formatDateTime(r.timestamp)}</td>
                            <td className="py-2.5">{r.from_account}</td>
                            <td className="py-2.5">{r.to_account}</td>
                            <td className="py-2.5 font-bold text-gold-500">₹{r.amount.toLocaleString('en-IN')}</td>
                            <td className="py-2.5 text-slate-400">{r.note || '—'}</td>
                            <td className="py-2.5">
                              {r.flagged ? (
                                <span className="text-[10px] bg-red-500/20 text-red-400 border border-red-500/30 px-1 py-0.5 rounded font-bold">
                                  ANOMALOUS
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-500">NORMAL</span>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* IPDR Table */}
            {data.ipdr && (activeTab === 'ALL' || activeTab === 'IPDR') && (
              <div className="card p-4">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">IPDR — Internet Protocol Data Records</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-surface-border text-slate-500 font-mono">
                        <th className="pb-2">Timestamp</th>
                        <th className="pb-2">IP Address</th>
                        <th className="pb-2">Activity Type</th>
                        <th className="pb-2">Target Endpoint</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-border/50 text-slate-300 font-mono">
                      {data.ipdr
                        .filter(r => !search || r.ip_address.includes(search) || r.activity_type.toLowerCase().includes(search.toLowerCase()) || r.target_url.toLowerCase().includes(search.toLowerCase()))
                        .map((r) => (
                          <tr key={r.id} className={`hover:bg-navy-800/40 ${highlightId === r.id ? 'bg-gold-500/10 text-gold-400 font-bold' : ''}`}>
                            <td className="py-2.5">{formatDateTime(r.timestamp)}</td>
                            <td className="py-2.5 font-bold text-slate-200">{r.ip_address}</td>
                            <td className="py-2.5">{r.activity_type}</td>
                            <td className="py-2.5 text-slate-400">{r.target_url}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Social Activities Table */}
            {data.social && (activeTab === 'ALL' || activeTab === 'SOCIAL') && (
              <div className="card p-4">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Social Media Activity Dumps</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-surface-border text-slate-500 font-mono">
                        <th className="pb-2">Timestamp</th>
                        <th className="pb-2">Handle</th>
                        <th className="pb-2">Action</th>
                        <th className="pb-2">Content Snippet</th>
                        <th className="pb-2">Geolocation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-border/50 text-slate-300 font-mono">
                      {data.social
                        .filter(r => !search || r.account.includes(search) || r.activity_type.toLowerCase().includes(search.toLowerCase()) || (r.content && r.content.toLowerCase().includes(search.toLowerCase())))
                        .map((r) => (
                          <tr key={r.id} className={`hover:bg-navy-800/40 ${highlightId === r.id ? 'bg-gold-500/10 text-gold-400 font-bold' : ''}`}>
                            <td className="py-2.5">{formatDateTime(r.timestamp)}</td>
                            <td className="py-2.5 text-pink-400">{r.account}</td>
                            <td className="py-2.5 uppercase text-[10px] font-bold">{r.activity_type}</td>
                            <td className="py-2.5 text-slate-400 max-w-xs truncate">{r.content || '—'}</td>
                            <td className="py-2.5 text-slate-400">{r.location}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
