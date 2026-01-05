
import React, { useState, useEffect } from 'react';

interface WelcomeScreenProps {
  onComplete: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onComplete }) => {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    setTimeout(() => setStage(1), 800);
    setTimeout(() => setStage(2), 2000);
    const tg = (window as any).Telegram?.WebApp;
    if (tg?.HapticFeedback) tg.HapticFeedback.impactOccurred('heavy');
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-[#020308] flex flex-col items-center justify-center p-8 overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-600/5 blur-[120px] rounded-full animate-pulse"></div>
      
      <div className={`relative transition-all duration-1000 transform ${stage >= 0 ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`}>
        <div className="absolute inset-0 bg-cyan-500/10 blur-3xl rounded-full"></div>
        <div className="relative w-72 h-72 md:w-96 md:h-96 rounded-[5rem] overflow-hidden border border-white/10 shadow-[0_0_100px_rgba(6,182,212,0.15)] group">
          <img 
            src="https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=1000&auto=format&fit=crop" // Alternatif yüksek kaliteli fütüristik robot görseli
            className="w-full h-full object-cover p-6 filter brightness-125 contrast-110 group-hover:scale-110 transition-transform duration-[5s]"
            alt="Zenon Mascot"
            style={{ backgroundColor: '#050810' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#020308] via-transparent to-transparent"></div>
          <div className="absolute bottom-10 left-0 right-0 text-center">
            <div className="inline-block px-4 py-1 bg-cyan-500/20 backdrop-blur-md rounded-full border border-cyan-500/30 text-[9px] font-black text-cyan-400 tracking-[0.2em] uppercase">Sinyal Stabil</div>
          </div>
        </div>
        <div className="absolute -inset-6 border-2 border-cyan-500/20 rounded-[6rem] animate-[spin_15s_linear_infinite]"></div>
      </div>

      <div className={`mt-14 text-center transition-all duration-1000 ${stage >= 1 ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <h1 className="text-5xl font-black text-white tracking-tighter mb-4 italic">
          ZENON <span className="text-cyan-400">CORE</span>
        </h1>
        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.5em] max-w-xs leading-loose">
          Yapay Zekanın Yeni Şafağı <br/> <span className="text-white/20">v3.8 Visionary</span>
        </p>
      </div>

      <div className={`mt-16 w-full max-w-xs transition-all duration-700 ${stage >= 2 ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
        <button 
          onClick={onComplete}
          className="w-full bg-cyan-600 text-white py-5 rounded-[2.5rem] font-black text-xs tracking-[0.3em] uppercase hover:bg-cyan-500 hover:shadow-[0_0_30px_rgba(6,182,212,0.3)] transition-all active:scale-95 group overflow-hidden relative"
        >
          <span className="relative z-10">Bağlantıyı Kur</span>
          <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform"></div>
        </button>
      </div>
    </div>
  );
};
