/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import LoginView from './components/LoginView';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import SalesView from './components/SalesView';
import InventoryView from './components/InventoryView';
import ForecastView from './components/ForecastView';
import SuppliersView from './components/SuppliersView';
import AnalyticsView from './components/AnalyticsView';
import AlertsView from './components/AlertsView';
import ReportsView from './components/ReportsView';
import AiAssistantView from './components/AiAssistantView';
import SettingsView from './components/SettingsView';
import { User, Product, Sale, Supplier, Recommendation, Alert, DashboardSummary, CategoryStats, RollingAveragePoint } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // States for fetched data
  const [summary, setSummary] = useState<DashboardSummary>({
    todayRevenue: 5340.50,
    inventoryValue: 0,
    lowStockProducts: 0,
    predictedRevenue: 0,
    productsExpiringSoon: 0,
    stockoutRisk: 0
  });
  const [categoryStats, setCategoryStats] = useState<CategoryStats[]>([]);
  const [rollingAverages, setRollingAverages] = useState<RollingAveragePoint[]>([]);
  const [topSuppliers, setTopSuppliers] = useState<any[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<(Sale & { productName: string; category: string })[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/api/dashboard');
      if (res.ok) {
        const data = await res.json();
        setSummary(data.summary);
        setCategoryStats(data.categoryStats);
        setRollingAverages(data.rollingAverages);
        setTopSuppliers(data.topSuppliers);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard', err);
    }
  };

  const fetchSales = async () => {
    try {
      const res = await fetch('/api/sales');
      if (res.ok) {
        const data = await res.json();
        setSales(data);
      }
    } catch (err) {
      console.error('Failed to fetch sales', err);
    }
  };

  const fetchInventory = async () => {
    try {
      const res = await fetch('/api/inventory');
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error('Failed to fetch inventory', err);
    }
  };

  const fetchRecommendations = async () => {
    try {
      const res = await fetch('/api/recommendations');
      if (res.ok) {
        const data = await res.json();
        setRecommendations(data);
      }
    } catch (err) {
      console.error('Failed to fetch recommendations', err);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await fetch('/api/suppliers');
      if (res.ok) {
        const data = await res.json();
        setSuppliers(data);
      }
    } catch (err) {
      console.error('Failed to fetch suppliers', err);
    }
  };

  const fetchAlerts = async () => {
    try {
      const res = await fetch('/api/alerts');
      if (res.ok) {
        const data = await res.json();
        setAlerts(data);
      }
    } catch (err) {
      console.error('Failed to fetch alerts', err);
    }
  };

  const refreshAllData = async () => {
    setIsRefreshing(true);
    await Promise.all([
      fetchDashboard(),
      fetchSales(),
      fetchInventory(),
      fetchRecommendations(),
      fetchSuppliers(),
      fetchAlerts()
    ]);
    setIsRefreshing(false);
  };

  useEffect(() => {
    if (user) {
      refreshAllData();
    }
  }, [user]);

  const onAddProduct = async (prod: Partial<Product>): Promise<boolean> => {
    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prod)
      });
      if (res.ok) {
        await fetchInventory();
        await fetchDashboard();
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const onUpdateProduct = async (id: string, updates: Partial<Product>): Promise<boolean> => {
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        await fetchInventory();
        await fetchDashboard();
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const onDeleteProduct = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await fetchInventory();
        await fetchDashboard();
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const onUploadCsv = async (filename: string, content: string): Promise<any> => {
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename, content })
    });
    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(errorText || 'Failed to upload CSV');
    }
    const data = await res.json();
    await refreshAllData();
    return data;
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentTab('dashboard');
  };

  const renderActiveView = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <DashboardView 
            summary={summary} 
            categoryStats={categoryStats} 
            rollingAverages={rollingAverages} 
            topSuppliers={topSuppliers} 
            setCurrentTab={setCurrentTab} 
          />
        );
      case 'sales':
        return <SalesView sales={sales} />;
      case 'inventory':
        return (
          <InventoryView 
            products={products} 
            onAddProduct={onAddProduct} 
            onUpdateProduct={onUpdateProduct} 
            onDeleteProduct={onDeleteProduct} 
          />
        );
      case 'forecast':
        return <ForecastView products={products} recommendations={recommendations} />;
      case 'suppliers':
        return <SuppliersView suppliers={suppliers} />;
      case 'analytics':
        return <AnalyticsView categoryStats={categoryStats} />;
      case 'alerts':
        return <AlertsView alerts={alerts} setCurrentTab={setCurrentTab} />;
      case 'reports':
        return <ReportsView onUploadCsv={onUploadCsv} />;
      case 'ai-assistant':
        return <AiAssistantView />;
      case 'settings':
        return <SettingsView />;
      default:
        return (
          <DashboardView 
            summary={summary} 
            categoryStats={categoryStats} 
            rollingAverages={rollingAverages} 
            topSuppliers={topSuppliers} 
            setCurrentTab={setCurrentTab} 
          />
        );
    }
  };

  if (!user) {
    return <LoginView onLogin={(usr) => setUser(usr)} />;
  }

  return (
    <div id="application-layout-root" className="min-h-screen bg-slate-50 text-slate-800 flex">
      {/* Sidebar Navigation */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        user={user} 
        onLogout={handleLogout} 
      />

      {/* Main Panel */}
      <div id="main-panel" className="flex-1 pl-64 pt-16 min-h-screen flex flex-col">
        {/* Header Bar */}
        <Header 
          user={user} 
          alerts={alerts} 
          onRefresh={refreshAllData} 
          isRefreshing={isRefreshing} 
        />

        {/* Content View Container */}
        <main id="main-content-area" className="flex-1 p-8 max-w-7xl w-full mx-auto overflow-y-auto">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
}
