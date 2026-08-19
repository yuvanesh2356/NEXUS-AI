import React, { useState } from 'react';
import { Radio, Shield, Eye, EyeOff, AlertTriangle } from 'lucide-react';

export default function Login({ onLogin }) {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!user || !pass) { setError('Please enter credentials.'); return; }
    setLoading(true);
    setTimeout(() => {
      if (user === 'investigator' && pass === 'nexus2026') {
        onLogin();
      } else {
        setError('Invalid credentials. Use investigator / nexus2026');
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#040d1a] flex items-center justify-center relative overflow-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: 'linear-gradient(rgba(240,192,64,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(240,192,64,0.15) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }}
      />
      {/* Glow blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl" />

      <div className="relative w-full max-w-md px-6 animate-fade-in">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gold-500/15 border border-gold-500/30 mb-4">
            <Radio size={24} className="text-gold-500" />
          </div>
          <h1 className="text-2xl font-bold text-slate-100">NEXUS AI</h1>
          <p className="text-xs text-slate-500 tracking-widest uppercase mt-1">Multi-Source Investigative Analytics Platform</p>
        </div>

        {/* Card */}
        <div className="card-elevated p-6 rounded-xl border border-surface-border/80">
          <div className="flex items-center gap-2 mb-5 pb-4 border-b border-surface-border">
            <Shield size={14} className="text-gold-500" />
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Secure Access</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Investigator ID</label>
              <input
                id="nexus-username"
                type="text"
                value={user}
                onChange={e => setUser(e.target.value)}
                placeholder="investigator"
                className="input-field"
                autoComplete="username"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Access Code</label>
              <div className="relative">
                <input
                  id="nexus-password"
                  type={show ? 'text' : 'password'}
                  value={pass}
                  onChange={e => setPass(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pr-10"
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                  {show ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-2.5 rounded bg-red-500/10 border border-red-500/20 text-xs text-red-400">
                <AlertTriangle size={12} /> {error}
              </div>
            )}

            <button id="nexus-login-btn" type="submit" disabled={loading}
              className="btn-primary w-full justify-center py-2.5 text-sm mt-2 disabled:opacity-60">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-navy-900/30 border-t-navy-900 rounded-full animate-spin" />
                  Authenticating...
                </span>
              ) : 'Access Platform'}
            </button>
          </form>

          <div className="mt-4 p-2.5 rounded bg-navy-800/80 border border-surface-border">
            <div className="text-[10px] text-slate-600 font-mono">
              Demo: <span className="text-slate-400">investigator</span> / <span className="text-slate-400">nexus2026</span>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-4 text-center">
          <p className="text-[10px] text-slate-700 leading-relaxed">
            Synthetic / Simulated Data — Hackathon Prototype<br />
            AI assists the investigator. It does not determine guilt.
          </p>
        </div>
      </div>
    </div>
  );
}
