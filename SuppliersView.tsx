/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Users, Star, Calendar, AlertCircle, ShoppingBag, ShieldCheck, 
  TrendingDown, TrendingUp, DollarSign, Award, Truck
} from 'lucide-react';
import { Supplier } from '../types.js';

interface SuppliersViewProps {
  suppliers: Supplier[];
}

export default function SuppliersView({ suppliers }: SuppliersViewProps) {
  return (
    <div id="suppliers-view-container" className="space-y-8 animate-in fade-in duration-300">
      
      {/* Title */}
      <div>
        <h3 className="font-sans font-bold text-2xl text-slate-900 tracking-tight">Supply Chain Partner Matrix</h3>
        <p className="text-xs text-slate-500 mt-0.5">Track fulfillment ratings, delay triggers, and average lead-times of active distribution networks.</p>
      </div>

      {/* Quick Summary Grid */}
      <div id="suppliers-metrics-grid" className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-slate-900 text-emerald-400 rounded-xl">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono block uppercase">Average Network Rating</span>
            <p className="text-lg font-bold text-slate-800">4.4 / 5.0 Stars</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-slate-900 text-emerald-400 rounded-xl">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono block uppercase">Average Transit Lead Time</span>
            <p className="text-lg font-bold text-slate-800">3.4 Days</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-slate-900 text-emerald-400 rounded-xl">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono block uppercase">Active Fulfillment Risk</span>
            <p className="text-lg font-bold text-rose-500">2 Partners Delayed</p>
          </div>
        </div>
      </div>

      {/* Suppliers Cards Grid */}
      <div id="suppliers-list-grid" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {suppliers.map((sup) => (
          <div
            id={`supplier-partner-card-${sup.id}`}
            key={sup.id}
            className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            {/* Header */}
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-sans font-bold text-base text-slate-800">{sup.name}</h4>
                <span className="text-[10px] font-mono bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded mt-1 inline-block">
                  ID: {sup.id}
                </span>
              </div>
              <div className="flex items-center gap-1 bg-amber-50 text-amber-500 font-bold px-2 py-1 rounded text-xs">
                <Star className="w-3.5 h-3.5 fill-amber-500" />
                <span>{sup.rating}</span>
              </div>
            </div>

            {/* Metrics */}
            <div className="my-6 grid grid-cols-3 gap-4 border-y border-slate-100 py-4 text-xs">
              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-mono">Fulfillment Score</span>
                <span className={`font-bold font-mono text-base ${sup.performance >= 90 ? 'text-emerald-500' : (sup.performance >= 80 ? 'text-amber-500' : 'text-rose-500')}`}>
                  {sup.performance}%
                </span>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-mono">Avg Lead Time</span>
                <span className="font-bold text-slate-700 text-base flex items-center justify-center gap-1 font-mono">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {sup.deliveryTimeDays}d
                </span>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-mono">Delayed Orders</span>
                <span className={`font-bold font-mono text-base ${sup.delayedOrders > 6 ? 'text-rose-500' : 'text-slate-700'}`}>
                  {sup.delayedOrders}
                </span>
              </div>
            </div>

            {/* Category / Actions */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-[10px] bg-slate-100 text-slate-600 font-mono px-2 py-1 rounded-full uppercase">
                Category: {sup.category}
              </span>
              <div className="flex items-center gap-1.5">
                {sup.performance >= 90 ? (
                  <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4" />
                    Preferred Partner
                  </span>
                ) : (
                  <span className="text-[10px] text-amber-600 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    Review Advised
                  </span>
                )}
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
