import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Creator } from '../types';
import { Users, AlertCircle, PlayCircle } from 'lucide-react';
import { format } from 'date-fns';
import { ManageReelsModal } from './ManageReelsModal';

export function ActiveCreators() {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState<string | null>(null);
  const [managingReelsFor, setManagingReelsFor] = useState<Creator | null>(null);

  useEffect(() => {
    fetchActiveCreators();
  }, []);

  async function fetchActiveCreators() {
    try {
      setLoading(true);
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('creators')
        .select('*')
        .in('status', ['active', 'banned', 'active ', 'banned '])
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setCreators(data || []);
    } catch (err: any) {
      console.error('Error fetching active creators:', err);
      setError(err.message || 'Failed to load creators.');
    } finally {
      setLoading(false);
    }
  }

  async function handleBanUnban(id: string, newStatus: 'banned' | 'active') {
    try {
      setCreators(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
      const { error } = await supabase.from('creators').update({ status: newStatus }).eq('id', id);
      if (error) throw error;
    } catch (err: any) {
      console.error('Error updating status:', err);
      setError(err.message || 'Failed to update status.');
      fetchActiveCreators();
    }
  }

  async function handleDelete(id: string) {
    try {
      setCreators(prev => prev.filter(c => c.id !== id));
      const { error } = await supabase.from('creators').delete().eq('id', id);
      if (error) throw error;
      setConfirmingDelete(null);
    } catch (err: any) {
      console.error('Error deleting creator:', err);
      setError(err.message || 'Failed to delete creator.');
      fetchActiveCreators();
    }
  }

  return (
    <div className="flex flex-col flex-1 h-full w-full max-w-[1200px] mx-auto">
      <header className="flex justify-between items-end mb-8 shrink-0">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Active Creators</h1>
          <p className="text-slate-500 text-sm mt-1">Manage verified and approved creators on the platform.</p>
        </div>
        <div className="flex gap-4">
          <button onClick={fetchActiveCreators} className="px-6 py-2 bg-slate-100 text-slate-600 rounded-full text-xs font-bold uppercase tracking-widest border border-slate-200 hover:bg-slate-200 transition-all">
            Refresh List
          </button>
        </div>
      </header>

      {/* Bento Stats Grid */}
      <div className="grid grid-cols-4 gap-4 mb-8 shrink-0">
        <div className="col-span-1 bg-slate-50 p-5 rounded-2xl border border-slate-200">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Active Accounts</p>
          <p className="text-3xl font-black text-slate-900">{creators.length}</p>
        </div>
        <div className="col-span-1 bg-slate-50 p-5 rounded-2xl border border-slate-200">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Growth</p>
          <p className="text-3xl font-black text-indigo-600">+12%</p>
        </div>
        <div className="col-span-2 bg-slate-900 p-5 rounded-2xl border border-slate-800 flex justify-between items-center">
          <div>
            <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest mb-1">Network Status</p>
            <p className="text-2xl font-bold text-white tracking-tight">All Systems Go</p>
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

      <div className="flex-1 bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm flex flex-col min-h-[400px]">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-400">
            <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin mb-4" />
            <p className="text-xs font-bold uppercase tracking-widest">Loading active creators...</p>
          </div>
        ) : creators.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-500">
            <Users className="w-12 h-12 text-slate-200 mb-4" />
            <p className="font-bold text-slate-700 uppercase tracking-widest text-sm mb-1">No active creators found</p>
            <p className="text-sm text-slate-500">Approved creators will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Handle</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Followers</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Primary Niche</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Secondary Niche</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Pri. Language</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Sec. Language</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Joined Date</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest text-right">Status</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {creators.map((creator) => (
                  <tr key={creator.id} className={`hover:bg-slate-50 transition-colors group ${creator.status === 'banned' ? 'opacity-50' : ''}`}>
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
                      <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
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
                      {creator.status === 'banned' ? (
                        <span className="inline-flex px-3 py-1 bg-red-50 text-red-700 rounded-full text-[10px] font-bold uppercase tracking-wider border border-red-100">
                          Banned
                        </span>
                      ) : (
                        <span className="inline-flex px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-bold uppercase tracking-wider border border-emerald-100">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setManagingReelsFor(creator)}
                          className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-indigo-100 border border-indigo-200 transition-all flex items-center gap-1"
                        >
                          <PlayCircle className="w-3 h-3" />
                          Reels
                        </button>
                        {creator.status === 'banned' ? (
                          <button
                            onClick={() => handleBanUnban(creator.id, 'active')}
                            className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-emerald-100 border border-emerald-200 transition-all"
                          >
                            Unban ♻️
                          </button>
                        ) : (
                          <button
                            onClick={() => handleBanUnban(creator.id, 'banned')}
                            className="px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-amber-100 border border-amber-200 transition-all"
                          >
                            Ban 🚫
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (confirmingDelete === creator.id) {
                              handleDelete(creator.id);
                            } else {
                              setConfirmingDelete(creator.id);
                              setTimeout(() => setConfirmingDelete(null), 3000);
                            }
                          }}
                          className="px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-red-100 border border-red-200 transition-all"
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

      {managingReelsFor && (
        <ManageReelsModal
          creator={managingReelsFor}
          onClose={() => setManagingReelsFor(null)}
          onSaved={(updatedCreator) => {
            setCreators(prev => prev.map(c => c.id === updatedCreator.id ? updatedCreator : c));
            setManagingReelsFor(null);
          }}
        />
      )}
    </div>
  );
}
