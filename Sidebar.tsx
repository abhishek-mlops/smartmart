/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Package, 
  Compass, 
  Users, 
  BarChart3, 
  BellRing, 
  FileSpreadsheet, 
  Bot, 
  Settings, 
  LogOut,
  ShoppingBag
} from 'lucide-react';
import { User } from '../types.js';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  user: User | null;
  onLogout: () => void;
}

export default function Sidebar({ currentTab, setCurrentTab, user, onLogout }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'sales', name: 'Sales', icon: TrendingUp },
    { id: 'inventory', name: 'Inventory', icon: Package },
    { id: 'forecast', name: 'Forecast', icon: Compass },
    { id: 'suppliers', name: 'Suppliers', icon: Users },
    { id: 'analytics', name: 'Analytics', icon: BarChart3 },
    { id: 'alerts', name: 'Alerts', icon: BellRing },
    { id: 'reports', name: 'Reports', icon: FileSpreadsheet },
    { id: 'ai-assistant', name: 'AI Assistant', icon: Bot },
  ];

  return (
    <aside id="sidebar-container" className="w-64 bg-slate-900 text-slate-100 flex flex-col h-screen fixed top-0 left-0 border-r border-slate-800 z-10">
      {/* Brand Header */}
      <div id="sidebar-brand" className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div id="brand-logo" className="bg-emerald-500 text-slate-950 p-2 rounded-xl flex items-center justify-center">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <div>
          <h1 id="brand-title" className="font-sans font-bold tracking-tight text-lg text-white">SmartMart AI</h1>
          <p id="brand-tagline" className="text-[10px] text-emerald-400 font-mono tracking-wider">GPU INVENTORY INTEL</p>
        </div>
      </div>

      {/* Nav Menu */}
      <nav id="sidebar-nav" className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <p className="text-[10px] uppercase font-mono tracking-widest text-slate-500 px-3 mb-2">Operations</p>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              id={`sidebar-nav-${item.id}`}
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                isActive 
                  ? 'bg-emerald-500 text-slate-950 font-semibold shadow-lg shadow-emerald-500/10' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.name}</span>
              {item.id === 'alerts' && (
                <span className="ml-auto bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  6
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 border-t border-slate-800 my-4"></div>
        <p className="text-[10px] uppercase font-mono tracking-widest text-slate-500 px-3 mb-2">Management</p>
        <button
          id="sidebar-nav-settings"
          onClick={() => setCurrentTab('settings')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
            currentTab === 'settings' 
              ? 'bg-emerald-500 text-slate-950 font-semibold' 
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Settings className="w-5 h-5 flex-shrink-0" />
          <span>Settings</span>
        </button>
      </nav>

      {/* User Footer profile */}
      {user && (
        <div id="sidebar-user" className="p-4 border-t border-slate-800 bg-slate-950 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-emerald-400">
              {user.fullName.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{user.fullName}</p>
              <span className="inline-block text-[10px] bg-slate-800 text-emerald-400 font-mono px-1.5 py-0.5 rounded mt-0.5 uppercase tracking-wide">
                {user.role}
              </span>
            </div>
          </div>
          <button
            id="sidebar-logout"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-slate-900 border border-slate-800 hover:bg-rose-950/20 hover:border-rose-900/30 text-rose-400 rounded-xl text-xs font-medium cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Account</span>
          </button>
        </div>
      )}
    </aside>
  );
}
