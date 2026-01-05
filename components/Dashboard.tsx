
import React from 'react';
import { UserStats } from '../types';

export const Dashboard: React.FC<{ stats: UserStats }> = ({ stats }) => {
  const cards = [
    { label: 'Core İletişim', value: stats.messagesSent, color: 'text-cyan-400', bg: 'bg-cyan-500/5', icon: '📡' },
    { label: 'Sanat Vizyonu', value: stats.imagesGenerated, color: 'text-indigo-400', bg: 'bg-indigo-500/5', icon: '💎' },
    { label: 'Tüketilen Enerji', value: stats.starsUsed, color: 'text-yellow-400', bg: 'bg-yellow-500/5', icon: '⚡' },
    { label: 'Kalan Yıldız', value: stats.currentStars, color: 'text-white', bg: 'bg-white/5', icon: '💰' },
  ];

  return (
    <div className="p-10 bg-[#02040a] h-full overflow-y-auto custom-scrollbar">
      <div className="max-w-4xl mx-auto">
        <header className="mb-12">
          <h2 className="text-3xl font-black tracking-tight text-white mb-2 uppercase">Core Veri Merkezi</h2>
          <p className="text-slate-500 text-sm font-medium">Aetheris ile olan tüm etkileşimlerin bu çekirdekte saklanır.</p>
        </header>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {cards.map((card, i) => (
            <div key={i} className={`p-8 rounded-[2.5rem] border border-white/5 ${card.bg} flex items-center justify-between shadow-2xl group hover:border-white/20 transition-all`}>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">{card.label}</p>
                <p className={`text-5xl font-black ${card.color}`}>{card.value}</p>
              </div>
              <span className="text-5xl opacity-40 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500">{card.icon}</span>
            </div>
          ))}
        </div>

        <div className="p-10 bg-white/5 rounded-[3rem] border border-white/5 relative overflow-hidden group">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-yellow-500/10 blur-[80px] rounded-full"></div>
          <h3 className="text-xl font-bold mb-4 text-white">Yıldız Havuzunu Genişlet</h3>
          <p className="text-sm text-slate-400 leading-relaxed mb-8 max-w-md font-medium">
            Gelişmiş görsel algoritmaları ve yüksek çözünürlüklü video sentezi için daha fazla Yıldız'a ihtiyacın olabilir. 
            Botumuza destek olarak Core kapasiteni anında artırabilirsin.
          </p>
          <button className="w-full bg-white hover:bg-slate-200 py-5 rounded-[2rem] font-black text-black shadow-xl active:scale-95 transition-all uppercase tracking-widest text-xs">
            YILDIZ SATIN AL / DESTEK OL
          </button>
        </div>
      </div>
    </div>
  );
};
