
import React, { useState } from 'react';
import { AppState, User, Sale, Item } from '../types';
import { getSalesInsights } from '../geminiService';

interface AdminDashboardProps {
  state: AppState;
  updateState: (updates: Partial<AppState>) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ state, updateState }) => {
  const [newSeller, setNewSeller] = useState({ username: '', password: '', name: '' });
  const [activeTab, setActiveTab] = useState<'sellers' | 'sales' | 'items'>('sellers');
  const [aiInsight, setAiInsight] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  const totalRevenue = state.sales.reduce((sum, s) => sum + s.amount, 0);
  const sellers = state.users.filter(u => u.role === 'SELLER');

  const handleCreateSeller = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSeller.username || !newSeller.password || !newSeller.name) return;

    if (state.users.find(u => u.username === newSeller.username)) {
      alert("Username already exists");
      return;
    }

    const seller: User = {
      id: Math.random().toString(36).substr(2, 9),
      username: newSeller.username,
      password: newSeller.password,
      name: newSeller.name,
      role: 'SELLER',
      createdAt: Date.now()
    };

    updateState({ users: [...state.users, seller] });
    setNewSeller({ username: '', password: '', name: '' });
  };

  const handleGetInsights = async () => {
    setLoadingAi(true);
    const result = await getSalesInsights(state.sales, state.items);
    setAiInsight(result);
    setLoadingAi(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Total Revenue</p>
          <p className="text-3xl font-bold text-indigo-600 mt-1">${totalRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Total Sellers</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{sellers.length}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Total Items</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{state.items.length}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Total Transactions</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{state.sales.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Creation Form */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Register New Seller</h2>
            <form onSubmit={handleCreateSeller} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"
                  value={newSeller.name}
                  onChange={e => setNewSeller({...newSeller, name: e.target.value})}
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"
                  value={newSeller.username}
                  onChange={e => setNewSeller({...newSeller, username: e.target.value})}
                  placeholder="johndoe123"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"
                  value={newSeller.password}
                  onChange={e => setNewSeller({...newSeller, password: e.target.value})}
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 rounded-lg transition-colors"
              >
                Create Account
              </button>
            </form>
          </div>

          <div className="mt-8 bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-indigo-900 font-bold">AI Business Insights</h3>
              <button 
                onClick={handleGetInsights}
                disabled={loadingAi}
                className="text-xs bg-indigo-600 text-white px-3 py-1 rounded-full hover:bg-indigo-700 disabled:opacity-50"
              >
                {loadingAi ? 'Analyzing...' : 'Refresh'}
              </button>
            </div>
            {aiInsight ? (
              <p className="text-sm text-indigo-800 leading-relaxed italic">"{aiInsight}"</p>
            ) : (
              <p className="text-sm text-indigo-600">Click refresh to generate AI analytics on recent sales.</p>
            )}
          </div>
        </div>

        {/* Data View */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="border-b border-slate-100 px-6 py-4 flex items-center space-x-6">
              <button 
                onClick={() => setActiveTab('sellers')}
                className={`text-sm font-semibold pb-1 transition-colors ${activeTab === 'sellers' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Sellers List
              </button>
              <button 
                onClick={() => setActiveTab('items')}
                className={`text-sm font-semibold pb-1 transition-colors ${activeTab === 'items' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Global Inventory
              </button>
              <button 
                onClick={() => setActiveTab('sales')}
                className={`text-sm font-semibold pb-1 transition-colors ${activeTab === 'sales' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Recent Sales
              </button>
            </div>

            <div className="p-6 overflow-x-auto">
              {activeTab === 'sellers' && (
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                      <th className="pb-3 pr-4">Name</th>
                      <th className="pb-3 pr-4">Username</th>
                      <th className="pb-3 pr-4">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sellers.map(s => (
                      <tr key={s.id}>
                        <td className="py-3 font-medium text-slate-900">{s.name}</td>
                        <td className="py-3 text-slate-500">{s.username}</td>
                        <td className="py-3 text-slate-500">{new Date(s.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                    {sellers.length === 0 && (
                      <tr><td colSpan={3} className="py-8 text-center text-slate-400 italic">No sellers found. Create one to get started.</td></tr>
                    )}
                  </tbody>
                </table>
              )}

              {activeTab === 'items' && (
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                      <th className="pb-3 pr-4">Item Name</th>
                      <th className="pb-3 pr-4">Seller</th>
                      <th className="pb-3 pr-4">Price</th>
                      <th className="pb-3 pr-4">Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {state.items.map(item => (
                      <tr key={item.id}>
                        <td className="py-3 font-medium text-slate-900">{item.name}</td>
                        <td className="py-3 text-slate-500">{item.sellerName}</td>
                        <td className="py-3 text-indigo-600 font-semibold">${item.price.toFixed(2)}</td>
                        <td className="py-3 text-slate-500">{item.quantity}</td>
                      </tr>
                    ))}
                    {state.items.length === 0 && (
                      <tr><td colSpan={4} className="py-8 text-center text-slate-400 italic">No items in global inventory.</td></tr>
                    )}
                  </tbody>
                </table>
              )}

              {activeTab === 'sales' && (
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                      <th className="pb-3 pr-4">Item</th>
                      <th className="pb-3 pr-4">Seller</th>
                      <th className="pb-3 pr-4">Amount</th>
                      <th className="pb-3 pr-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {state.sales.slice().reverse().map(sale => (
                      <tr key={sale.id}>
                        <td className="py-3 font-medium text-slate-900">{sale.itemName}</td>
                        <td className="py-3 text-slate-500">{sale.sellerName}</td>
                        <td className="py-3 text-emerald-600 font-semibold">+${sale.amount.toFixed(2)}</td>
                        <td className="py-3 text-slate-500 text-sm">{new Date(sale.timestamp).toLocaleString()}</td>
                      </tr>
                    ))}
                    {state.sales.length === 0 && (
                      <tr><td colSpan={4} className="py-8 text-center text-slate-400 italic">No transactions recorded yet.</td></tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
