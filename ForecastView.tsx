/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  Compass, ShieldCheck, ShoppingCart, HelpCircle, AlertTriangle, 
  Sparkles, Calendar, CalendarCheck2, ArrowRightLeft, Info
} from 'lucide-react';
import { Product, Recommendation } from '../types.js';

interface ForecastViewProps {
  products: Product[];
  recommendations: Recommendation[];
}

export default function ForecastView({ products, recommendations }: ForecastViewProps) {
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [forecastReport, setForecastReport] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load forecast for selected product
  useEffect(() => {
    if (!selectedProductId) return;

    const fetchForecast = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/forecast?productId=${selectedProductId}`);
        const data = await res.json();
        setForecastReport(data);
      } catch (err) {
        console.error('Failed to fetch forecast report.', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchForecast();
  }, [selectedProductId]);

  return (
    <div id="forecast-view-container" className="space-y-8 animate-in fade-in duration-300">
      
      {/* Title Header */}
      <div>
        <h3 className="font-sans font-bold text-2xl text-slate-900 tracking-tight">Predictive Sales Forecaster</h3>
        <p className="text-xs text-slate-500 mt-0.5">Machine learning forecasts factoring in holidays, weekly seasonality, and weather markers.</p>
      </div>

      {/* Select SKU dropdown and stats summary card */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Selection Box */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div>
            <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5 font-bold">Select SKU for AI Forecast</label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/35 transition-all"
            >
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
              ))}
            </select>
          </div>

          {forecastReport && (
            <div className="space-y-3 pt-2 border-t border-slate-100 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Stock on Shelf:</span>
                <span className="font-mono font-bold text-slate-800">{forecastReport.currentStock} units</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Historical Avg Sales:</span>
                <span className="font-mono font-bold text-slate-800">{forecastReport.avgPastDailySales} / day</span>
              </div>
              <div className="flex justify-between items-center font-bold text-emerald-600">
                <span className="text-slate-500">Confidence Score:</span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" />
                  {forecastReport.confidenceScore}%
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Forecast Quick KPIs Cards (Next 7, 30, expected revenue) */}
        {forecastReport && (
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <Calendar className="w-5 h-5 text-emerald-500 mb-2" />
              <span className="text-[10px] text-slate-400 font-mono block uppercase">Next 7 Days Demand</span>
              <p className="text-xl font-bold text-slate-800 mt-1">{forecastReport.predictedDemand7Days} units</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Average: {Math.round(forecastReport.predictedDemand7Days / 7)} per day</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <CalendarCheck2 className="w-5 h-5 text-emerald-500 mb-2" />
              <span className="text-[10px] text-slate-400 font-mono block uppercase">Next 30 Days Demand</span>
              <p className="text-xl font-bold text-slate-800 mt-1">{forecastReport.predictedDemand30Days} units</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Average: {Math.round(forecastReport.predictedDemand30Days / 30)} per day</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <ShoppingCart className="w-5 h-5 text-emerald-500 mb-2" />
              <span className="text-[10px] text-slate-400 font-mono block uppercase">Recommended Order</span>
              <p className="text-xl font-bold text-slate-800 mt-1">
                {forecastReport.recommendedReorderQty > 0 ? `${forecastReport.recommendedReorderQty} units` : '0 units'}
              </p>
              <p className={`text-[10px] font-semibold mt-0.5 ${forecastReport.recommendedReorderQty > 0 ? 'text-amber-600' : 'text-emerald-500'}`}>
                {forecastReport.recommendedReorderQty > 0 ? 'Reorder threshold breached' : 'Sufficient shelf levels'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Forecast Line Chart */}
      {forecastReport && (
        <div id="forecast-chart-card" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="font-sans font-bold text-base text-slate-800">30-Day Predictive Demand Curve</h4>
              <p className="text-[10px] text-slate-400 font-mono">Factorings: Day of week seasonality & simulated local weather</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-blue-500">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                Forecast Demand
              </span>
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecastReport.dailyPoints}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }}
                  labelStyle={{ color: '#fff', fontSize: '11px', fontFamily: 'monospace' }}
                  itemStyle={{ color: '#60a5fa', fontSize: '12px' }}
                  formatter={(value, name, props) => {
                    const point = props.payload;
                    return [
                      <div>
                        <p>{value} units</p>
                        <p className="text-[9px] text-slate-400 mt-0.5">Weather: {point.weatherEffect}</p>
                        {point.holidayActive && <p className="text-[9px] text-amber-400 mt-0.5">⚡ Promo Event Active</p>}
                      </div>,
                      'Predicted Demand'
                    ];
                  }}
                />
                <Line type="monotone" dataKey="predictedDemand" name="Predicted Demand" stroke="#3b82f6" strokeWidth={3} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recommendation Engine Grid cards */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-500" />
          <h4 className="font-sans font-bold text-base text-slate-800">Purchase Order Recommendation Engine</h4>
        </div>

        <div id="recommendations-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendations.slice(0, 9).map((rec) => (
            <div
              id={`recommendation-card-${rec.productId}`}
              key={rec.productId}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-all border-l-4 border-l-amber-500"
              style={{ borderLeftColor: rec.riskScore === 'High' ? '#ef4444' : '#f59e0b' }}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h5 className="font-semibold text-slate-800">{rec.productName}</h5>
                  <span className="text-[9px] font-mono bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded mt-1 inline-block">
                    {rec.productId}
                  </span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                  rec.riskScore === 'High' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  {rec.riskScore} RISK
                </span>
              </div>

              <div className="my-5 grid grid-cols-3 gap-3 text-center border-y border-slate-100 py-3 text-xs font-sans">
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-mono">Current Stock</span>
                  <span className="font-bold font-mono text-slate-700">{rec.currentStock}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-mono">Projected Demand</span>
                  <span className="font-bold font-mono text-slate-700">{rec.predictedDemand}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-mono text-emerald-600 font-bold">Suggested Reorder</span>
                  <span className="font-bold font-mono text-emerald-600">{rec.recommendedQty}</span>
                </div>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed mb-4">{rec.reason}</p>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                <div className="flex items-center gap-1.5">
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>Lead Time: {rec.leadTimeDays} days</span>
                </div>
                <div className="flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-slate-300" />
                  <span>Forecast Ingested</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
