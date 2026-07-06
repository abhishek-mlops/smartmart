/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, Filter, ArrowDownToLine, Calendar, DollarSign, BarChart2,
  Tag, Info, TrendingUp, AlertCircle
} from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Sale } from '../types.js';

interface SalesViewProps {
  sales: (Sale & { productName: string; category: string })[];
}

export default function SalesView({ sales }: SalesViewProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [dateRange, setDateRange] = useState('All');

  // Categories list for filtering
  const categoriesList = useMemo(() => {
    const list = new Set(sales.map(s => s.category));
    return ['All', ...Array.from(list)];
  }, [sales]);

  // Filter logic
  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      const matchSearch = 
        sale.productName.toLowerCase().includes(search.toLowerCase()) || 
        sale.productId.toLowerCase().includes(search.toLowerCase()) || 
        sale.id.toLowerCase().includes(search.toLowerCase());

      const matchCategory = selectedCategory === 'All' || sale.category === selectedCategory;

      let matchDate = true;
      if (dateRange !== 'All') {
        const saleDateObj = new Date(sale.date);
        const cutoffDate = new Date();
        if (dateRange === '7') cutoffDate.setDate(cutoffDate.getDate() - 7);
        else if (dateRange === '30') cutoffDate.setDate(cutoffDate.getDate() - 30);
        else if (dateRange === '90') cutoffDate.setDate(cutoffDate.getDate() - 90);
        matchDate = saleDateObj >= cutoffDate;
      }

      return matchSearch && matchCategory && matchDate;
    });
  }, [sales, search, selectedCategory, dateRange]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;
  const totalPages = Math.ceil(filteredSales.length / itemsPerPage);
  const paginatedSales = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredSales.slice(start, start + itemsPerPage);
  }, [filteredSales, currentPage]);

  // Financial statistics of filtered dataset
  const stats = useMemo(() => {
    const revenue = filteredSales.reduce((acc, curr) => acc + curr.revenue, 0);
    const profit = filteredSales.reduce((acc, curr) => acc + curr.profit, 0);
    const units = filteredSales.reduce((acc, curr) => acc + curr.quantity, 0);
    const avgMargin = revenue > 0 ? (profit / revenue) * 100 : 0;
    return { revenue, profit, units, avgMargin };
  }, [filteredSales]);

  // Category chart breakdown of filtered sales
  const categoryBreakdownChartData = useMemo(() => {
    const catMap = new Map<string, number>();
    filteredSales.forEach(s => {
      catMap.set(s.category, (catMap.get(s.category) || 0) + s.revenue);
    });
    return Array.from(catMap.entries()).map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2))
    })).sort((a, b) => b.value - a.value);
  }, [filteredSales]);

  // CSV Exporter
  const exportToCsv = () => {
    const headers = ['Transaction ID', 'Product ID', 'Product Name', 'Category', 'Date', 'Quantity', 'Price ($)', 'Revenue ($)', 'Cost ($)', 'Profit ($)'];
    const rows = filteredSales.map(s => [
      s.id,
      s.productId,
      `"${s.productName.replace(/"/g, '""')}"`,
      s.category,
      s.date,
      s.quantity,
      s.price,
      s.revenue,
      s.cost,
      s.profit
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `smartmart_sales_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="sales-view-container" className="space-y-8 animate-in fade-in duration-300">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-sans font-bold text-2xl text-slate-900 tracking-tight">Sales Analytics & Ledger</h3>
          <p className="text-xs text-slate-500 mt-0.5">Explore granular historical transaction logs synced directly from BigQuery storage.</p>
        </div>
        <button
          id="export-sales-csv-btn"
          onClick={exportToCsv}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-xl text-xs font-bold cursor-pointer transition-all shadow-md"
        >
          <ArrowDownToLine className="w-4 h-4" />
          <span>Export Filtered Ledger (CSV)</span>
        </button>
      </div>

      {/* Stats Summary Panel */}
      <div id="sales-kpi-sub-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3 rounded-xl bg-slate-900 text-emerald-400">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono block uppercase">Cumulative Sales Revenue</span>
            <p className="text-lg font-bold text-slate-800">${stats.revenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3 rounded-xl bg-slate-900 text-emerald-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono block uppercase">Net Profit Margin</span>
            <p className="text-lg font-bold text-slate-800">${stats.profit.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3 rounded-xl bg-slate-900 text-emerald-400">
            <Tag className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono block uppercase">Units Aggregated</span>
            <p className="text-lg font-bold text-slate-800">{stats.units.toLocaleString()} items</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3 rounded-xl bg-slate-900 text-emerald-400">
            <BarChart2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono block uppercase">Average Profit Margin</span>
            <p className="text-lg font-bold text-slate-800">{stats.avgMargin.toFixed(1)}%</p>
          </div>
        </div>
      </div>

      {/* Filters Card */}
      <div id="sales-filters-panel" className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        {/* Search Input */}
        <div>
          <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5 font-bold">Search Transaction / SKU</label>
          <div className="relative">
            <input
              type="text"
              placeholder="Search by name, ID or transaction..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 rounded-xl px-4 py-2.5 pl-10 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/35 transition-all"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          </div>
        </div>

        {/* Category Filter */}
        <div>
          <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5 font-bold">Category Line Filter</label>
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 pl-10 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/35 transition-all appearance-none"
            >
              {categoriesList.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          </div>
        </div>

        {/* Date Filter */}
        <div>
          <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5 font-bold">Historical Duration Cutoff</label>
          <div className="relative">
            <select
              value={dateRange}
              onChange={(e) => { setDateRange(e.target.value); setCurrentPage(1); }}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 pl-10 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/35 transition-all appearance-none"
            >
              <option value="All">Full History (365 Days)</option>
              <option value="7">Past 7 Days</option>
              <option value="30">Past 30 Days</option>
              <option value="90">Past 90 Days</option>
            </select>
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          </div>
        </div>
      </div>

      {/* Main Ledger Table & Mini Category Chart Split */}
      <div id="sales-content-split" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Ledger Table */}
        <div id="sales-ledger-card" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <h4 className="font-sans font-bold text-base text-slate-800">Transaction Ledger</h4>
            <span className="text-[10px] font-mono text-slate-400">{filteredSales.length} records matching</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-mono font-bold">
                  <th className="py-3 px-3">TX Hash</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Product SKU</th>
                  <th className="py-3 px-3 text-center">Qty</th>
                  <th className="py-3 px-3 text-right">Price</th>
                  <th className="py-3 px-3 text-right">Revenue</th>
                  <th className="py-3 px-3 text-right">Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {paginatedSales.length > 0 ? (
                  paginatedSales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-3 font-mono text-slate-400">{sale.id}</td>
                      <td className="py-3 px-3 text-slate-600 font-mono whitespace-nowrap">{sale.date}</td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-slate-700 max-w-[160px] truncate" title={sale.productName}>
                          {sale.productName}
                        </p>
                        <span className="text-[9px] font-mono bg-slate-100 text-slate-500 px-1 py-0.5 rounded">
                          {sale.productId}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-semibold text-slate-800">{sale.quantity}</td>
                      <td className="py-3 px-3 text-right font-mono">${sale.price.toFixed(2)}</td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-800">${sale.revenue.toFixed(2)}</td>
                      <td className={`py-3 px-3 text-right font-mono font-semibold ${sale.profit > 0 ? 'text-emerald-600' : 'text-slate-700'}`}>
                        ${sale.profit.toFixed(2)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      <div className="flex flex-col items-center gap-2">
                        <AlertCircle className="w-8 h-8 text-slate-300" />
                        <p className="text-xs">No transactions match your search filter criteria.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div id="sales-pagination" className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
                className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-600 disabled:opacity-50 cursor-pointer"
              >
                Previous
              </button>
              <span className="text-slate-500">
                Page <strong className="text-slate-800">{currentPage}</strong> of <strong className="text-slate-800">{totalPages}</strong>
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
                className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-600 disabled:opacity-50 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </div>

        {/* Small Revenue Breakdown Sidebar Chart */}
        <div id="sales-categories-breakdown-card" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="font-sans font-bold text-base text-slate-800">Filtered Category Share</h4>
            <p className="text-[10px] text-slate-400 font-mono mb-4">Real-time aggregate total sales revenue ($)</p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {categoryBreakdownChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryBreakdownChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" stroke="#94a3b8" fontSize={9} />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={9} width={80} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }}
                    labelStyle={{ color: '#fff', fontSize: '10px' }}
                  />
                  <Bar dataKey="value" name="Revenue ($)" fill="#10b981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-slate-400">No data available for plotting.</p>
            )}
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex gap-3 text-xs leading-relaxed text-slate-500 mt-4">
            <Info className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
            <p>
              Applying cutoffs recalculates revenue proportions on GPU cores instantly, optimizing warehouse restocking routes.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
