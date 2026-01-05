
import React, { useState, useEffect } from 'react';
import { GlobalSignal } from '../types';

export const GlobalNexus: React.FC<{ userName: string }> = ({ userName }) => {
  const [signals, setSignals] = useState<GlobalSignal[]>([]);
  const [galleryItems, setGalleryItems] = useState<any[]>([]);
  const [onlineCount, setOnlineCount] = useState(342);
  const [latency, setLatency] = useState(42);

  const mockActions = ["görsel sentezledi", "PDF analiz etti", "enerji yükseltti", "sinematik video oluşturdu"];
  const mockUsers = ["Volkan", "Cyber_Ninja", "Defne", "IronMind", "PixelArtisan", "Nova"];
  const mockGallery = [
    { url: "https://images.unsplash.com/photo-1614728263952-84ea256f9679?q=80&w=500", prompt: "Siberpunk Mars Kolonisi" },
    { url: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=500", prompt: "Neon Orman Ruhu" },
    { url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=500", prompt: "Kuantum Veri Akışı" },
    { url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=500", prompt: "Minimalist Gelecek" }
  ];

  useEffect(() => {
    const initial = Array.from({ length: 8 }).map((_, i) => ({
      id: Math.random().toString(36),
      user: mockUsers[Math.floor(Math.random() * mockUsers.length)],
      action: mockActions[Math.floor(Math.random() * mockActions.length)],
      timestamp: new Date(Date.now() - i * 60000)
    }));
    setSignals(initial);
    setGalleryItems(mockGallery);

    const interval = setInterval(() => {
      const newSignal: GlobalSignal = {
        id: Math.random().toString(36),
        user: mockUsers[Math.floor(Math.random() * mockUsers.length)],
        action: mockActions[Math.floor(Math.random() * mockActions.length)],
        timestamp: new Date()
      };
      setSignals(prev => [newSignal, ...prev.slice(0, 15)]);
      setOnlineCount(p => p + (Math.random() > 0.5 ? 1 : -1));
      setLatency(35 + Math.floor(Math.random() * 20));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col h-full bg-[#010206] p-6 overflow-y-auto custom-scrollbar">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <div className="bg-white/5 border border-white/10 p-5 rounded-3xl backdrop-blur-xl">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Evrensel Bağlantı</p>
          <div className="flex items-center gap-3"><div className="w-2 h-2 bg-green-500 rounded-full animate-ping"></div><span className="text-2xl font-black text-white">{onlineCount}</span><span className="text-[10px] text-green-500 font-bold uppercase">Aktif</span></div>
        </div>
        <div className="bg-white/5 border border-white/10 p-5 rounded-3xl backdrop-blur-xl">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Ağ Gecikmesi</p>
          <div className="flex items-center gap-3"><span className="text-2xl font-black text-cyan-400">{latency}ms</span><span className="text-[10px] text-cyan-500 font-bold italic">STABİL</span></div>
        </div>
        <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/20 p-5 rounded-3xl backdrop-blur-xl flex justify-between items-center">
          <div><p className="text-[9px] font-black text-white/50 uppercase tracking-widest mb-1">Core Versiyon</p><span className="text-2xl font-black text-white">4.0.0</span></div>
          <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center text-xl">🚀</div>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row gap-8">
        <div className="flex-1 space-y-8">
          <section>
            <h3 className="text-xs font-black text-white mb-6 uppercase tracking-[0.3em] flex items-center gap-3">
              <span className="w-2 h-2 bg-cyan-500 rounded-full"></span> Keşfet: Global Galeri
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {galleryItems.map((item, i) => (
                <div key={i} className="group relative aspect-video rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                  <img src={item.url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                    <p className="text-[10px] font-black text-cyan-400 uppercase tracking-widest mb-1">Sentezleme Komutu</p>
                    <p className="text-[11px] text-white font-bold italic truncate">{item.prompt}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white/5 border border-white/10 rounded-[2.5rem] p-6">
            <h3 className="text-xs font-black text-white mb-6 uppercase tracking-[0.3em] flex items-center gap-3">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span> Canlı Sinyal Akışı
            </h3>
            <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
              {signals.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-transparent hover:border-white/10 transition-all animate-in slide-in-from-left-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-800 rounded-full border border-white/10 flex items-center justify-center text-[10px] font-bold">{s.user.charAt(0)}</div>
                    <div><span className="text-xs font-black text-white mr-2">{s.user}</span><span className="text-[10px] text-slate-400 font-medium">{s.action}</span></div>
                  </div>
                  <span className="text-[9px] text-slate-600 font-bold uppercase">{s.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="w-full md:w-80 space-y-6">
          <div className="bg-gradient-to-br from-cyan-600 to-blue-800 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
            <h4 className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em] mb-4">Günün Kolektif Görevi</h4>
            <p className="text-sm font-bold text-white mb-6 leading-relaxed">"Multimodal güçleri kullanarak karmaşık raporları özetle!"</p>
            <div className="flex items-center justify-between bg-black/20 p-3 rounded-2xl">
              <span className="text-[10px] font-bold text-white/80">İlerleme: %82</span>
              <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-white" style={{ width: '82%' }}></div></div>
            </div>
          </div>
          <div className="bg-white/5 border border-white/10 p-6 rounded-[2.5rem]">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Top 3 Core Kullanıcı</h4>
            <div className="space-y-4">
              {[{ name: 'Cyber_Ninja', xp: 4850, color: 'text-yellow-400' }, { name: 'Volkan', xp: 3420, color: 'text-slate-300' }, { name: 'Defne', xp: 2900, color: 'text-orange-400' }].map((u, i) => (
                <div key={i} className="flex items-center justify-between bg-black/20 p-3 rounded-2xl border border-white/5">
                  <div className="flex items-center gap-3"><span className={`font-black ${u.color}`}>#{i+1}</span><span className="text-[11px] font-bold text-slate-200">{u.name}</span></div>
                  <span className="text-[9px] font-black text-cyan-400">{u.xp} XP</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
