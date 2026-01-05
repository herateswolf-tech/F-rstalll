
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { encodeAudio, decodeAudio } from '../services/gemini';

export const ZenonLive: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState('Başlatılmaya hazır');
  const [analyserData, setAnalyserData] = useState<number[]>(new Array(20).fill(5));
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef(new Set<AudioBufferSourceNode>());

  const startSession = async () => {
    try {
      setStatus('Bağlantı kuruluyor...');
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          },
          systemInstruction: 'Sen Zenon Core sesli asistanısın. Akıcı, doğal ve yardımsever bir Türkçeyle konuş.'
        },
        callbacks: {
          onopen: () => {
            setStatus('Zenon Sinyali Aktif');
            setIsActive(true);
            
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encodeAudio(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              sessionPromise.then(s => s.sendRealtimeInput({ media: pcmBlob }));
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            const base64Audio = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              const bytes = decodeAudio(base64Audio);
              const dataInt16 = new Int16Array(bytes.buffer);
              const buffer = outputCtx.createBuffer(1, dataInt16.length, 24000);
              const channelData = buffer.getChannelData(0);
              for (let i = 0; i < dataInt16.length; i++) {
                channelData[i] = dataInt16[i] / 32768.0;
              }
              
              const source = outputCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(outputCtx.destination);
              
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }

            if (msg.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onclose: () => {
            setIsActive(false);
            setStatus('Bağlantı Kesildi');
          },
          onerror: (e) => {
            console.error("Live Error:", e);
            setStatus('Sinyal Hatası');
          }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setStatus('Mikrofon Erişimi Gerekli');
    }
  };

  const stopSession = () => {
    if (sessionRef.current) sessionRef.current.close();
    setIsActive(false);
    setStatus('Bağlantı Sonlandırıldı');
  };

  // Orb animation effect
  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => {
      setAnalyserData(new Array(20).fill(0).map(() => Math.random() * 40 + 10));
    }, 100);
    return () => clearInterval(interval);
  }, [isActive]);

  return (
    <div className="flex flex-col items-center justify-center h-full bg-[#020308] p-8 overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-600/10 blur-[120px] rounded-full"></div>
      
      <div className="relative mb-16">
        <div className={`w-64 h-64 rounded-full border-2 transition-all duration-700 flex items-center justify-center ${isActive ? 'border-cyan-500 shadow-[0_0_80px_rgba(6,182,212,0.4)] scale-110' : 'border-white/10'}`}>
          <div className={`w-48 h-48 rounded-full bg-gradient-to-br from-cyan-600 to-blue-900 transition-all duration-1000 ${isActive ? 'animate-pulse scale-90' : 'opacity-20'}`}></div>
          
          {isActive && (
            <div className="absolute inset-0 flex items-center justify-center gap-1.5">
              {analyserData.map((h, i) => (
                <div key={i} className="w-1 bg-white/40 rounded-full transition-all duration-150" style={{ height: `${h}%` }}></div>
              ))}
            </div>
          )}
        </div>
        <div className={`absolute -inset-10 border border-cyan-500/20 rounded-full ${isActive ? 'animate-spin' : 'opacity-0'}`} style={{ animationDuration: '8s' }}></div>
      </div>

      <div className="text-center z-10">
        <h2 className="text-3xl font-black text-white tracking-tighter mb-2 uppercase italic">Zenon <span className="text-cyan-400">Live</span></h2>
        <p className="text-slate-500 text-[10px] font-black tracking-[0.4em] uppercase mb-12">{status}</p>
        
        <button 
          onClick={isActive ? stopSession : startSession}
          className={`px-12 py-5 rounded-[2.5rem] font-black text-xs tracking-[0.3em] uppercase transition-all active:scale-95 ${isActive ? 'bg-red-500 text-white shadow-[0_0_30px_rgba(239,68,68,0.3)]' : 'bg-cyan-600 text-white shadow-[0_0_30px_rgba(6,182,212,0.3)]'}`}
        >
          {isActive ? 'OTURUMU KAPAT' : 'SESLİ BAĞLANTI KUR'}
        </button>
      </div>

      <p className="mt-12 text-slate-700 text-[9px] font-bold uppercase tracking-widest max-w-xs text-center">
        Düşük gecikmeli gerçek zamanlı sesli iletişim protokolü v3.9
      </p>
    </div>
  );
};
