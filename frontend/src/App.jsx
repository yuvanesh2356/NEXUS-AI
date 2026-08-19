import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Cases from './pages/Cases';
import CaseDetail from './pages/CaseDetail';
import InvestigationGraph from './pages/InvestigationGraph';
import Timeline from './pages/Timeline';
import BridgeAnalysis from './pages/BridgeAnalysis';
import Leads from './pages/Leads';
import Evidence from './pages/Evidence';
import Report from './pages/Report';

export default function App() {
  const [auth, setAuth] = useState(() => !!localStorage.getItem('nexus_auth'));

  if (!auth) {
    return <Login onLogin={() => { localStorage.setItem('nexus_auth', '1'); setAuth(true); }} />;
  }

  return (
    <div className="flex h-screen bg-[#040d1a] overflow-hidden">
      <Sidebar onLogout={() => { localStorage.removeItem('nexus_auth'); setAuth(false); }} />
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/cases" element={<Cases />} />
          <Route path="/cases/:caseId" element={<CaseDetail />} />
          <Route path="/cases/:caseId/graph" element={<InvestigationGraph />} />
          <Route path="/cases/:caseId/timeline" element={<Timeline />} />
          <Route path="/cases/:caseId/bridge" element={<BridgeAnalysis />} />
          <Route path="/cases/:caseId/leads" element={<Leads />} />
          <Route path="/cases/:caseId/evidence" element={<Evidence />} />
          <Route path="/cases/:caseId/report" element={<Report />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}
