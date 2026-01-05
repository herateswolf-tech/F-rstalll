
import React from 'react';
import { AppView, ChatSession } from '../types';

interface SidebarProps {
  activeView: AppView;
  onViewChange: (view: AppView) => void;
  sessions: ChatSession[];
  activeSessionId: string;
  onSessionSelect: (id: string) => void;
  onNewChat: () => void;
  isAdmin: boolean;
  stars: number;
  xp: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeView, onViewChange, sessions, activeSessionId, onSessionSelect, onNewChat, isAdmin, stars, xp 
}) => {
  const navItems = [
    { id: 'chat', label: 'ZENON AI', icon: '🧠' },
    { id: 'twitter', label: 'X-CORE', icon: '𝕏' },
    { id: 'live', label: 'CANLI', icon: '🎙️' },
    { id: 'nexus', label: 'NEXUS', icon: '🛰️' },
    { id: 'images', label: 'SANAT', icon: '🎨' },
    { id: 'video', label: 'VİDEO', icon: '🎬' },
    { id: 'gallery', label: 'GALERİ', icon: '🖼️' },
    { id: 'dashboard', label: 'VERİLER', icon: '📈' },
  ];

  if (isAdmin) navItems.push({ id: 'settings', label: 'PANEL', icon: '⚙️' });

  const level = Math.floor(xp / 100) + 1;

  return (
    <div className="w-20 md:w-72 bg-[#050810]/98 backdrop-blur-3xl flex flex-col py-6 z-50 overflow-hidden">
      {/* Brand & User XP */}
      <div className="px-5 mb-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 bg-gradient-to-tr from-cyan-500 to-blue-700 rounded-[1.2rem] flex items-center justify-center text-3xl shadow-[0_0_30px_rgba(6,182,212,0.2)] border border-cyan-400/20">
            ⚡
          </div>
          <div className="hidden md:block">
            <h1 className="text-sm font-black tracking-[0.3em] text-white">ZENON AI</h1>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-[10px] text-cyan-400 font-black">LVL {level}</span>
              <div className="w-20 h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-500 shadow-[0_0_8px_cyan]" style={{ width: `${(xp % 100)}%` }}></div>
              </div>
            </div>
          </div>
        </div>
        
        <button 
          onClick={() => { onNewChat(); onViewChange('chat'); }}
          className="w-full bg-gradient-to-r from-cyan-600/20 to-transparent border border-cyan-500/30 p-4 rounded-2xl transition-all active:scale-95 group flex items-center justify-center md:justify-start gap-4 hover:from-cyan-600/30"
        >
          <span className="text-xl text-cyan-400 group-hover:rotate-180 transition-transform duration-500">◈</span>
          <span className="hidden md:block text-[10px] font-black tracking-[0.2em] text-cyan-100 uppercase">YENİ DÜNYA</span>
        </button>
      </div>

      {/* History */}
      <div className="flex-1 overflow-y-auto px-4 space-y-1 custom-scrollbar mb-8">
        <p className="hidden md:block px-2 text-[9px] font-black text-slate-600 uppercase tracking-[0.4em] mb-4">Veri Kayıtları</p>
        {sessions.map((s) => (
          <button
            key={s.id}
            onClick={() => { onSessionSelect(s.id); onViewChange('chat'); }}
            className={`w-full text-left p-3 rounded-xl transition-all relative ${
              activeSessionId === s.id && activeView === 'chat'
                ? 'bg-cyan-500/10 text-cyan-400' 
                : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-[10px] opacity-50">#</span>
              <span className="hidden md:block text-[11px] font-bold truncate">{s.title}</span>
            </div>
          </button>
        ))}
      </div>
      
      {/* Navigation */}
      <nav className="space-y-2 px-4 pb-6">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id as AppView)}
            className={`w-full flex items-center justify-center md:justify-start gap-5 px-4 py-4 rounded-2xl transition-all duration-300 ${
              activeView === item.id 
                ? 'bg-cyan-600/10 text-cyan-300 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]' 
                : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <span className="text-2xl">{item.icon}</span>
            <span className="hidden md:block text-[11px] font-black tracking-[0.2em] uppercase">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="px-4">
        <div className="bg-[#0a0f1d] border border-white/5 p-5 rounded-[2rem] flex items-center justify-center md:justify-start gap-4">
          <div className="w-10 h-10 bg-yellow-500/10 rounded-full flex items-center justify-center text-xl animate-pulse">✨</div>
          <div className="hidden md:block">
            <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Enerji Kapasitesi</p>
            <p className="text-xl font-black text-white">{stars}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
