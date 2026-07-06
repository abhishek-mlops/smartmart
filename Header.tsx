/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bell, RefreshCw, Database, CloudLightning, ShieldCheck, Sun, Moon } from 'lucide-react';
import { User, Alert } from '../types.js';

interface HeaderProps {
  user: User | null;
  alerts: Alert[];
  onRefresh: () => void;
  isRefreshing: boolean;
}

export default function Header({ user, alerts, onRefresh, isRefreshing }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');

  const unreadAlerts = alerts.filter(a => a.severity === 'error' || a.severity === 'warning');

  return (
    <header id="header-bar" className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 fixed top-0 right-0 left-64 z-10 shadow-sm">
      {/* Search / Title Context */}
      <div className="flex items-center gap-6">
        <h2 id="header-context-title" className="font-sans font-semibold text-slate-800 text-lg tracking-tight">
          Enterprise Retail Console
        </h2>
        
        {/* Status Indicators (Cloud readiness) */}
        <div id="infrastructure-statuses" className="hidden lg:flex items-center gap-3 text-xs bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full font-mono text-slate-500">
          <div className="flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-emerald-500" />
            <span>BigQuery: Connected</span>
          </div>
          <span className="text-slate-300">|</span>
          <div className="flex items-center gap-1.5">
            <CloudLightning className="w-3.5 h-3.5 text-emerald-500" />
            <span>GCS: Mounted</span>
          </div>
          <span className="text-slate-300">|</span>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>RAPIDS: Simulated</span>
          </div>
        </div>
      </div>

      {/* Actions (Alerts, Sync, Profile) */}
      <div className="flex items-center gap-4">
        {/* Sync Refresh Button */}
        <button
          id="sync-refresh-btn"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors relative flex items-center justify-center"
          title="Synchronize and Recalculate Dashboard Stats"
        >
          <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin text-emerald-500' : ''}`} />
        </button>

        {/* Notifications Alert Dropdown */}
        <div className="relative">
          <button
            id="notifications-alert-btn"
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors relative flex items-center justify-center"
          >
            <Bell className="w-5 h-5" />
            {unreadAlerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white animate-pulse"></span>
            )}
          </button>

          {showNotifications && (
            <div id="notifications-dropdown" className="absolute right-0 mt-3 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl py-3 z-50 text-sm animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                <span className="font-semibold text-slate-800">Critical Alerts</span>
                <span className="text-xs bg-rose-50 text-rose-600 font-mono font-bold px-1.5 py-0.5 rounded">
                  {unreadAlerts.length} Action Items
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                {unreadAlerts.map((alert) => (
                  <div key={alert.id} className="p-3 hover:bg-slate-50 transition-colors">
                    <p className="font-medium text-slate-800 text-xs flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${alert.severity === 'error' ? 'bg-rose-500' : 'bg-amber-500'}`}></span>
                      {alert.title}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{alert.message}</p>
                  </div>
                ))}
              </div>
              <div className="px-4 pt-2 border-t border-slate-100 text-center">
                <p className="text-[10px] text-slate-400 font-mono">Real-time alerts connected to BigQuery telemetry</p>
              </div>
            </div>
          )}
        </div>

        {/* Profile Card */}
        {user && (
          <div id="header-user-badge" className="flex items-center gap-3 pl-4 border-l border-slate-200">
            <div className="text-right">
              <p className="text-xs font-semibold text-slate-800 leading-none">{user.fullName.split(' ')[0]}</p>
              <span className="text-[9px] text-slate-400 font-mono tracking-wider">{user.role}</span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 border border-emerald-200 text-emerald-800 flex items-center justify-center font-bold text-sm">
              {user.username.charAt(0).toUpperCase()}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
