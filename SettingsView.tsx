/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Settings, Key, Trash2, Database, ShieldAlert, CheckCircle2, 
  HelpCircle, Server, RefreshCw
} from 'lucide-react';

export default function SettingsView() {
  const [clearing, setClearing] = useState(false);
  const [cleared, setCleared] = useState(false);

  const handleClearCache = async () => {
    setClearing(true);
    try {
      // simulate database reset
      await new Promise(resolve => setTimeout(resolve, 1500));
      setCleared(true);
    } catch (err) {
      console.error(err);
    } finally {
      setClearing(false);
    }
  };

  return (
    <div id="settings-view-container" className="space-y-8 animate-in fade-in duration-300">
      
      {/* Title */}
      <div>
        <h3 className="font-sans font-bold text-2xl text-slate-900 tracking-tight">System Configuration & Variables</h3>
        <p className="text-xs text-slate-500 mt-0.5">Control pipeline settings, environment API keys, and flush local simulation data store caches.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Environment Vars Panel */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-emerald-500" />
            <h4 className="font-sans font-bold text-base text-slate-800">Operational Secrets</h4>
          </div>

          <div className="space-y-4 text-xs">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex justify-between items-center font-mono text-[11px]">
                <span className="text-slate-500">GEMINI_API_KEY</span>
                <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-bold">Auto-Injected</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Managed securely in your secrets dashboard. This key is used on the Express server side for forecasting calculations and context-injected RAG.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex justify-between items-center font-mono text-[11px]">
                <span className="text-slate-500">GOOGLE_APPLICATION_CREDENTIALS</span>
                <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">Optional Dev</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Used to provision actual BigQuery dataset structures and read from GCS. If undefined, SmartMart AI falls back to its robust memory storage simulation.
              </p>
            </div>
          </div>
        </div>

        {/* Database Flush / Actions Panel */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-emerald-500" />
            <h4 className="font-sans font-bold text-base text-slate-800">Telemetry Flush & Recalculate</h4>
          </div>

          <div className="space-y-4 text-xs">
            <p className="text-slate-500 leading-relaxed">
              Flush cached data tables. This deletes local CSV simulations, removes modified SKU quantities, and regenerates 100 random seed records.
            </p>

            <div className="pt-2">
              {cleared ? (
                <div className="flex items-center gap-2 text-emerald-600 font-bold p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Telemetry Flush Completed. Seed product tables restored.</span>
                </div>
              ) : (
                <button
                  id="reset-cache-btn"
                  onClick={handleClearCache}
                  disabled={clearing}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 rounded-xl font-semibold cursor-pointer transition-colors"
                >
                  {clearing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  <span>Wipe and Restore Database Seed</span>
                </button>
              )}
            </div>

            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 leading-relaxed flex gap-3 text-xs">
              <ShieldAlert className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <p>
                Wiping data flushes our RAPIDS simulation arrays. Active forecasting trends will be re-drawn from static seed files.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
