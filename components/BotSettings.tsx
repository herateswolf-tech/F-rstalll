
import React, { useState, useEffect } from 'react';

interface BotSettingsProps {
  onSave: (token: string) => void;
  initialToken: string;
}

export const BotSettings: React.FC<BotSettingsProps> = ({ onSave, initialToken }) => {
  const [token, setToken] = useState(initialToken);
  const [theme, setTheme] = useState(localStorage.getItem('zenon_theme') || 'cyan');
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => {
    checkApiKey();
    applyTheme(theme);
  }, []);

  const checkApiKey = async () => {
    if ((window as any).aistudio) {
      const has = await (window as any).aistudio.hasSelectedApiKey();
      setHasApiKey(has);
    }
  };

  const applyTheme = (t: string) => {
    setTheme(t);
    localStorage.setItem('zenon_theme', t);
    // Gerçek bir uygulamada burada document.documentElement.style set edilirdi.
  };

  return (
    <div className="flex flex-col items-center h-full p-6 bg-slate-950 overflow-y-auto custom-scrollbar">
      <div className="max-w-md w-full space-y-8 pb-12">
        
        <div className="bg-slate-900 p-8 rounded-[3rem] border border-white/5 shadow-2xl">
          <h2 className="text-xl font-black mb-6 flex items-center gap-2 text-white">
            🎨 Tema Kişiselleştirme
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'cyan', label: 'NEON CYAN', color: 'bg-cyan-500' },
              { id: 'pink', label: 'CYBER PINK', color: 'bg-pink-500' },
              { id: 'emerald', label: 'EMERALD', color: 'bg-emerald-500' }
            ].map(t => (
              <button 
                key={t.id}
                onClick={() => applyTheme(t.id)}
                className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${theme === t.id ? 'border-white/20 bg-white/5 shadow-xl' : 'border-transparent hover:bg-white/5 opacity-50'}`}
              >
                <div className={`w-8 h-8 rounded-full ${t.color} shadow-lg shadow-current/20`}></div>
                <span className="text-[9px] font-black text-white">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-indigo-950/30 p-8 rounded-[3rem] border border-indigo-500/20 shadow-2xl relative overflow-hidden group">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-indigo-300">🎬 Video Engine v4.0</h2>
          <p className="text-xs text-slate-400 mb-6 leading-relaxed">Video ve yüksek kaliteli görsel sentezi için API anahtarı gereklidir.</p>
          <button
            onClick={async () => { if ((window as any).aistudio) { await (window as any).aistudio.openSelectKey(); setHasApiKey(true); } }}
            className={`w-full py-4 rounded-xl font-black text-xs tracking-widest transition-all ${hasApiKey ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg active:scale-95'}`}
          >
            {hasApiKey ? '✅ API ANAHTARI AKTİF' : '🔑 ANAHTAR SEÇ'}
          </button>
        </div>

        <div className="bg-slate-900/50 p-8 rounded-[3rem] border border-white/5 text-center">
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-4">Oturum Bilgileri</p>
          <div className="flex justify-around">
            <div><p className="text-xl font-black text-white">4.0</p><p className="text-[9px] text-slate-500 font-bold">VERSİYON</p></div>
            <div><p className="text-xl font-black text-white">OK</p><p className="text-[9px] text-slate-500 font-bold">STATUS</p></div>
          </div>
        </div>
      </div>
    </div>
  );
};
