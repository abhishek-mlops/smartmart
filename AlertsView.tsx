/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Bell, AlertTriangle, ShieldCheck, Hourglass, Truck, 
  HelpCircle, ArrowUpRight, TrendingDown
} from 'lucide-react';
import { Alert } from '../types.js';

interface AlertsViewProps {
  alerts: Alert[];
  setCurrentTab: (tab: string) => void;
}

export default function AlertsView({ alerts, setCurrentTab }: AlertsViewProps) {
  return (
    <div id="alerts-view-container" className="space-y-8 animate-in fade-in duration-300">
      
      {/* Title */}
      <div>
        <h3 className="font-sans font-bold text-2xl text-slate-900 tracking-tight">Active Telemetry Alerts</h3>
        <p className="text-xs text-slate-500 mt-0.5">Real-time inventory and supply-chain warnings streamed from BigQuery triggers.</p>
      </div>

      {/* Grid of Alert cards */}
      <div id="alerts-matrix-list" className="space-y-4">
        {alerts.map((alert) => {
          const isError = alert.severity === 'error';
          const isWarning = alert.severity === 'warning';

          return (
            <div
              id={`telemetry-alert-card-${alert.id}`}
              key={alert.id}
              className={`bg-white border rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:shadow-md border-l-4 ${
                isError ? 'border-l-rose-500' : (isWarning ? 'border-l-amber-500' : 'border-l-emerald-500')
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-xl flex-shrink-0 ${
                  isError ? 'bg-rose-50 text-rose-500' : (isWarning ? 'bg-amber-50 text-amber-500' : 'bg-emerald-50 text-emerald-500')
                }`}>
                  {alert.type === 'Low Stock' && <AlertTriangle className="w-6 h-6" />}
                  {alert.type === 'Expiring Products' && <Hourglass className="w-6 h-6" />}
                  {alert.type === 'Late Supplier' && <Truck className="w-6 h-6" />}
                  {alert.type === 'High Demand' && <Bell className="w-6 h-6" />}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-sans font-bold text-slate-800 text-sm">{alert.title}</h4>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono uppercase ${
                      isError ? 'bg-rose-100 text-rose-700' : (isWarning ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700')
                    }`}>
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">{alert.message}</p>
                  <p className="text-[10px] text-slate-400 font-mono">Telemetry Stamp: {alert.date}</p>
                </div>
              </div>

              {/* Action buttons on Alerts */}
              <div className="flex items-center gap-3">
                {alert.type === 'Low Stock' && (
                  <button
                    onClick={() => setCurrentTab('forecast')}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    <span>Reorder Shelf</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
                {alert.type === 'Expiring Products' && (
                  <button
                    onClick={() => setCurrentTab('inventory')}
                    className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    <span>Check Batch</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
                {alert.type === 'Late Supplier' && (
                  <button
                    onClick={() => setCurrentTab('suppliers')}
                    className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    <span>Contact Supplier</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
