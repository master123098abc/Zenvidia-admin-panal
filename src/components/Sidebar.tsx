import React from 'react';
import { cn } from '../lib/utils';

interface SidebarProps {
  currentView: 'pending' | 'active' | 'pending_brands' | 'active_brands' | 'creator_dashboard';
  onChangeView: (view: 'pending' | 'active' | 'pending_brands' | 'active_brands' | 'creator_dashboard') => void;
}

export function Sidebar({ currentView, onChangeView }: SidebarProps) {
  return (
    <aside className="w-64 bg-slate-900 flex flex-col h-full shrink-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shrink-0">
          <div className="w-4 h-4 bg-white rounded-sm"></div>
        </div>
        <span className="text-white font-bold text-lg tracking-tight">ZENVINDIA ADMIN</span>
      </div>
      
      <nav className="mt-4 flex-1 space-y-4 px-4 overflow-y-auto pb-6">
        <div className="space-y-1">
          <div className="px-4 py-2">
            <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Creator Network</span>
          </div>
          <button
            onClick={() => onChangeView('pending')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-left",
              currentView === 'pending' 
                ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30" 
                : "text-slate-400 hover:bg-slate-800 border border-transparent"
            )}
          >
            <span className="text-sm font-semibold uppercase tracking-wider">Pending Approvals</span>
          </button>
          
          <button
            onClick={() => onChangeView('active')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-left",
              currentView === 'active' 
                ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30" 
                : "text-slate-400 hover:bg-slate-800 border border-transparent"
            )}
          >
            <span className="text-sm font-semibold uppercase tracking-wider">Active Creators</span>
          </button>
        </div>

        <div className="space-y-1">
          <div className="px-4 py-2">
            <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Brand Management</span>
          </div>
          
          <button
            onClick={() => onChangeView('pending_brands')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-left",
              currentView === 'pending_brands' 
                ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30" 
                : "text-slate-400 hover:bg-slate-800 border border-transparent"
            )}
          >
            <span className="text-sm font-semibold uppercase tracking-wider">Pending Brands</span>
          </button>
          
          <button
            onClick={() => onChangeView('active_brands')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-left",
              currentView === 'active_brands' 
                ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30" 
                : "text-slate-400 hover:bg-slate-800 border border-transparent"
            )}
          >
            <span className="text-sm font-semibold uppercase tracking-wider">Active Brands</span>
          </button>
        </div>
        
        <div className="space-y-1">
          <div className="px-4 py-2 mt-4">
            <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Creator Portal (Mock)</span>
          </div>
          
          <button
            onClick={() => onChangeView('creator_dashboard')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-left",
              currentView === 'creator_dashboard' 
                ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30" 
                : "text-slate-400 hover:bg-slate-800 border border-transparent"
            )}
          >
            <span className="text-sm font-semibold uppercase tracking-wider">Creator Dashboard</span>
          </button>
        </div>
      </nav>

      <div className="p-6 mt-auto border-t border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-700 shrink-0"></div>
          <div className="text-left">
            <p className="text-white text-xs font-bold">Admin User</p>
            <p className="text-slate-500 text-[10px]">Root Access</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
