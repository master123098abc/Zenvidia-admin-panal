import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Creator } from '../types';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

export function PendingApprovals() {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState<string | null>(null);

  useEffect(() => {
    fetchPendingCreators();
  }, []);

  async function fetchPendingCreators() {
    try {
      setLoading(true);
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('creators')
        .select('*')
        .or("status.eq.pending,status.eq.pending ")
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setCreators(data || []);
    } catch (err: any) {
      console.error('Error fetching pending creators:', err);
      setError(err.message || 'Failed to load creators.');
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(id: string) {
    try {
      // Optimistic UI update
      setCreators(prev => prev.filter(creator => creator.id !== id));

      const { error: updateError } = await supabase
        .from('creators')
        .update({ status: 'active' })
        .eq('id', id);

      if (updateError) {
        throw updateError;
      }
    } catch (err) {
      console.error('Error approving creator:', err);
      // Revert optimism if failed by re-fetching
      fetchPendingCreators();
    }
  }

  async function handleDelete(id: string) {
    try {
      setCreators(prev => prev.filter(c => c.id !== id));
      const { error: deleteError } = await supabase.from('creators').delete().eq('id', id);
      if (deleteError) throw deleteError;
      setConfirmingDelete(null);
    } catch (err: any) {
      console.error('Error deleting creator:', err);
      setError(err.message || 'Failed to delete creator.');
      fetchPendingCreators();
    }
  }

  async function handleApproveAll() {
    if (creators.length === 0) return;
    try {
      const idsToApprove = creators.map(c => c.id);
      setCreators([]); // Optimistically clear the list

      const { error: updateError } = await supabase
        .from('creators')
        .update({ status: 'active' })
        .in('id', idsToApprove);

      if (updateError) {
        throw updateError;
      }
    } catch (err) {
      console.error('Error auto-approving creators:', err);
      fetchPendingCreators(); // Revert on failure
    }
  }

  return (
    <div className="flex flex-col flex-1 h-full w-full max-w-[1200px] mx-auto">
      <header className="flex justify-between items-end mb-8 shrink-0">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Pending Approvals</h1>
          <p className="text-slate-500 text-sm mt-1">Review and verify applications from the creators network.</p>
        </div>
        <div className="flex gap-4">
          <button onClick={handleApproveAll} disabled={creators.length === 0 || loading} className="px-6 py-2 bg-emerald-500 text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-200 transition-all">
            Auto Approve All
          </button>
          <button onClick={fetchPendingCreators} className="px-6 py-2 bg-indigo-600 text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all">
            Refresh List
          </button>
        </div>
      </header>

      {/* Bento Stats Grid */}
      <div className="grid grid-cols-4 gap-4 mb-8 shrink-0">
        <div className="col-span-1 bg-slate-50 p-5 rounded-2xl border border-slate-200">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">New Apps</p>
          <p className="text-3xl font-black text-slate-900">{creators.length}</p>
        </div>
        <div className="col-span-1 bg-slate-50 p-5 rounded-2xl border border-slate-200">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Awaiting Action</p>
          <p className="text-3xl font-black text-indigo-600">{creators.length}</p>
        </div>
        <div className="col-span-2 bg-slate-900 p-5 rounded-2xl border border-slate-800 flex justify-between items-center">
          <div>
            <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest mb-1">Platform Health</p>
            <p className="text-2xl font-bold text-white tracking-tight">Optimal Performance</p>
          </div>
          <div className="flex gap-1 items-end h-8">
            <div className="w-1 bg-indigo-500 h-4 rounded-full"></div>
            <div className="w-1 bg-indigo-400 h-6 rounded-full"></div>
            <div className="w-1 bg-indigo-500 h-8 rounded-full"></div>
            <div className="w-1 bg-indigo-600 h-5 rounded-full"></div>
            <div className="w-1 bg-indigo-400 h-7 rounded-full"></div>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-3 text-sm shrink-0">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Table Data Section */}
      <div className="flex-1 bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm flex flex-col min-h-[400px]">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-400">
            <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin mb-4" />
            <p className="text-xs font-bold uppercase tracking-widest">Loading applications...</p>
          </div>
        ) : creators.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-500">
            <CheckCircle2 className="w-12 h-12 text-slate-200 mb-4" />
            <p className="font-bold text-slate-700 uppercase tracking-widest text-sm mb-1">All caught up!</p>
            <p className="text-sm">There are no pending approvals right now.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Handle</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Followers</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Primary Niche</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Secondary Niche</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Pri. Language</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Sec. Language</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Applied Date</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {creators.map((creator) => (
                  <tr key={creator.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">@</div>
                        <span className="font-bold text-slate-900">{creator.ig_handle}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 font-mono text-sm text-slate-600">
                      {new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(creator.follower_count || 0)}
                    </td>
                    <td className="px-6 py-5">
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                        {creator.primary_niche || creator.niche || '—'}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                        {creator.secondary_niche || '—'}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-slate-600 text-sm">
                      {creator.primary_language || '—'}
                    </td>
                    <td className="px-6 py-5 text-slate-500 text-sm">
                      {creator.secondary_language || '—'}
                    </td>
                    <td className="px-6 py-5 text-slate-500 text-sm">
                      {creator.created_at ? format(new Date(creator.created_at), 'MMM d, yyyy') : 'N/A'}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleApprove(creator.id)}
                          className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-emerald-600 shadow-sm transition-all inline-flex items-center gap-1"
                        >
                          Approve ✅
                        </button>
                        <button
                          onClick={() => {
                            if (confirmingDelete === creator.id) {
                              handleDelete(creator.id);
                            } else {
                              setConfirmingDelete(creator.id);
                              setTimeout(() => setConfirmingDelete(null), 3000);
                            }
                          }}
                          className="px-4 py-2 bg-red-50 text-red-700 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-red-100 border border-red-200 shadow-sm transition-all inline-flex items-center gap-1"
                        >
                          {confirmingDelete === creator.id ? 'Sure? 🗑️' : 'Delete 🗑️'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
