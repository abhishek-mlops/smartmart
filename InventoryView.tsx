/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Package, Plus, Edit3, Trash2, Search, Filter, AlertTriangle, 
  Warehouse, ShieldAlert, CheckCircle2, X, ShoppingBag, HelpCircle
} from 'lucide-react';
import { Product } from '../types.js';

interface InventoryViewProps {
  products: Product[];
  onAddProduct: (prod: Partial<Product>) => Promise<boolean>;
  onUpdateProduct: (id: string, updates: Partial<Product>) => Promise<boolean>;
  onDeleteProduct: (id: string) => Promise<boolean>;
}

export default function InventoryView({ products, onAddProduct, onUpdateProduct, onDeleteProduct }: InventoryViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Slide drawer / Modals states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form states for Add
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Groceries');
  const [newPrice, setNewPrice] = useState('');
  const [newCost, setNewCost] = useState('');
  const [newStock, setNewStock] = useState('');
  const [newMinStock, setNewMinStock] = useState('15');
  const [newWarehouse, setNewWarehouse] = useState('Aisle A-West');
  const [newExpiry, setNewExpiry] = useState('180');

  // Form states for Update Stock
  const [updateStockQty, setUpdateStockQty] = useState('');
  const [updatePrice, setUpdatePrice] = useState('');

  const categories = useMemo(() => {
    const list = new Set(products.map(p => p.category));
    return ['All', ...Array.from(list)];
  }, [products]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchCategory = categoryFilter === 'All' || p.category === categoryFilter;
      return matchSearch && matchStatus && matchCategory;
    });
  }, [products, search, statusFilter, categoryFilter]);

  // Trigger Add Submit
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPrice || !newStock) return alert('Please fill in Name, Price and Stock level.');

    const success = await onAddProduct({
      name: newName,
      category: newCategory,
      price: parseFloat(newPrice),
      cost: parseFloat(newCost || (parseFloat(newPrice) * 0.6).toString()),
      currentStock: parseInt(newStock),
      minStockLevel: parseInt(newMinStock),
      warehouse: newWarehouse,
      expiryDays: parseInt(newExpiry)
    });

    if (success) {
      setIsAddOpen(false);
      // Reset
      setNewName('');
      setNewPrice('');
      setNewCost('');
      setNewStock('');
    }
  };

  // Trigger Update Submit
  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const success = await onUpdateProduct(editingProduct.id, {
      currentStock: parseInt(updateStockQty),
      price: parseFloat(updatePrice)
    });

    if (success) {
      setEditingProduct(null);
    }
  };

  return (
    <div id="inventory-view-container" className="space-y-8 animate-in fade-in duration-300">
      
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-sans font-bold text-2xl text-slate-900 tracking-tight">Active SKU Catalog</h3>
          <p className="text-xs text-slate-500 mt-0.5">Maintain, search, and update physical stock levels in real-time.</p>
        </div>
        <button
          id="add-sku-trigger-btn"
          onClick={() => setIsAddOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-xl text-xs font-bold cursor-pointer shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Provision New SKU</span>
        </button>
      </div>

      {/* Filter and Search Panel */}
      <div id="inventory-filters-panel" className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5 font-bold">Search Catalog</label>
          <div className="relative">
            <input
              type="text"
              placeholder="Search by SKU name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 rounded-xl px-4 py-2.5 pl-10 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/35 transition-all"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          </div>
        </div>

        <div>
          <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5 font-bold">Line Category</label>
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 pl-10 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/35 transition-all appearance-none"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          </div>
        </div>

        <div>
          <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5 font-bold">Stock Status Level</label>
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 pl-10 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/35 transition-all appearance-none"
            >
              <option value="All">All Statuses</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
            <Warehouse className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          </div>
        </div>
      </div>

      {/* Main Stock Table */}
      <div id="sku-list-ledger" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-mono font-bold">
                <th className="py-3 px-3">SKU Code</th>
                <th className="py-3 px-3">Product Name</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3 text-right">Selling Price</th>
                <th className="py-3 px-3 text-right">Supplier Cost</th>
                <th className="py-3 px-3 text-center">Available Stock</th>
                <th className="py-3 px-3 text-center">Min Trigger</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Expiry (Days)</th>
                <th className="py-3 px-3">Warehouse Zone</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredProducts.map((prod) => (
                <tr key={prod.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 px-3 font-mono text-slate-400">{prod.id}</td>
                  <td className="py-3 px-3 font-semibold text-slate-800">{prod.name}</td>
                  <td className="py-3 px-3 text-slate-500">{prod.category}</td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-slate-800">${prod.price.toFixed(2)}</td>
                  <td className="py-3 px-3 text-right font-mono text-slate-400">${prod.cost.toFixed(2)}</td>
                  <td className="py-3 px-3 text-center font-mono font-bold text-slate-800">{prod.currentStock}</td>
                  <td className="py-3 px-3 text-center font-mono text-slate-400">{prod.minStockLevel}</td>
                  <td className="py-3 px-3">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold ${
                      prod.status === 'In Stock' ? 'bg-emerald-50 text-emerald-600' : 
                      (prod.status === 'Low Stock' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600')
                    }`}>
                      {prod.status === 'In Stock' && <CheckCircle2 className="w-3 h-3" />}
                      {prod.status === 'Low Stock' && <AlertTriangle className="w-3 h-3" />}
                      {prod.status === 'Out of Stock' && <ShieldAlert className="w-3 h-3" />}
                      {prod.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono">
                    <span className={prod.expiryDays <= 15 ? 'text-rose-500 font-bold' : 'text-slate-500'}>
                      {prod.expiryDays}d
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-600 font-mono text-[11px]">{prod.warehouse}</td>
                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => {
                          setEditingProduct(prod);
                          setUpdateStockQty(prod.currentStock.toString());
                          setUpdatePrice(prod.price.toString());
                        }}
                        className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-slate-100 rounded cursor-pointer"
                        title="Update Stock"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete SKU ${prod.name}?`)) {
                            onDeleteProduct(prod.id);
                          }
                        }}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-slate-100 rounded cursor-pointer"
                        title="Delete Product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Model: Quick Edit Stock / Price */}
      {editingProduct && (
        <div id="quick-edit-stock-modal" className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-96 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h4 className="font-sans font-bold text-slate-800">Quick Inventory Edit</h4>
              <button onClick={() => setEditingProduct(null)} className="p-1 hover:bg-slate-100 rounded text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500">Updating <strong>{editingProduct.name}</strong> ({editingProduct.id})</p>
            
            <form onSubmit={handleUpdateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1 font-bold">Physical Stock Count</label>
                <input
                  type="number"
                  value={updateStockQty}
                  onChange={(e) => setUpdateStockQty(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1 font-bold">Selling Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={updatePrice}
                  onChange={(e) => setUpdatePrice(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                  required
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="flex-1 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-xl font-bold cursor-pointer"
                >
                  Apply Stock Counts
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sliding Slideover Panel: Add Product SKU */}
      {isAddOpen && (
        <div id="add-product-slideover-overlay" className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs flex justify-end z-50 animate-in fade-in duration-200">
          <div id="add-product-drawer" className="bg-white w-full max-w-md h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 text-slate-800">
                  <ShoppingBag className="w-5 h-5 text-emerald-500" />
                  <h4 className="font-sans font-bold text-base">Provision New Product Line</h4>
                </div>
                <button onClick={() => setIsAddOpen(false)} className="p-1 hover:bg-slate-100 rounded text-slate-400 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form id="add-product-form" onSubmit={handleAddSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1 font-bold">Product / SKU Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Organic Hemp Milk (32oz)"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs focus:bg-white focus:outline-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1 font-bold">Category Line</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs focus:bg-white focus:outline-none"
                    >
                      <option value="Groceries">Groceries</option>
                      <option value="Dairy">Dairy</option>
                      <option value="Beverages">Beverages</option>
                      <option value="Pharmacy">Pharmacy</option>
                      <option value="Personal Care">Personal Care</option>
                      <option value="Bakery">Bakery</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1 font-bold">Warehouse Slot</label>
                    <input
                      type="text"
                      value={newWarehouse}
                      onChange={(e) => setNewWarehouse(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs focus:bg-white focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1 font-bold">Selling Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="9.99"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs focus:bg-white focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1 font-bold">Wholesale Cost ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="5.99"
                      value={newCost}
                      onChange={(e) => setNewCost(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1 font-bold">Starting Stock</label>
                    <input
                      type="number"
                      placeholder="100"
                      value={newStock}
                      onChange={(e) => setNewStock(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs focus:bg-white focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1 font-bold">Safety Trigger Threshold</label>
                    <input
                      type="number"
                      value={newMinStock}
                      onChange={(e) => setNewMinStock(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs focus:bg-white focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1 font-bold">Shelf Expiry (Days)</label>
                    <input
                      type="number"
                      value={newExpiry}
                      onChange={(e) => setNewExpiry(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs focus:bg-white focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="flex-1 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-xl font-bold cursor-pointer shadow-md"
                  >
                    Save SKU to DB
                  </button>
                </div>
              </form>
            </div>

            <div className="pt-6 border-t border-slate-100 text-slate-400 text-[10px] flex gap-2.5 items-start mt-6">
              <HelpCircle className="w-4 h-4 text-slate-300 flex-shrink-0" />
              <p>Adding products triggers Google BigQuery write loops, standardizing inventory tables for downstream RAPIDS calculations.</p>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
