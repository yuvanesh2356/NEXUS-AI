import React from 'react';
import { NavLink, useNavigate, useParams } from 'react-router-dom';
import {
  LayoutDashboard, FolderOpen, GitBranch, Clock, Radio,
  Lightbulb, Database, FileText, Settings, LogOut, Shield,
  ChevronRight, AlertTriangle
} from 'lucide-react';

const CASE_ID = 'case-001';

const NavSection = ({ label, children }) => (
  <div className="mb-4">
    <div className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-600">{label}</div>
    <div className="space-y-0.5">{children}</div>
  </div>
);

const NavItem = ({ to, icon: Icon, label, end }) => (
  <NavLink to={to} end={end} className={({ isActive }) => isActive ? 'nav-item-active' : 'nav-item'}>
    <Icon size={15} />
    <span>{label}</span>
  </NavLink>
);

export default function Sidebar({ onLogout }) {
  const navigate = useNavigate();

  return (
    <aside className="w-56 flex-shrink-0 bg-navy-900 border-r border-surface-border flex flex-col h-screen">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-surface-border">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-gold-500 flex items-center justify-center">
            <Radio size={14} className="text-navy-900" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-100 leading-none">NEXUS AI</div>
            <div className="text-[9px] text-slate-500 tracking-widest mt-0.5">INVESTIGATION PLATFORM</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-0.5">
        <NavSection label="Overview">
          <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" end />
        </NavSection>

        <NavSection label="Investigate">
          <NavItem to="/cases" icon={FolderOpen} label="Cases" end />
          <NavItem to={`/cases/${CASE_ID}/graph`} icon={GitBranch} label="Investigation Graph" />
          <NavItem to={`/cases/${CASE_ID}/timeline`} icon={Clock} label="Timeline · RECON" />
          <NavItem to={`/cases/${CASE_ID}/bridge`} icon={Radio} label="Bridge Analysis" />
          <NavItem to={`/cases/${CASE_ID}/leads`} icon={Lightbulb} label="Leads · NEXT" />
        </NavSection>

        <NavSection label="Evidence">
          <NavItem to={`/cases/${CASE_ID}/evidence`} icon={Database} label="Source Records" />
          <NavItem to={`/cases/${CASE_ID}/report`} icon={FileText} label="Reports" />
        </NavSection>
      </nav>

      {/* Active case indicator */}
      <div className="px-3 py-3 border-t border-surface-border">
        <button
          onClick={() => navigate(`/cases/${CASE_ID}`)}
          className="w-full text-left p-2 rounded-md bg-gold-500/8 border border-gold-500/20 hover:bg-gold-500/12 transition-colors group"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-semibold text-gold-500 uppercase tracking-wider">Active Case</span>
            <ChevronRight size={10} className="text-gold-500 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <div className="text-xs font-mono text-slate-200">NX-2026-014</div>
          <div className="text-[10px] text-slate-500 mt-0.5 truncate">Suspected Financial Network</div>
        </button>
      </div>

      {/* Disclaimer */}
      <div className="px-3 pb-2">
        <div className="flex items-start gap-1.5 p-2 rounded bg-amber-500/8 border border-amber-500/20">
          <AlertTriangle size={10} className="text-amber-500 mt-0.5 flex-shrink-0" />
          <div className="text-[9px] text-amber-600 leading-tight">Synthetic data — Hackathon prototype</div>
        </div>
      </div>

      {/* Bottom */}
      <div className="px-3 pb-4 border-t border-surface-border pt-3 space-y-0.5">
        <button className="nav-item w-full" onClick={() => {}}>
          <Settings size={15} />
          <span>Settings</span>
        </button>
        <button className="nav-item w-full text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={onLogout}>
          <LogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
