/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ShoppingBag, ShieldCheck, Lock, UserCheck, 
  HelpCircle, Sparkles, Cpu, CpuIcon
} from 'lucide-react';
import { User } from '../types.js';

interface LoginViewProps {
  onLogin: (user: User) => void;
}

export default function LoginView({ onLogin }: LoginViewProps) {
  const [username, setUsername] = useState('manager_sarah');
  const [password, setPassword] = useState('••••••••');
  const [role, setRole] = useState<'Admin' | 'Store Manager'>('Store Manager');
  const [fullName, setFullName] = useState('Sarah Jenkins');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin({
      id: role === 'Admin' ? 'USR-ADMIN' : 'USR-MANAGER',
      username,
      fullName: role === 'Admin' ? 'Administrator Alex' : fullName,
      role
    });
  };

  return (
    <div id="login-container" className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* Decorative ambient blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full filter blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full filter blur-3xl pointer-events-none"></div>

      <div id="login-card" className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10 space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3.5 bg-emerald-500 text-slate-950 rounded-2xl shadow-lg shadow-emerald-500/20">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <div>
            <h1 className="font-sans font-extrabold text-2xl text-white tracking-tight">SmartMart AI</h1>
            <p className="text-[10px] text-emerald-400 font-mono tracking-widest uppercase">GPU Accelerated Retail Inventory Intelligence</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs text-slate-300">
          
          {/* Role selector */}
          <div className="space-y-2">
            <label className="block text-[10px] uppercase font-mono text-slate-400 font-bold">Select Console Access Role</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => { setRole('Store Manager'); setUsername('manager_sarah'); setFullName('Sarah Jenkins'); }}
                className={`py-3 rounded-xl border font-bold transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                  role === 'Store Manager' 
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 font-extrabold shadow-lg shadow-emerald-500/5' 
                    : 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-400'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                <span>Store Manager</span>
              </button>

              <button
                type="button"
                onClick={() => { setRole('Admin'); setUsername('admin_alex'); setFullName('Administrator Alex'); }}
                className={`py-3 rounded-xl border font-bold transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                  role === 'Admin' 
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 font-extrabold shadow-lg shadow-emerald-500/5' 
                    : 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-400'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>System Admin</span>
              </button>
            </div>
          </div>

          {/* User inputs */}
          <div className="space-y-1">
            <label className="block text-[10px] uppercase font-mono text-slate-400 font-bold">Operator Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-all font-mono"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] uppercase font-mono text-slate-400 font-bold">Consoles Token Password</label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-3 pl-10 focus:outline-none focus:border-emerald-500 transition-all"
                required
              />
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          {/* Log In Button */}
          <button
            type="submit"
            className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-xl font-extrabold text-sm shadow-xl shadow-emerald-500/10 transition-all cursor-pointer mt-2"
          >
            Launch Intelligent Console
          </button>
        </form>

        {/* Footer info */}
        <div className="pt-4 border-t border-slate-800 text-center flex items-center justify-center gap-2 text-[10px] text-slate-500 font-mono">
          <Cpu className="w-4 h-4 text-emerald-500" />
          <span>Secured with NVIDIA Multi-tenant sandboxes</span>
        </div>

      </div>
    </div>
  );
}
