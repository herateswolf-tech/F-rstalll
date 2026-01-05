
import React from 'react';
import { Message } from '../types';

interface BotLogsProps {
  logs: Message[];
  isBotActive: boolean;
  onToggle: () => void;
}

export const BotLogs: React.FC<BotLogsProps> = ({ logs, isBotActive, onToggle }) => {
  return (
    <div className="flex flex-col h-full bg-slate-950 font-mono">
      <header className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${isBotActive ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
          <div>
            <h2 className="font-bold text-xs tracking-widest uppercase text-slate-200">Telegram Gateway (Live)</h2>
            <p className="text-[10px] text-slate-500">ID: 8043658608 | Gemini Flash-3</p>
          </div>
        </div>
        <button 
          onClick={onToggle}
          className={`px-5 py-1.5 rounded-lg text-[10px] font-black transition-all ${
            isBotActive ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-green-500/20 text-green-500 hover:bg-green-500/30'
          } border ${isBotActive ? 'border-red-500/30' : 'border-green-500/30'}`}
        >
          {isBotActive ? 'BOTU DURDUR' : 'BOTU BAŞLAT'}
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar bg-[radial-gradient(circle_at_center,_#0f172a_0%,_#020617_100%)]">
        {logs.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full opacity-30">
            <div className="w-12 h-12 border-2 border-slate-700 border-t-blue-500 rounded-full animate-spin mb-4"></div>
            <p className="text-sm text-white">Telegram verileri bekleniyor...</p>
          </div>
        )}
        {logs.map((log) => (
          <div key={log.id} className="text-xs group hover:bg-white/5 p-2 rounded-lg transition-colors border-l-2 border-slate-800 hover:border-blue-500">
            <div className="flex items-start">
              <span className="text-slate-600 mr-2 font-light shrink-0">[{log.timestamp.toLocaleTimeString()}]</span>
              <span className={`font-black mr-2 px-1.5 py-0.5 rounded text-[10px] shrink-0 ${
                log.role === 'user' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
              }`}>
                {log.role === 'user' ? 'IN' : 'OUT'}
              </span>
              <div className="flex flex-col gap-2 overflow-hidden">
                <span className="text-slate-300 leading-relaxed break-words">{log.content}</span>
                
                {log.type === 'image' && log.mediaUrl && (
                  <div className="mt-1 rounded-lg overflow-hidden border border-slate-800 w-48 shadow-lg">
                    <img src={log.mediaUrl} alt="Sent" className="w-full h-auto object-cover" />
                  </div>
                )}

                {log.type === 'video' && log.mediaUrl && (
                  <div className="mt-1 rounded-lg overflow-hidden border border-slate-800 w-64 shadow-lg bg-black">
                    <video src={log.mediaUrl} className="w-full" controls muted />
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-slate-900/50 border-t border-slate-800 text-[10px] text-slate-500 flex justify-between font-bold">
        <div className="flex gap-4">
          <span className="flex items-center gap-1"><span className="w-1 h-1 bg-blue-500 rounded-full"></span> POLLING: OK</span>
          <span className="flex items-center gap-1"><span className="w-1 h-1 bg-green-500 rounded-full"></span> SERVER: api.telegram.org</span>
        </div>
        <span className="text-blue-500/50">8043658608:SECURE_LINK</span>
      </div>
    </div>
  );
};
