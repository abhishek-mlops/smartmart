/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  DollarSign, Package, AlertTriangle, Sparkles, Hourglass, ShieldAlert,
  ArrowRight, ShieldCheck, Zap, TrendingUp
} from 'lucide-react';
import { DashboardSummary, CategoryStats, RollingAveragePoint } from '../types.js';

interface DashboardViewProps {
  summary: DashboardSummary;
  categoryStats: CategoryStats[];
  rollingAverages: RollingAveragePoint[];
  topSuppliers: any[];
  setCurrentTab: (tab: string) => void;
}

export default function DashboardView({ summary, categoryStats, rollingAverages, topSuppliers, setCurrentTab }: DashboardViewProps) {
  // Theme colors for Category Pie
  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#ef4444'];

  const kpis = [
    { 
      id: 'kpi-revenue', 
      title: "Today's Revenue", 
      value: `$${summary.todayRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`, 
      desc: "Gross sales past 24 hours", 
      icon: DollarSign, 
      color: "bg-emerald-50 border-emerald-200 text-emerald-600Icon",
      iconCol: "text-emerald-500",
      trend: "+12.4% vs last week"
    },
    { 
      id: 'kpi-inv-value', 
      title: "Inventory Value", 
      value: `$${summary.inventoryValue.toLocaleString(undefined, {maximumFractionDigits: 0})}`, 
      desc: "Capital locked in warehouse", 
      icon: Package, 
      color: "bg-blue-50 border-blue-200 text-blue-600Icon",
      iconCol: "text-blue-500",
      trend: "100 active SKU lines"
    },
    { 
      id: 'kpi-low-stock', 
      title: "Low Stock Products", 
      value: summary.lowStockProducts, 
      desc: "SKUs below safety threshold", 
      icon: AlertTriangle, 
      color: "bg-amber-50 border-amber-200 text-amber-600Icon",
      iconCol: "text-amber-500",
      trend: "Immediate reorder advised"
    },
    { 
      id: 'kpi-pred-rev', 
      title: "7-Day Predicted Revenue", 
      value: `$${summary.predictedRevenue.toLocaleString(undefined, {maximumFractionDigits: 0})}`, 
      desc: "Seasonality/Holiday projection", 
      icon: Sparkles, 
      color: "bg-purple-50 border-purple-200 text-purple-600Icon",
      iconCol: "text-purple-500",
      trend: "92% forecasting confidence"
    },
    { 
      id: 'kpi-expiry', 
      title: "Products Expiring Soon", 
      value: summary.productsExpiringSoon, 
      desc: "Perishables within 7-day shelf life", 
      icon: Hourglass, 
      color: "bg-rose-50 border-rose-200 text-rose-600Icon",
      iconCol: "text-rose-500",
      trend: "Action: Markdown discounts"
    },
    { 
      id: 'kpi-stockout', 
      title: "High Stock-out Risk", 
      value: summary.stockoutRisk, 
      desc: "SKUs running out within lead time", 
      icon: ShieldAlert, 
      color: "bg-orange-50 border-orange-200 text-orange-600Icon",
      iconCol: "text-orange-500",
      trend: "Supplier delivery bottleneck"
    },
  ];

  return (
    <div id="dashboard-view" className="space-y-8 animate-in fade-in duration-300">
      
      {/* Title Header with interactive actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-sans font-bold text-2xl text-slate-900 tracking-tight">Executive Control Panel</h3>
          <p className="text-xs text-slate-500 mt-1">NVIDIA GPU-accelerated logistics, sales forecasting, and predictive supply chain modeling.</p>
        </div>
        <div className="flex gap-2.5">
          <button 
            id="ask-ai-quick-btn"
            onClick={() => setCurrentTab('ai-assistant')}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-md transition-all"
          >
            <Zap className="w-4 h-4 text-emerald-400" />
            <span>Consult SmartMart AI</span>
          </button>
          <button 
            id="trigger-order-btn"
            onClick={() => setCurrentTab('forecast')}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-xl text-xs font-bold cursor-pointer shadow-md transition-all"
          >
            <span>View Reorder Orders</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div id="kpi-cards-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              id={kpi.id}
              key={kpi.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <span className="text-[10px] uppercase tracking-wider font-mono font-bold text-slate-400 leading-none">
                  {kpi.title}
                </span>
                <div className={`p-1.5 rounded-lg ${kpi.color.split(' ')[0]}`}>
                  <Icon className={`w-4 h-4 ${kpi.iconCol}`} />
                </div>
              </div>

              <div className="my-4">
                <p className="text-2xl font-bold tracking-tight text-slate-900 font-sans">
                  {kpi.value}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{kpi.desc}</p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                <span className="text-slate-500 truncate">{kpi.trend}</span>
                <span className="text-emerald-500 font-semibold flex items-center gap-0.5 font-sans leading-none">
                  <TrendingUp className="w-3 h-3" />
                  Live
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Primary Analytics Charts Grid */}
      <div id="charts-main-grid" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Chart 1: Rolling Daily Sales Trend */}
        <div id="sales-trend-chart-card" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="font-sans font-bold text-base text-slate-800 tracking-tight">Daily Sales Trends & Rolling Averages</h4>
              <p className="text-[10px] text-slate-400 font-mono">cuDF GPU Series.rolling(7/30).mean() aggregates</p>
            </div>
            <span className="text-xs bg-slate-100 border border-slate-200 text-slate-600 font-mono px-2 py-1 rounded-full">Last 90 Days</span>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rollingAverages}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }} 
                  labelStyle={{ color: '#fff', fontSize: '11px', fontFamily: 'monospace' }}
                  itemStyle={{ color: '#10b981', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="revenue" name="Daily Revenue" stroke="#10b981" fillOpacity={1} fill="url(#colorRev)" strokeWidth={1.5} />
                <Line type="monotone" dataKey="rollingAvg7" name="7-Day Avg" stroke="#3b82f6" dot={false} strokeWidth={2} />
                <Line type="monotone" dataKey="rollingAvg30" name="30-Day Avg" stroke="#8b5cf6" dot={false} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Category Volume & Margins */}
        <div id="category-volume-chart-card" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="font-sans font-bold text-base text-slate-800 tracking-tight">Category Volume & Profitability Margins</h4>
              <p className="text-[10px] text-slate-400 font-mono">ABC Inventory classification distribution</p>
            </div>
            <span className="text-xs bg-emerald-50 text-emerald-600 border border-emerald-100 font-mono px-2.5 py-1 rounded-full font-bold">ABC Sorted</span>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis yAxisId="left" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" fontSize={10} tickLine={false} unit="%" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }}
                  labelStyle={{ color: '#fff', fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar yAxisId="left" dataKey="totalRevenue" name="Revenue ($)" fill="#10b981" radius={[8, 8, 0, 0]} barSize={25} />
                <Line yAxisId="right" type="monotone" dataKey="avgMargin" name="Avg Profit Margin" stroke="#ef4444" strokeWidth={2.5} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Secondary Dashboard Row: Suppliers & ABC Category Pie */}
      <div id="secondary-dashboard-row" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Logistics / Supplier performance widget */}
        <div id="supplier-perf-dashboard-card" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="font-sans font-bold text-base text-slate-800 tracking-tight">Logistics: Supplier Performance Ratings</h4>
              <p className="text-[10px] text-slate-400 font-mono">Average delivery lead-times vs delay occurrences</p>
            </div>
            <button 
              onClick={() => setCurrentTab('suppliers')}
              className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold cursor-pointer flex items-center gap-1"
            >
              <span>Manage Suppliers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-mono font-bold">
                  <th className="py-3 px-4">Supplier Partner</th>
                  <th className="py-3 px-4 text-center">Logistics Rating</th>
                  <th className="py-3 px-4 text-center">Delayed orders</th>
                  <th className="py-3 px-4 text-right">Fulfillment Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {topSuppliers.map((sup, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-700">{sup.name}</td>
                    <td className="py-3 px-4 text-center text-amber-500 font-bold">★ {sup.rating}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded font-mono font-semibold ${sup.delayedOrders > 5 ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-600'}`}>
                        {sup.delayedOrders}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-24 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-1.5 rounded-full ${sup.performance >= 90 ? 'bg-emerald-500' : (sup.performance >= 80 ? 'bg-amber-500' : 'bg-rose-500')}`}
                            style={{ width: `${sup.performance}%` }}
                          ></div>
                        </div>
                        <span className="font-mono font-bold text-slate-800">{sup.performance}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Categories Distribution Pie */}
        <div id="category-distribution-pie" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="mb-4">
            <h4 className="font-sans font-bold text-base text-slate-800 tracking-tight">Category Breakdown</h4>
            <p className="text-[10px] text-slate-400 font-mono">Revenue share across categories</p>
          </div>

          <div className="h-56 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff', fontSize: '11px' }}
                />
                <Pie
                  data={categoryStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="totalRevenue"
                  nameKey="category"
                >
                  {categoryStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] font-mono uppercase text-slate-400">Total Revenue</span>
              <span className="text-lg font-extrabold text-slate-800">
                ${categoryStats.reduce((acc, curr) => acc + curr.totalRevenue, 0).toLocaleString(undefined, {maximumFractionDigits: 0})}
              </span>
            </div>
          </div>

          {/* Custom Labels List */}
          <div className="grid grid-cols-2 gap-2 text-[10px] pt-4 border-t border-slate-100">
            {categoryStats.slice(0, 6).map((item, index) => (
              <div key={item.category} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                <span className="text-slate-600 truncate">{item.category}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
