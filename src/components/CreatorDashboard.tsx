import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Creator } from '../types';
import { Save, AlertCircle, PlayCircle, Trash2, Camera, Users, ChevronLeft, Upload, CheckCircle2, DollarSign, TrendingUp, Briefcase } from 'lucide-react';

interface ReelData {
  videoUrl: string;
}

export function CreatorDashboard() {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [selectedCreator, setSelectedCreator] = useState<Creator | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [reels, setReels] = useState<ReelData[]>(Array(10).fill({ videoUrl: '' }));
  const [uploadingStates, setUploadingStates] = useState<Record<number, boolean>>({});

  useEffect(() => {
    fetchAllCreators();
  }, []);

  async function fetchAllCreators() {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('creators')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (fetchError) throw fetchError;
      setCreators(data || []);
      // Auto-select first creator to avoid empty screen
      if (data && data.length > 0) {
        handleSelectCreator(data[0]);
      }
    } catch (err: any) {
      console.error('Error fetching creators:', err);
      setError(err.message || 'Failed to load creators.');
    } finally {
      setLoading(false);
    }
  }

  const handleSelectCreator = (c: Creator) => {
    setSelectedCreator(c);
    setReels([
      { videoUrl: c.reel_url_1 || '' },
      { videoUrl: c.reel_url_2 || '' },
      { videoUrl: c.reel_url_3 || '' },
      { videoUrl: c.reel_url_4 || '' },
      { videoUrl: c.reel_url_5 || '' },
      { videoUrl: c.reel_url_6 || '' },
      { videoUrl: c.reel_url_7 || '' },
      { videoUrl: c.reel_url_8 || '' },
      { videoUrl: c.reel_url_9 || '' },
      { videoUrl: c.reel_url_10 || '' },
    ]);
  };

  const clearReel = (index: number) => {
    const newReels = [...reels];
    newReels[index] = { videoUrl: '' };
    setReels(newReels);
  };

  const handleFileUpload = async (index: number, file: File) => {
    if (!file) return;

    try {
      setUploadingStates(prev => ({ ...prev, [index]: true }));
      setError(null);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'Zenvidia'); // Cloudinary upload preset

      const res = await fetch('https://api.cloudinary.com/v1_1/dooosiyxw/video/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error('Failed to upload video to Cloudinary.');
      }

      const data = await res.json();
      const uploadedUrl = data.secure_url;

      const newReels = [...reels];
      newReels[index] = { videoUrl: uploadedUrl };
      setReels(newReels);

    } catch (err: any) {
      console.error('Error uploading video:', err);
      setError(err.message || 'Video Upload Failed.');
    } finally {
      setUploadingStates(prev => ({ ...prev, [index]: false }));
    }
  };

  const handleSave = async () => {
    if (!selectedCreator) return;
    try {
      setSaving(true);
      setError(null);

      const formatReel = (r: ReelData) => {
        return r.videoUrl && r.videoUrl.trim() !== '' ? r.videoUrl : null;
      };

      const updates = {
        reel_url_1: formatReel(reels[0]),
        reel_url_2: formatReel(reels[1]),
        reel_url_3: formatReel(reels[2]),
        reel_url_4: formatReel(reels[3]),
        reel_url_5: formatReel(reels[4]),
        reel_url_6: formatReel(reels[5]),
        reel_url_7: formatReel(reels[6]),
        reel_url_8: formatReel(reels[7]),
        reel_url_9: formatReel(reels[8]),
        reel_url_10: formatReel(reels[9]),
      };

      const { data, error: updateError } = await supabase
        .from('creators')
        .update(updates)
        .eq('id', selectedCreator.id)
        .select()
        .single();

      if (updateError) throw updateError;
      
      if (data) {
        setSelectedCreator(data as Creator);
        // Update the list as well to reflect the new count
        setCreators(prev => prev.map(c => c.id === data.id ? data as Creator : c));
      }
    } catch (err: any) {
      console.error('Error saving reels:', err);
      setError(err.message || 'Failed to save reels.');
    } finally {
      setSaving(false);
    }
  };

  const getReelCount = () => {
    return reels.filter(r => r.videoUrl && r.videoUrl.trim().length > 0).length;
  };

  // TOTAL LAYOUT GUARD
  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-950 p-12 text-slate-400 w-full h-full rounded-3xl">
        <div className="w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-bold uppercase tracking-widest text-teal-400">Loading Dashboard...</p>
      </div>
    );
  }

  // Ensure selectedCreator exists (if not, we shouldn't crash, just show an empty selector state)
  if (!selectedCreator) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-500 bg-slate-950 rounded-3xl w-full h-full">
        <Users className="w-16 h-16 mb-4 text-slate-800" />
        <p className="text-lg font-bold text-slate-400 uppercase tracking-widest">Select a Creator</p>
        <div className="mt-6 border-t border-slate-800 pt-6">
          <select 
            className="bg-slate-900 border border-slate-700 text-white font-bold rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-teal-500"
            onChange={(e) => {
              const c = creators.find(x => x.id.toString() === e.target.value);
              if (c) handleSelectCreator(c);
            }}
          >
            <option value="">Choose...</option>
            {creators.map(c => (
              <option key={c.id} value={c.id}>@{c.ig_handle}</option>
            ))}
          </select>
        </div>
      </div>
    );
  }

  const addedCount = getReelCount();
  const estimatedEngagement = selectedCreator?.follower_count ? ((Math.random() * 5 + 2).toFixed(1) + '%') : '0%';
  const activeDeals = Math.floor(Math.random() * 5) + 1;
  const totalEarnings = '$' + (Math.floor(Math.random() * 10000) + 1000).toLocaleString();

  return (
    <div className="flex flex-col flex-1 h-full w-full max-w-[1400px] mx-auto bg-slate-950 text-white rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
      <header className="px-8 py-6 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 shrink-0 flex justify-between items-center z-10 relative">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-teal-400" />
            Creator Dashboard
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Welcome back, <span className="text-teal-400 font-bold">@{selectedCreator?.ig_handle}</span>
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
           <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Impersonating Creator</label>
           <div className="relative">
             <select 
               className="appearance-none bg-slate-950 border border-slate-700 text-white font-bold rounded-lg pl-4 pr-10 py-2.5 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none w-[240px] truncate shadow-inner cursor-pointer"
               value={selectedCreator?.id || ''}
               onChange={(e) => {
                 const c = creators.find(x => x.id.toString() === e.target.value);
                 if (c) handleSelectCreator(c);
               }}
             >
               {creators.map(c => (
                 <option key={c.id} value={c.id}>@{c.ig_handle}</option>
               ))}
             </select>
             <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
               <ChevronLeft className="w-4 h-4 -rotate-90" />
             </div>
           </div>
        </div>
      </header>

      {error && (
        <div className="m-6 p-4 bg-red-900/30 border border-red-800 text-red-200 rounded-xl flex items-center gap-3 text-sm shrink-0">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-8 flex flex-col gap-8">
        
        {/* PREMIUM DASHBOARD METRICS GRID */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-gray-900/40 backdrop-blur-md border border-teal-500/20 rounded-2xl">
           <div className="flex flex-col gap-1">
             <div className="flex items-center gap-2 text-slate-400 mb-2">
               <Users className="w-4 h-4" />
               <span className="text-xs font-bold uppercase tracking-widest">Total Followers</span>
             </div>
             <p className="text-3xl font-black text-white">
               {new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(selectedCreator?.follower_count || 0)}
             </p>
           </div>
           
           <div className="flex flex-col gap-1 border-l border-slate-700/50 pl-4">
             <div className="flex items-center gap-2 text-slate-400 mb-2">
               <TrendingUp className="w-4 h-4" />
               <span className="text-xs font-bold uppercase tracking-widest">Est. Engagement</span>
             </div>
             <p className="text-3xl font-black text-teal-400">
               {estimatedEngagement}
             </p>
           </div>

           <div className="flex flex-col gap-1 border-l border-slate-700/50 pl-4">
             <div className="flex items-center gap-2 text-slate-400 mb-2">
               <Briefcase className="w-4 h-4" />
               <span className="text-xs font-bold uppercase tracking-widest">Active Deals</span>
             </div>
             <p className="text-3xl font-black text-white">
               {activeDeals}
             </p>
           </div>

           <div className="flex flex-col gap-1 border-l border-slate-700/50 pl-4">
             <div className="flex items-center gap-2 text-slate-400 mb-2">
               <DollarSign className="w-4 h-4" />
               <span className="text-xs font-bold uppercase tracking-widest">Total Earnings</span>
             </div>
             <p className="text-3xl font-black text-teal-400">
               {totalEarnings}
             </p>
           </div>
        </div>

        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
           <div className="flex items-center gap-2">
             <Camera className="w-6 h-6 text-teal-400" />
             <h2 className="text-2xl font-bold tracking-tight text-white">Portfolio Sync</h2>
           </div>
           <div className="flex gap-4 items-center">
             <span className="text-sm text-slate-400 font-medium">Linked Reels: <span className="text-teal-400 font-bold">{addedCount}/10</span></span>
             <button 
               onClick={handleSave}
               disabled={saving || Object.values(uploadingStates).some(v => v)}
               className="px-6 py-2.5 bg-teal-600 text-white rounded-xl font-bold uppercase tracking-wider shadow-lg shadow-teal-900/50 hover:bg-teal-500 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-xs"
             >
               {saving ? (
                 <span className="w-4 h-4 border-2 border-teal-200 border-t-white rounded-full animate-spin"></span>
               ) : (
                 <Save className="w-4 h-4" />
               )}
               {saving ? 'Saving...' : 'Save Changes'}
             </button>
           </div>
        </div>

        {/* REELS GRID & UPLOAD */}
        {addedCount === 0 && !Object.values(uploadingStates).some(v => v) ? (
          <div className="bg-gray-900/40 backdrop-blur-md border border-teal-500/20 rounded-2xl p-12 flex flex-col items-center justify-center text-center">
             <div className="w-20 h-20 rounded-full bg-slate-800/80 mb-6 flex items-center justify-center shadow-inner">
                <PlayCircle className="w-10 h-10 text-teal-400" />
             </div>
             <h3 className="text-xl font-bold text-white mb-2">Your Portfolio is Empty</h3>
             <p className="text-slate-400 max-w-md mx-auto mb-8">
                Upload your best Instagram Reels to build your Zenvidia portfolio and attract more brand deals.
             </p>
             <label className="cursor-pointer bg-teal-600 hover:bg-teal-500 text-white px-8 py-3 rounded-full font-bold uppercase tracking-wider shadow-lg shadow-teal-900/50 transition-all flex items-center gap-2">
               <Upload className="w-5 h-5" />
               Link Your First Reel
               <input 
                 type="file" 
                 accept="video/mp4,video/quicktime" 
                 className="hidden" 
                 onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                       handleFileUpload(0, e.target.files[0]);
                       e.target.value = '';
                    }
                 }}
               />
             </label>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {reels.map((reel, index) => (
              <div key={index} className="aspect-[9/16] bg-slate-900/80 backdrop-blur-sm rounded-2xl border border-slate-700 overflow-hidden relative group shadow-sm flex flex-col transition-all hover:border-teal-500/50">
                {reel.videoUrl ? (
                  <video 
                    src={reel.videoUrl} 
                    className="absolute inset-0 w-full h-full object-cover opacity-80"
                    muted 
                    loop 
                    playsInline
                    onMouseEnter={(e) => e.currentTarget.play()}
                    onMouseLeave={(e) => e.currentTarget.pause()}
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center p-3">
                     <div className="text-center w-full">
                       {uploadingStates[index] ? (
                         <div className="w-12 h-12 rounded-full border-4 border-slate-700 border-t-teal-400 animate-spin mx-auto mb-3"></div>
                       ) : (
                         <div className="w-12 h-12 rounded-full bg-slate-950/50 backdrop-blur-sm border border-slate-700/50 mx-auto flex items-center justify-center mb-3">
                            <Upload className="w-5 h-5 text-slate-500" />
                         </div>
                       )}
                       <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                         {uploadingStates[index] ? 'Uploading...' : `Slot ${index + 1}`}
                       </div>
                     </div>
                  </div>
                )}
                
                <div className="absolute top-0 left-0 w-full p-3 bg-gradient-to-b from-slate-950/80 to-transparent flex justify-between items-start z-10 transition-opacity">
                    <span className="text-[10px] font-bold text-white bg-black/60 px-2 py-1 rounded backdrop-blur border border-white/10">
                       Reel {index + 1}
                    </span>
                    {reel.videoUrl && (
                      <button 
                        onClick={() => clearReel(index)}
                        className="bg-red-500/90 text-white p-2 rounded-lg hover:bg-red-500 transition-all opacity-0 group-hover:opacity-100 shadow-lg shadow-red-900/50"
                        title="Remove real"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                </div>

                {!reel.videoUrl && (
                   <label className="absolute inset-0 cursor-pointer z-0">
                     <input 
                       type="file" 
                       accept="video/mp4,video/quicktime" 
                       className="hidden" 
                       disabled={uploadingStates[index]}
                       onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                             handleFileUpload(index, e.target.files[0]);
                             e.target.value = '';
                          }
                       }}
                     />
                   </label>
                )}

                {reel.videoUrl && (
                  <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-slate-950 flex justify-center z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                     <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-teal-400 bg-teal-900/60 backdrop-blur px-3 py-1.5 rounded-full border border-teal-500/30">
                       <CheckCircle2 className="w-3.5 h-3.5" />
                       Synced
                     </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
