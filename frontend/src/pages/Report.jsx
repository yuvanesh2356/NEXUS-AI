import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FileText, ArrowLeft, Printer, Save, CheckCircle, Info } from 'lucide-react';
import { getReport } from '../api';
import { LoadingState, PriorityBadge, SourceBadge, formatDateTime, DisclaimerBar } from '../components/UI';

export default function Report() {
  const { caseId } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState(
    'Rohan Das appears to act as a cross-source intermediary. Pattern of cash transfers suggests active structuring or layering. Recommend immediate issuance of formal requisition commands for original provider records.'
  );
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getReport(caseId)
      .then(setReport)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [caseId]);

  const handlePrint = () => {
    window.print();
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (loading) return <div className="p-6"><LoadingState message="Compiling investigation dossier..." /></div>;
  if (!report) return <div className="p-6 text-red-400">Failed to load investigation report.</div>;

  return (
    <div className="h-full overflow-y-auto print:bg-white print:text-black">
      {/* Header */}
      <div className="px-6 py-4 border-b border-surface-border bg-navy-900/40 sticky top-0 z-10 backdrop-blur-sm flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(`/cases/${caseId}`)} className="btn-ghost p-1.5 rounded-full">
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <FileText size={18} className="text-gold-500" /> Case Report Generator
            </h1>
            <p className="text-xs text-slate-500">Official export ready dossier compile</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={handleSave} className="btn-secondary text-xs flex items-center gap-1">
            <Save size={13} /> {saved ? 'Saved' : 'Save Notes'}
          </button>
          <button onClick={handlePrint} className="btn-primary text-xs flex items-center gap-1">
            <Printer size={13} className="text-navy-900" /> Export / Print Report
          </button>
        </div>
      </div>

      <DisclaimerBar />

      {/* Main Print Container */}
      <div className="p-6 max-w-4xl mx-auto space-y-6 print:p-0 print:max-w-full">
        {/* Printable Card */}
        <div className="card p-8 bg-navy-900/20 border-surface-border space-y-6 print:border-0 print:bg-white print:p-0">
          
          {/* Logo / Header Block */}
          <div className="flex items-start justify-between border-b border-surface-border/80 pb-6 print:border-black/20">
            <div>
              <div className="text-xs font-bold text-gold-500 font-mono tracking-widest print:text-black/80">NEXUS AI SYSTEM</div>
              <h2 className="text-xl font-bold text-slate-100 mt-1 print:text-black">INVESTIGATIVE BRIEF</h2>
              <div className="text-xs text-slate-500 mt-1">Generated: {formatDateTime(report.generated_at)}</div>
            </div>
            <div className="text-right">
              <div className="text-xs font-mono font-bold text-slate-400 print:text-black">CASE ID: {report.case.case_number}</div>
              <div className="text-[10px] text-slate-500 mt-1">Investigator: {report.case.investigator}</div>
            </div>
          </div>

          {/* Section: Case Metadata Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded bg-navy-950/60 border border-surface-border/40 print:bg-black/5 print:border-black/10">
            <div>
              <div className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">Dossier Priority</div>
              <div className="text-xs font-bold text-slate-200 mt-0.5 print:text-black">{report.case.priority?.toUpperCase()}</div>
            </div>
            <div>
              <div className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">Dossier Status</div>
              <div className="text-xs font-bold text-slate-200 mt-0.5 print:text-black">{report.case.status?.toUpperCase()}</div>
            </div>
            <div>
              <div className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">Total Entities</div>
              <div className="text-xs font-bold text-slate-200 mt-0.5 print:text-black">{report.case.entity_count} resolved</div>
            </div>
            <div>
              <div className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">Supporting Records</div>
              <div className="text-xs font-bold text-slate-200 mt-0.5 print:text-black">{report.case.record_count} events</div>
            </div>
          </div>

          {/* Section: Description */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-gold-500 uppercase tracking-wider border-b border-surface-border pb-1 print:text-black print:border-black/10">Case Synopsis</h3>
            <p className="text-xs text-slate-300 leading-relaxed print:text-black">{report.case.description}</p>
          </div>

          {/* Section: Bridge Entity */}
          {report.bridge_entities?.length > 0 && (
            <div className="space-y-2 bg-gold-500/5 p-4 rounded border border-gold-500/20 print:bg-black/5 print:border-black/20">
              <h3 className="text-xs font-bold text-gold-500 uppercase tracking-wider flex items-center gap-1.5 print:text-black">
                Detected Cross-Source Bridge Entity
              </h3>
              {report.bridge_entities.map((b, i) => (
                <div key={i} className="text-xs space-y-2 mt-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200 print:text-black">{b.entity_name} ({b.entity_type})</span>
                    <span className="font-mono text-gold-500 font-semibold print:text-black">Confidence: {(b.confidence * 100).toFixed(0)}%</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed print:text-black">{b.reason}</p>
                </div>
              ))}
            </div>
          )}

          {/* Section: Key Entities Table */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-gold-500 uppercase tracking-wider border-b border-surface-border pb-1 print:text-black print:border-black/10">Resolved Key Entities</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] font-mono">
                <thead>
                  <tr className="border-b border-surface-border text-slate-500">
                    <th className="pb-1">Name</th>
                    <th className="pb-1">Alias</th>
                    <th className="pb-1">Location</th>
                    <th className="pb-1">Risk Weight</th>
                    <th className="pb-1">Description / Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border/40 text-slate-300 print:text-black">
                  {report.key_entities?.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2 font-bold">{p.name}</td>
                      <td className="py-2">{p.alias}</td>
                      <td className="py-2">{p.location}</td>
                      <td className="py-2 font-bold">{p.risk_score}/10</td>
                      <td className="py-2 text-slate-400 print:text-black/80">{p.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section: Prioritized Leads */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-gold-500 uppercase tracking-wider border-b border-surface-border pb-1 print:text-black print:border-black/10">Prioritized Leads (NEXT Engine)</h3>
            <div className="space-y-3">
              {report.prioritized_leads?.map((l, idx) => (
                <div key={idx} className="p-3 bg-navy-950/40 rounded border border-surface-border/40 space-y-1 print:bg-white print:border-black/10">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-red-400 font-mono text-[10px] print:text-red-600">[{l.priority}]</span>
                    <span className="font-bold text-slate-200 text-xs print:text-black">{l.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed print:text-black/80">{l.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Chronological Timeline Summary */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-gold-500 uppercase tracking-wider border-b border-surface-border pb-1 print:text-black print:border-black/10">Chronological Event Logs</h3>
            <div className="space-y-1">
              {report.timeline_summary?.map((e, idx) => (
                <div key={idx} className="flex gap-2 items-start py-1.5 text-[11px] font-mono border-b border-surface-border/20 print:border-black/5">
                  <span className="text-slate-500 flex-shrink-0">{formatDateTime(e.timestamp)}</span>
                  <span className="text-gold-500 font-bold flex-shrink-0">[{e.source}]</span>
                  <span className="text-slate-300 print:text-black">{e.description}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Investigator notes textbox */}
          <div className="space-y-2 pt-4 border-t border-surface-border/80 print:border-black/20 print:hidden">
            <h3 className="text-xs font-bold text-gold-500 uppercase tracking-wider">Investigator Summary Notes</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full bg-navy-800 border border-surface-border rounded p-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-gold-500/50"
              placeholder="Enter investigator observations..."
            />
          </div>

          {/* Printable notes summary */}
          <div className="hidden print:block space-y-2 pt-4 border-t border-black/20">
            <h3 className="text-xs font-bold text-black uppercase tracking-wider">Investigator Summary Notes</h3>
            <p className="text-xs text-black leading-relaxed font-serif whitespace-pre-wrap">{notes}</p>
          </div>

          {/* Disclaimer Footer Block */}
          <div className="border-t border-surface-border/60 pt-4 text-center text-[10px] text-slate-500 print:text-black/60 print:border-black/20">
            <div className="font-semibold">{report.disclaimer}</div>
            <div className="mt-1">{report.ai_explanation}</div>
          </div>

        </div>
      </div>
    </div>
  );
}
