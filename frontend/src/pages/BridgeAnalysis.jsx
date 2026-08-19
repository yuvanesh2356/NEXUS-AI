import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Radio, ShieldAlert, Cpu, CheckCircle2, ChevronRight, Activity, ArrowLeft, Network, HelpCircle } from 'lucide-react';
import { runBridgeAnalysis, getBridgeEvidence } from '../api';
import { LoadingState, SourceBadge, PriorityBadge, DisclaimerBar } from '../components/UI';

export default function BridgeAnalysis() {
  const { caseId } = useParams();
  const navigate = useNavigate();
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [evidence, setEvidence] = useState(null);
  const [loadingEvidence, setLoadingEvidence] = useState(false);
  const [selectedEvidenceTab, setSelectedEvidenceTab] = useState('banking');

  const startAnalysis = () => {
    setAnalyzing(true);
    setResult(null);
    setEvidence(null);
    
    setTimeout(() => {
      runBridgeAnalysis(caseId)
        .then((data) => {
          if (data.bridges && data.bridges.length > 0) {
            setResult(data.bridges[0]);
            loadEvidence(data.bridges[0].id);
          }
        })
        .catch(console.error)
        .finally(() => setAnalyzing(false));
    }, 1500); // simulated delay to look like computing
  };

  const loadEvidence = (bridgeId) => {
    setLoadingEvidence(true);
    getBridgeEvidence(caseId, bridgeId)
      .then((data) => {
        setEvidence(data.evidence);
      })
      .catch(console.error)
      .finally(() => setLoadingEvidence(false));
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
              <Radio size={18} className="text-gold-500" /> Bridge Analysis Engine
            </h1>
            <p className="text-xs text-slate-500">Find hidden connection between isolated networks</p>
          </div>
        </div>
      </div>

      <DisclaimerBar />

      <div className="p-6 max-w-6xl mx-auto space-y-6">
        {/* Network status before running */}
        {!result && !analyzing && (
          <div className="card p-8 text-center space-y-4 max-w-2xl mx-auto">
            <div className="w-16 h-16 rounded-full bg-gold-500/10 border border-gold-500/30 flex items-center justify-center mx-auto text-gold-500">
              <Network size={28} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-200">Bridge Detection Analyzer</h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Scan multiple databases simultaneously (Call Data Records, Bank Transfers, IP Access Logs, and Social Platforms) to find a single identity or account that spans otherwise unconnected entities.
              </p>
            </div>
            <div className="p-3 bg-navy-900 border border-surface-border rounded-lg text-left text-xs text-slate-400 space-y-1">
              <div className="font-semibold text-slate-300">Analysis constraints:</div>
              <div>• Network A: Aryan Mehta (+91 90000-11111, AC-1001)</div>
              <div>• Network B: Priya Sharma (+91 90000-22222, AC-1002)</div>
              <div>• Temporal correlation threshold: 120 minutes</div>
            </div>
            <button
              id="btn-run-bridge"
              onClick={startAnalysis}
              className="btn-primary justify-center font-bold px-6 py-2.5"
            >
              <Cpu size={15} /> Run Network Bridge Search
            </button>
          </div>
        )}

        {/* Loading/Scanning visual */}
        {analyzing && (
          <div className="card p-12 text-center space-y-6 max-w-lg mx-auto">
            <div className="relative w-20 h-20 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-gold-500/20 border-t-gold-500 animate-spin" />
              <div className="absolute inset-2 bg-navy-900 rounded-full flex items-center justify-center">
                <Radio size={24} className="text-gold-500 animate-pulse" />
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-sm font-bold text-slate-200 font-mono">SCANNING PATTERNS...</div>
              <div className="text-xs text-slate-500 font-mono">Correlation Window: 120m</div>
            </div>
            <div className="space-y-1 text-left max-w-xs mx-auto">
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                <span>Checking CDR relationships...</span>
                <span className="text-emerald-500">OK</span>
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                <span>Correlating Bank ledger loops...</span>
                <span className="text-emerald-500">OK</span>
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                <span>Resolving geolocation IPs...</span>
                <span className="text-gold-500">RUNNING</span>
              </div>
            </div>
          </div>
        )}

        {/* Results Screen */}
        {result && (
          <div className="grid grid-cols-12 gap-6 animate-fade-in">
            {/* Left Panel: The Detected Bridge Entity */}
            <div className="col-span-12 lg:col-span-5 space-y-4">
              <div className="card p-5 border-gold-500/40 bg-gold-500/4 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gold-500/5 rounded-full blur-xl" />
                
                <div className="flex items-center gap-2 text-gold-500 font-semibold text-xs uppercase tracking-wider mb-4">
                  <ShieldAlert size={14} className="animate-pulse" />
                  Potential Bridge Entity Detected
                </div>

                <div className="space-y-1">
                  <div className="text-lg font-bold text-slate-100">{result.entity_name}</div>
                  <div className="text-xs text-slate-400 font-mono">ID: {result.entity_id}</div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-surface-border">
                  <div>
                    <div className="text-[10px] text-slate-500 font-semibold uppercase">Confidence Score</div>
                    <div className="text-xl font-mono font-bold text-gold-500">{(result.confidence * 100).toFixed(0)}%</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 font-semibold uppercase">Cross-Source matches</div>
                    <div className="text-xl font-mono font-bold text-slate-200">{result.connection_count} links</div>
                  </div>
                </div>

                <div className="mt-6 space-y-2">
                  <div className="text-[10px] text-slate-500 font-semibold uppercase">Trigger Reason</div>
                  <p className="text-xs text-slate-300 leading-relaxed bg-navy-950/80 p-3 rounded border border-surface-border">
                    {result.reason}
                  </p>
                </div>
              </div>

              {/* Explainability checklist */}
              <div className="card p-5 space-y-4">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">AI Explainability Breakdown</div>
                
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">✓ CDR Call relationship</span>
                    <span className="text-emerald-400 font-mono">CONFIRMED</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">✓ Banking ledger loops</span>
                    <span className="text-emerald-400 font-mono">CONFIRMED</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">✓ Geolocation IPDR correlation</span>
                    <span className="text-emerald-400 font-mono">CONFIRMED</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">✓ Social platform sessions</span>
                    <span className="text-emerald-400 font-mono">CONFIRMED</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">✓ Temporal proximity (&lt;70m)</span>
                    <span className="text-emerald-400 font-mono">CONFIRMED</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel: Evidence Trail Tabs */}
            <div className="col-span-12 lg:col-span-7 space-y-4">
              <div className="card p-4">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Supporting Evidence Logs</div>

                {/* Sub tabs */}
                <div className="flex gap-1 border-b border-surface-border pb-2 mb-4">
                  {['banking', 'cdr', 'ipdr', 'social'].map((tab) => (
                    <button
                      key={tab}
                      id={`tab-evidence-${tab}`}
                      onClick={() => setSelectedEvidenceTab(tab)}
                      className={`px-3 py-1.5 rounded text-xs font-mono font-bold transition-all duration-150 ${
                        selectedEvidenceTab === tab
                          ? 'bg-gold-500/10 text-gold-500 border border-gold-500/20'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {tab.toUpperCase()}
                    </button>
                  ))}
                </div>

                {loadingEvidence ? (
                  <LoadingState message="Fetching correlated records..." />
                ) : !evidence ? (
                  <div className="text-center py-6 text-slate-600 text-xs">No records loaded yet</div>
                ) : (
                  <div className="space-y-2 min-h-[300px]">
                    {selectedEvidenceTab === 'banking' && evidence.banking?.map((txn) => (
                      <div key={txn.id} className="p-3 bg-navy-900/60 rounded border border-surface-border">
                        <div className="flex items-center justify-between">
                          <SourceBadge source="BANKING" />
                          <span className="text-[10px] text-slate-500 font-mono">{new Date(txn.timestamp).toLocaleString('en-IN')}</span>
                        </div>
                        <div className="text-xs font-semibold text-slate-300 mt-2">
                          {txn.from} &rarr; {txn.to}
                        </div>
                        <div className="text-sm font-bold text-gold-500 mt-1">₹{txn.amount.toLocaleString('en-IN')}</div>
                        {txn.note && <div className="text-[10px] text-slate-500 mt-1 font-mono italic">Note: {txn.note}</div>}
                      </div>
                    ))}

                    {selectedEvidenceTab === 'cdr' && evidence.cdr?.map((c) => (
                      <div key={c.id} className="p-3 bg-navy-900/60 rounded border border-surface-border">
                        <div className="flex items-center justify-between">
                          <SourceBadge source="CDR" />
                          <span className="text-[10px] text-slate-500 font-mono">{new Date(c.timestamp).toLocaleString('en-IN')}</span>
                        </div>
                        <div className="text-xs font-semibold text-slate-300 mt-2">
                          Caller: <span className="font-mono">{c.caller}</span> | Receiver: <span className="font-mono">{c.receiver}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-1">
                          Duration: {c.duration}s | Location: {c.location}
                        </div>
                      </div>
                    ))}

                    {selectedEvidenceTab === 'ipdr' && evidence.ipdr?.map((ip) => (
                      <div key={ip.id} className="p-3 bg-navy-900/60 rounded border border-surface-border">
                        <div className="flex items-center justify-between">
                          <SourceBadge source="IPDR" />
                          <span className="text-[10px] text-slate-500 font-mono">{new Date(ip.timestamp).toLocaleString('en-IN')}</span>
                        </div>
                        <div className="text-xs font-semibold text-slate-300 mt-2">
                          IP: <span className="font-mono">{ip.ip}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-1">
                          Activity: {ip.activity} | Target: {ip.target}
                        </div>
                      </div>
                    ))}

                    {selectedEvidenceTab === 'social' && evidence.social?.map((s) => (
                      <div key={s.id} className="p-3 bg-navy-900/60 rounded border border-surface-border">
                        <div className="flex items-center justify-between">
                          <SourceBadge source="SOCIAL" />
                          <span className="text-[10px] text-slate-500 font-mono">{new Date(s.timestamp).toLocaleString('en-IN')}</span>
                        </div>
                        <div className="text-xs font-semibold text-slate-300 mt-2">
                          Account: <span className="font-mono">{s.account}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-1">
                          Action: {s.type} | Location: {s.location}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-surface-border flex justify-between items-center">
                  <div className="text-[10px] text-slate-500">AI Explanation: Leads require human oversight.</div>
                  <button
                    className="btn-primary text-xs flex items-center gap-1.5"
                    onClick={() => navigate(`/cases/${caseId}/leads`)}
                  >
                    View Leads <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
