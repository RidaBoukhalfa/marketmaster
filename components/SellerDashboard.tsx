
import React, { useState } from 'react';
import { AppState, Item, Sale } from '../types';

interface SellerDashboardProps {
  state: AppState;
  updateState: (updates: Partial<AppState>) => void;
}

const SellerDashboard: React.FC<SellerDashboardProps> = ({ state, updateState }) => {
  const sellerId = state.currentUser?.id;
  const myItems = state.items.filter(i => i.sellerId === sellerId);
  const mySales = state.sales.filter(s => s.sellerId === sellerId);
  const myEarnings = mySales.reduce((sum, s) => sum + s.amount, 0);

  const [newItem, setNewItem] = useState({ name: '', price: '', quantity: '', description: '' });
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.currentUser) return;

    const item: Item = {
      id: Math.random().toString(36).substr(2, 9),
      sellerId: state.currentUser.id,
      sellerName: state.currentUser.name,
      name: newItem.name,
      description: newItem.description,
      price: parseFloat(newItem.price),
      quantity: parseInt(newItem.quantity),
      imageUrl: `https://picsum.photos/seed/${Math.random()}/300/200`,
      createdAt: Date.now()
    };

    updateState({ items: [...state.items, item] });
    setNewItem({ name: '', price: '', quantity: '', description: '' });
    setShowAddForm(false);
  };

  const handleSellItem = (itemId: string) => {
    const item = state.items.find(i => i.id === itemId);
    if (!item || item.quantity <= 0) return;

    // Create Sale record
    const sale: Sale = {
      id: Math.random().toString(36).substr(2, 9),
      itemId: item.id,
      sellerId: item.sellerId,
      sellerName: item.sellerName,
      itemName: item.name,
      amount: item.price,
      quantity: 1,
      timestamp: Date.now()
    };

    // Update item quantity
    const updatedItems = state.items.map(i => 
      i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i
    );

    updateState({ 
      items: updatedItems,
      sales: [...state.sales, sale]
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-emerald-600 p-6 rounded-2xl shadow-lg text-white">
          <p className="opacity-80 text-sm font-medium uppercase tracking-wider">Total Earnings</p>
          <p className="text-3xl font-bold mt-1">${myEarnings.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Active Listings</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{myItems.length}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Items Sold</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{mySales.length}</p>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900">Your Inventory</h2>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2 rounded-lg transition-colors flex items-center space-x-2"
        >
          <span>{showAddForm ? 'Cancel' : 'Add New Item'}</span>
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white p-6 rounded-2xl shadow-md border border-indigo-100 animate-in fade-in slide-in-from-top-4 duration-300">
          <h3 className="text-lg font-bold text-slate-900 mb-4">List a New Item</h3>
          <form onSubmit={handleAddItem} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Item Name</label>
              <input 
                type="text" required
                className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"
                value={newItem.name}
                onChange={e => setNewItem({...newItem, name: e.target.value})}
                placeholder="Vintage Watch"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Price ($)</label>
              <input 
                type="number" step="0.01" required
                className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"
                value={newItem.price}
                onChange={e => setNewItem({...newItem, price: e.target.value})}
                placeholder="49.99"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Initial Stock</label>
              <input 
                type="number" required
                className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"
                value={newItem.quantity}
                onChange={e => setNewItem({...newItem, quantity: e.target.value})}
                placeholder="10"
              />
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full bg-slate-900 text-white font-semibold py-2 rounded-lg hover:bg-slate-800 transition-colors">
                Save Listing
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Item Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {myItems.map(item => (
          <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden group hover:shadow-md transition-shadow">
            <img src={item.imageUrl} alt={item.name} className="w-full h-48 object-cover" />
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-slate-900 truncate pr-2">{item.name}</h4>
                <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2 py-1 rounded-full border border-emerald-100">
                  ${item.price.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center mt-4">
                <span className={`text-sm ${item.quantity > 0 ? 'text-slate-500' : 'text-red-500 font-semibold'}`}>
                  {item.quantity > 0 ? `${item.quantity} in stock` : 'Out of stock'}
                </span>
                <button
                  onClick={() => handleSellItem(item.id)}
                  disabled={item.quantity <= 0}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-1.5 rounded-lg disabled:opacity-30 transition-colors"
                >
                  Record Sale
                </button>
              </div>
            </div>
          </div>
        ))}
        {myItems.length === 0 && !showAddForm && (
          <div className="col-span-full py-20 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl text-center">
            <p className="text-slate-400">You haven't added any items yet.</p>
            <button onClick={() => setShowAddForm(true)} className="mt-2 text-indigo-600 font-semibold hover:underline">Create your first listing</button>
          </div>
        )}
      </div>

      {/* Personal Sales History */}
      <div className="mt-12 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-900">Your Recent Sales</h3>
        </div>
        <div className="p-6 overflow-x-auto">
           <table className="w-full text-left">
            <thead>
              <tr className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="pb-3 pr-4">Item</th>
                <th className="pb-3 pr-4">Amount</th>
                <th className="pb-3 pr-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mySales.slice().reverse().map(sale => (
                <tr key={sale.id}>
                  <td className="py-3 font-medium text-slate-900">{sale.itemName}</td>
                  <td className="py-3 text-emerald-600 font-semibold">+${sale.amount.toFixed(2)}</td>
                  <td className="py-3 text-slate-500 text-sm">{new Date(sale.timestamp).toLocaleString()}</td>
                </tr>
              ))}
              {mySales.length === 0 && (
                <tr><td colSpan={3} className="py-8 text-center text-slate-400 italic">No sales recorded yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
