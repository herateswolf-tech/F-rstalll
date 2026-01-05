
import React, { useState, useEffect } from 'react';
import { generateAdvancedImage } from '../services/gemini';
import { ImageCreation } from '../types';

interface ImageGenProps {
  stars: number;
  onGenerate: (creation: ImageCreation) => void;
}

export const ImageGen: React.FC<ImageGenProps> = ({ stars, onGenerate }) => {
  const [prompt, setPrompt] = useState('');
  const [isArtistic, setIsArtistic] = useState(false);
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [hasUserKey, setHasUserKey] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkUserKey();
  }, []);

  const checkUserKey = async () => {
    if ((window as any).aistudio) {
      const has = await (window as any).aistudio.hasSelectedApiKey();
      setHasUserKey(has);
    }
  };

  const handleSelectKey = async () => {
    if ((window as any).aistudio) {
      await (window as any).aistudio.openSelectKey();
      // Diyalog sonrası hasSelectedApiKey hemen true dönmeyebilir, yarış durumunu önlemek için 
      // direkt kullanıcı anahtarı olduğunu varsayıyoruz.
      setHasUserKey(true);
      setError(null);
    }
  };

  const aspectRatios = [
    { label: '1:1', value: '1:1', icon: 'square' },
    { label: '16:9', value: '16:9', icon: 'rectangle-landscape' },
    { label: '9:16', value: '9:16', icon: 'rectangle-portrait' },
    { label: '4:3', value: '4:3', icon: 'rectangle' },
  ];

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;
    
    // Artistic mod gemini-3-pro-image-preview kullanır ve kullanıcı anahtarı şarttır
    if (isArtistic && !hasUserKey) {
      await handleSelectKey();
    }

    if (isArtistic && stars < 1) {
      alert("Enerji yetersiz! Artistik mod için Yıldız gereklidir.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const url = await generateAdvancedImage(prompt, isArtistic, aspectRatio);
      if (url) {
        setResult(url);
        const creation: ImageCreation = {
          id: Date.now().toString(),
          url: url,
          prompt: prompt,
          aspectRatio: aspectRatio,
          isArtistic: isArtistic,
          timestamp: new Date()
        };
        onGenerate(creation);
      } else {
        setError("Sentezleme başarısız. Lütfen promptu basitleştirip tekrar deneyin.");
      }
    } catch (err: any) {
      console.error("Generation Error in Component:", err);
      
      if (err.message === "API_KEY_PERMISSION_DENIED") {
        setError("Erişim Reddedildi (403). Artistik mod (Pro) için faturalandırması etkin, ücretli bir GCP projesine ait API anahtarı seçmelisiniz.");
        setHasUserKey(false);
        // Kullanıcıyı hemen anahtar seçmeye yönlendir
        setTimeout(handleSelectKey, 1500);
      } else {
        setError(`Sistem Hatası: ${err.message || 'Bilinmeyen bir hata oluştu.'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const link = document.createElement('a');
    link.href = result;
    link.download = `zenon-art-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-full bg-[#02040a] p-6 overflow-y-auto custom-scrollbar">
      <div className="max-w-2xl mx-auto w-full space-y-8 py-10">
        <header className="text-center">
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-2 italic">SANAT LABORATUVARI</h2>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.4em]">Visual Synthesis Engine v4.0</p>
        </header>

        <div className="bg-[#0a0f1d] border border-white/5 p-8 rounded-[3rem] space-y-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-3xl pointer-events-none"></div>
          
          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2 flex justify-between">
              <span>Hayal Gücü Girişi</span>
              <span className={prompt.length > 500 ? 'text-red-500' : ''}>{prompt.length}/1000</span>
            </label>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Örn: Siberpunk bir İstanbul sokağında parlayan neon tabelalar ve uçan araçlar, 8k ultra realistic..."
              className="w-full h-32 bg-black/40 border border-white/5 rounded-3xl p-5 text-sm focus:ring-2 focus:ring-cyan-500/50 outline-none resize-none text-slate-200 placeholder:text-slate-700 transition-all font-medium"
            />
          </div>
          
          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Görsel Boyutu (Aspect Ratio)</label>
            <div className="grid grid-cols-4 gap-3">
              {aspectRatios.map((ratio) => (
                <button
                  key={ratio.value}
                  onClick={() => setAspectRatio(ratio.value)}
                  className={`py-3 rounded-2xl text-[10px] font-black border transition-all ${
                    aspectRatio === ratio.value 
                      ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.1)]' 
                      : 'bg-black/20 border-white/5 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {ratio.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-5 bg-cyan-500/5 rounded-[2rem] border border-cyan-500/10">
            <div className="flex items-center gap-4">
              <span className={`text-3xl transition-transform duration-500 ${isArtistic ? 'rotate-12 scale-110' : ''}`}>✨</span>
              <div>
                <p className="text-[11px] font-black text-white uppercase tracking-wide">Artistik Mod (Pro)</p>
                <p className="text-[9px] text-slate-500 font-bold uppercase">Gelişmiş 1K Render</p>
              </div>
            </div>
            <button 
              onClick={() => setIsArtistic(!isArtistic)}
              className={`w-14 h-7 rounded-full transition-all relative p-1 ${isArtistic ? 'bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]' : 'bg-slate-800'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-all ${isArtistic ? 'translate-x-7' : 'translate-x-0'} shadow-md`}></div>
            </button>
          </div>

          {isArtistic && !hasUserKey && (
            <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-center animate-in fade-in slide-in-from-top-2">
              <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mb-3">Artistik mod için Kendi API Anahtarını (Paid Project) Kullanmalısın</p>
              <button 
                onClick={handleSelectKey} 
                className="text-[9px] font-black text-white bg-indigo-600 px-6 py-2 rounded-xl uppercase hover:bg-indigo-500 transition-all active:scale-95 shadow-lg"
              >
                ANAHTAR SEÇ / DEĞİŞTİR
              </button>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
              <p className="text-[10px] text-red-400 font-black text-center uppercase tracking-widest leading-relaxed">
                ⚠️ {error}
              </p>
              <a 
                href="https://ai.google.dev/gemini-api/docs/billing" 
                target="_blank" 
                className="block text-center text-[9px] text-indigo-400 underline mt-2 uppercase font-bold"
              >
                Faturalandırma Hakkında Bilgi
              </a>
            </div>
          )}

          <button 
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="w-full bg-gradient-to-r from-cyan-600 to-blue-700 hover:scale-[1.02] py-5 rounded-[2rem] font-black text-white shadow-xl shadow-cyan-900/20 disabled:opacity-50 transition-all active:scale-95 uppercase tracking-widest text-xs border border-white/5"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-3">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                VERİ SENTEZLENİYOR...
              </span>
            ) : isArtistic ? 'YILDIZ KULLAN VE PRO ÜRET' : 'STANDART ÜRETİM'}
          </button>
        </div>

        {result && (
          <div className="bg-[#0a0f1d] border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in duration-500 group">
            <div className="relative">
              <img src={result} alt="Zenon AI Art" className="w-full object-cover min-h-[300px] bg-black/50" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                 <button 
                  onClick={handleDownload}
                  className="bg-white text-black px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl"
                >
                  Cihaza İndir
                </button>
              </div>
            </div>
            <div className="p-6 flex justify-between items-center bg-[#0c1221] border-t border-white/5">
              <div>
                <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest block mb-1">Dosya Durumu</span>
                <span className="text-[11px] text-slate-300 font-bold">SYNTH_CORE_{Date.now().toString().slice(-6)}.PNG</span>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setResult(null);
                    setPrompt('');
                  }}
                  className="bg-white/5 hover:bg-white/10 text-slate-400 p-3 rounded-2xl transition-all"
                  title="Temizle"
                >
                  🗑️
                </button>
                <button 
                  onClick={handleDownload}
                  className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 p-3 rounded-2xl transition-all"
                  title="İndir"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
