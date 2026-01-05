
import React, { useState, useEffect } from 'react';
import { generateVideo } from '../services/gemini';

interface VideoGenProps {
  onGenerate: () => void;
}

export const VideoGen: React.FC<VideoGenProps> = ({ onGenerate }) => {
  const [prompt, setPrompt] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkKey();
  }, []);

  const checkKey = async () => {
    if (typeof (window as any).aistudio !== 'undefined') {
      const selected = await (window as any).aistudio.hasSelectedApiKey();
      setHasKey(selected);
    }
  };

  const handleSelectKey = async () => {
    if (typeof (window as any).aistudio !== 'undefined') {
      await (window as any).aistudio.openSelectKey();
      setHasKey(true);
      setError(null);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setVideoUrl(null);
    setError(null);
    
    try {
      const url = await generateVideo(prompt, (msg) => setStatusMsg(msg));
      if (url) {
        setVideoUrl(url);
        onGenerate();
      } else {
        setError("Video sentezlenemedi, sinyal kaybı yaşandı.");
      }
    } catch (error: any) {
      console.error("Video Generation Component Error:", error);
      if (error.message === "API_KEY_PERMISSION_DENIED" || error.message === "API_KEY_ERROR") {
        setHasKey(false);
        setError("Erişim Reddedildi (403). Lütfen faturalandırması etkin, ücretli bir API anahtarı seçin.");
        setTimeout(handleSelectKey, 1500);
      } else {
        setError(`Beklenmedik bir veri hatası oluştu: ${error.message}`);
      }
    } finally {
      setLoading(false);
      setStatusMsg('');
    }
  };

  if (!hasKey) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center bg-[#02040a]">
        <div className="bg-[#0a0f1d] p-10 rounded-[3rem] border border-white/5 max-w-md shadow-2xl">
          <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center text-4xl mb-6 mx-auto animate-pulse">🎬</div>
          <h3 className="text-xl font-black text-white mb-4 uppercase tracking-tighter">VEO VİDEO MOTORU</h3>
          <p className="text-slate-400 mb-8 text-xs font-medium leading-relaxed uppercase tracking-widest">
            Veo 3.1 video sentezleme protokolü için ücretli bir GCP projesi anahtarı gerekmektedir.
          </p>
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            className="text-indigo-400 text-[10px] font-black block mb-8 underline tracking-[0.2em] uppercase"
          >
            Fatura Dokümanları
          </a>
          <button 
            onClick={handleSelectKey}
            className="w-full bg-indigo-600 py-4 rounded-2xl font-black text-xs text-white uppercase tracking-widest hover:bg-indigo-500 transition-all active:scale-95 shadow-lg shadow-indigo-600/20"
          >
            ÜCRETLİ ANAHTAR SEÇ
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#02040a] p-6 overflow-y-auto custom-scrollbar">
      <div className="max-w-4xl mx-auto w-full py-10">
        <header className="mb-12 text-center">
          <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter italic">VEO 3.1 SENTEZLEYİCİ</h2>
          <p className="text-slate-500 text-xs font-black uppercase tracking-[0.4em]">Sinematik Veri Akışı</p>
        </header>

        <div className="bg-[#0a0f1d] p-8 rounded-[3rem] border border-white/5 mb-8 shadow-2xl space-y-6">
          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Video Senaryosu</label>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Örn: Uzayda yüzen kristal bir balina, 4k, gerçekçi..."
              className="w-full bg-black/40 text-slate-200 border border-white/5 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500/50 outline-none font-medium text-sm transition-all"
            />
          </div>
          
          <button
            onClick={handleGenerate}
            disabled={!prompt.trim() || loading}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-700 hover:from-indigo-500 hover:to-purple-600 text-white font-black py-5 rounded-[2rem] transition-all shadow-xl shadow-indigo-900/20 disabled:opacity-50 flex flex-col items-center justify-center active:scale-95 uppercase text-xs tracking-widest"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mb-2"></div>
                <span>{statusMsg}</span>
              </>
            ) : (
              'Video Sentezle'
            )}
          </button>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
              <p className="text-[10px] text-red-400 font-black text-center uppercase tracking-widest">{error}</p>
            </div>
          )}
        </div>

        {videoUrl && (
          <div className="bg-[#0a0f1d] rounded-[3rem] overflow-hidden border border-white/5 shadow-[0_40px_100px_rgba(0,0,0,0.5)] animate-in zoom-in duration-700">
            <video 
              src={videoUrl} 
              controls 
              autoPlay 
              loop 
              className="w-full aspect-video bg-black"
              onError={() => setError("Video kaynağı yüklenemedi. Lütfen tekrar deneyin.")}
            />
            <div className="p-8 flex justify-between items-center bg-[#0c1221]">
              <div className="max-w-[70%]">
                <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest block mb-1">Veri Çıktısı</span>
                <p className="text-[11px] text-slate-300 font-bold truncate italic">"{prompt}"</p>
              </div>
              <a 
                href={videoUrl} 
                download={`zenon-video-${Date.now()}.mp4`} 
                className="bg-white text-black px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl"
              >
                İndir
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
