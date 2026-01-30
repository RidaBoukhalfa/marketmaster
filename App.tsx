
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { db } from './db';
import { AppState, User, Role } from './types';
import LoginPage from './components/LoginPage';
import AdminDashboard from './components/AdminDashboard';
import SellerDashboard from './components/SellerDashboard';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(db.get());

  // Persist state changes
  useEffect(() => {
    db.save(state);
  }, [state]);

  const handleLogin = (user: User) => {
    setState(prev => ({ ...prev, currentUser: user }));
  };

  const handleLogout = () => {
    setState(prev => ({ ...prev, currentUser: null }));
  };

  const updateGlobalState = (updates: Partial<AppState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRole: Role }> = ({ children, allowedRole }) => {
    if (!state.currentUser) return <Navigate to="/login" replace />;
    if (state.currentUser.role !== allowedRole) {
      const path = state.currentUser.role === 'ADMIN' ? '/admin' : '/seller';
      return <Navigate to={path} replace />;
    }
    return <>{children}</>;
  };

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col">
        {state.currentUser && (
          <nav className="bg-indigo-600 text-white shadow-lg sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-16 items-center">
                <div className="flex items-center space-x-4">
                  <span className="text-xl font-bold tracking-tight">MarketMaster</span>
                  <div className="hidden md:block">
                     <span className="bg-indigo-500 px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider">
                      {state.currentUser.role}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-6">
                  <div className="text-sm">
                    Hello, <span className="font-semibold">{state.currentUser.name}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="bg-indigo-700 hover:bg-indigo-800 px-4 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </nav>
        )}

        <main className="flex-1">
          <Routes>
            <Route 
              path="/login" 
              element={
                state.currentUser ? (
                  <Navigate to={state.currentUser.role === 'ADMIN' ? '/admin' : '/seller'} replace />
                ) : (
                  <LoginPage users={state.users} onLogin={handleLogin} />
                )
              } 
            />
            <Route 
              path="/admin/*" 
              element={
                <ProtectedRoute allowedRole="ADMIN">
                  <AdminDashboard state={state} updateState={updateGlobalState} />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/seller/*" 
              element={
                <ProtectedRoute allowedRole="SELLER">
                  <SellerDashboard state={state} updateState={updateGlobalState} />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>

        <footer className="bg-white border-t border-slate-200 py-6 text-center text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} MarketMaster Systems. All rights reserved.
        </footer>
      </div>
    </HashRouter>
  );
};

export default App;
