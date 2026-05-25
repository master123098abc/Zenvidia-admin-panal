import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Creator } from '../types';
import { X, Save, AlertCircle, PlayCircle, Trash2, Camera, Upload, CheckCircle2 } from 'lucide-react';

interface ReelData {
  igLink: string;
  videoUrl: string;
}

const parseReel = (raw: string | null): ReelData => {
  if (!raw) return { igLink: '', videoUrl: '' };
  try {
    const parsed = JSON.parse(raw);
    if (parsed.igLink !== undefined || parsed.videoUrl !== undefined) {
      return { igLink: parsed.igLink || '', videoUrl: parsed.videoUrl || '' };
    }
  } catch {}
  return { igLink: '', videoUrl: raw };
};

interface ManageReelsModalProps {
  creator: Creator;
  onClose: () => void;
  onSaved: (updatedCreator: Creator) => void;
}

export function ManageReelsModal({ creator, onClose, onSaved }: ManageReelsModalProps) {
  const [reels, setReels] = useState<ReelData[]>([
    parseReel(creator.reel_url_1),
    parseReel(creator.reel_url_2),
    parseReel(creator.reel_url_3),
    parseReel(creator.reel_url_4),
    parseReel(creator.reel_url_5),
    parseReel(creator.reel_url_6),
    parseReel(creator.reel_url_7),
    parseReel(creator.reel_url_8),
    parseReel(creator.reel_url_9),
    parseReel(creator.reel_url_10),
  ]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadingStates, setUploadingStates] = useState<Record<number, boolean>>({});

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
      newReels[index] = { ...newReels[index], videoUrl: uploadedUrl };
      setReels(newReels);

    } catch (err: any) {
      console.error('Error uploading video:', err);
      setError(err.message || 'Video Upload Failed.');
    } finally {
      setUploadingStates(prev => ({ ...prev, [index]: false }));
    }
  };

  const handleSave = async () => {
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
        .eq('id', creator.id)
        .select()
        .single();

      if (updateError) throw updateError;
      
      if (data) {
        onSaved(data as Creator);
      }
    } catch (err: any) {
      console.error('Error saving reels:', err);
      setError(err.message || 'Failed to save reels.');
    } finally {
      setSaving(false);
    }
  };

  const clearReel = (index: number) => {
    const newReels = [...reels];
    newReels[index] = { igLink: '', videoUrl: '' };
    setReels(newReels);
  };

  const addedCount = reels.filter(r => r.videoUrl.trim().length > 0 || r.igLink.trim().length > 0).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden border border-slate-700 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-900 shrink-0">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <PlayCircle className="w-5 h-5 text-indigo-400" />
              Manage Reels: @{creator.ig_handle}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Add up to 10 Instagram Reel URLs for this creator.
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="px-6 py-3 bg-red-900/40 text-red-200 border-b border-red-800/50 flex items-center gap-2 text-sm shrink-0">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-800/50 grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Inputs Column */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4">Reel URLs</h3>
            {reels.map((reel, index) => (
              <div key={index} className="flex flex-col gap-2 p-3 bg-slate-900 border border-slate-700/50 rounded-xl">
                 <div className="flex justify-between items-center">
                   <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                     Reel {index + 1}
                   </label>
                   {(reel.videoUrl || reel.igLink) ? (
                     <button 
                       onClick={() => clearReel(index)}
                       className="p-1 text-slate-400 hover:text-red-400 transition-colors"
                     >
                       <Trash2 className="w-3.5 h-3.5" />
                     </button>
                   ) : null}
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                   {/* IG Link */}
                   <div className="relative">
                     <input 
                       type="url"
                       value={reel.igLink}
                       onChange={(e) => {
                         const newReels = [...reels];
                         newReels[index] = { ...newReels[index], igLink: e.target.value };
                         setReels(newReels);
                       }}
                       placeholder="IG Link..."
                       className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-2 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
                     />
                     <Camera className="w-3 h-3 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                   </div>
                   {/* MP4 Upload */}
                   <div className="relative h-full flex items-center">
                     <label className={`w-full h-full flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer border border-dashed transition-all ${
                       reel.videoUrl 
                         ? 'bg-emerald-900/20 border-emerald-500/30 text-emerald-400 hover:bg-emerald-900/40' 
                         : uploadingStates[index]
                           ? 'bg-indigo-900/20 border-indigo-500/30 text-indigo-400 cursor-not-allowed'
                           : 'bg-slate-950 border-slate-600 text-slate-400 hover:border-indigo-500/50 hover:text-indigo-400'
                     }`}>
                        {uploadingStates[index] ? (
                           <>
                             <span className="w-3 h-3 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></span>
                             Uploading...
                           </>
                        ) : reel.videoUrl ? (
                           <>
                             <CheckCircle2 className="w-3 h-3" />
                             Uploaded
                           </>
                        ) : (
                           <>
                             <Upload className="w-3 h-3" />
                             Upload MP4
                           </>
                        )}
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
                   </div>
                 </div>
              </div>
            ))}
          </div>

          {/* Preview Column */}
          <div className="flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Preview</h3>
              <div className="text-xs font-bold text-indigo-400 bg-indigo-900/30 px-2 py-1 rounded-md border border-indigo-500/20">
                {addedCount > 0 ? `✅ ${addedCount}/10 reels added` : `⚠️ No reels added yet`}
              </div>
            </div>
            
            <div className="flex-1 bg-slate-900 rounded-xl border border-slate-700 p-4 overflow-y-auto">
              {addedCount === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50">
                  <PlayCircle className="w-12 h-12 mb-3" />
                  <p className="text-sm font-medium">No reels to preview.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {reels.map((reel, index) => {
                    if (!reel.videoUrl && !reel.igLink) return null;
                    return (
                      <div key={index} className="aspect-[9/16] bg-slate-800 rounded-lg border border-slate-700 overflow-hidden relative group">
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
                          <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center p-3">
                             <div className="text-center w-full">
                               <div className="w-8 h-8 rounded-full bg-slate-900/50 backdrop-blur-sm border border-slate-600/50 mx-auto flex items-center justify-center mb-2">
                                  <PlayCircle className="w-4 h-4 text-slate-500 ml-0.5" />
                               </div>
                               <div className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">
                                 No Video Yet
                               </div>
                             </div>
                          </div>
                        )}
                        <div className="absolute top-1 left-1 w-full flex justify-between items-start z-10 pr-2">
                            <span className="text-[8px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded backdrop-blur">
                               Reel {index + 1}
                            </span>
                        </div>
                        <button 
                          onClick={() => clearReel(index)}
                          className="absolute top-1 right-1 bg-red-500/90 text-white p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-10"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>

                        {reel.igLink && (
                          <div className="absolute bottom-0 left-0 w-full p-2 bg-gradient-to-t from-slate-900/80 to-transparent flex justify-center z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                            <a
                               href={reel.igLink}
                               target="_blank"
                               rel="noopener noreferrer"
                               className="px-2 py-1 bg-blue-600/90 text-white text-[8px] font-bold uppercase tracking-wider rounded backdrop-blur-sm border border-blue-500 hover:bg-blue-500 transition-colors shadow-lg"
                            >
                              View IG
                            </a>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900 shrink-0 flex justify-end gap-3">
          <button 
            onClick={onClose}
            disabled={saving || Object.values(uploadingStates).some(v => v)}
            className="px-4 py-2 text-sm font-bold text-slate-300 hover:text-white transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            disabled={saving || Object.values(uploadingStates).some(v => v)}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-900/20 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {saving ? (
              <span className="w-4 h-4 border-2 border-indigo-200 border-t-white rounded-full animate-spin"></span>
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? 'Saving...' : 'Save Reels'}
          </button>
        </div>

      </div>
    </div>
  );
}
