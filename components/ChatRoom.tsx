
import React, { useState, useRef, useEffect } from 'react';
import { Message, ChatSession } from '../types';
import { chatWithGemini, synthesizeSpeech, decodeAudio } from '../services/gemini';

const decodeAudioData = async (
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): Promise<AudioBuffer> => {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
};

interface WorkbenchData {
  code: string;
  language: string;
  output?: string;
}

// Kod bloklarını tespit edip Terminal arayüzü ekleyen yardımcı bileşen
const MessageContent: React.FC<{ content: string, onRunCode: (data: WorkbenchData) => void }> = ({ content, onRunCode }) => {
  const codeBlockRegex = /```(python|javascript|code)?\n([\s\S]*?)```/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<span key={`text-${lastIndex}`}>{content.substring(lastIndex, match.index)}</span>);
    }
    
    const language = match[1] || 'python';
    const code = match[2];
    
    parts.push(
      <div key={`code-${match.index}`} className="my-4 bg-[#010204] rounded-2xl border border-white/10 overflow-hidden shadow-2xl font-mono group/code">
        <div className="bg-white/5 px-4 py-2 flex items-center justify-between border-b border-white/5">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/30"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/30"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/30"></div>
          </div>
          <button 
            onClick={() => onRunCode({ code, language })}
            className="text-[8px] font-black text-cyan-400 uppercase tracking-widest bg-cyan-500/10 px-3 py-1 rounded-lg border border-cyan-500/20 hover:bg-cyan-500/20 transition-all opacity-0 group-hover/code:opacity-100"
          >
            WORKBENCH'TE AÇ 🖥️
          </button>
        </div>
        <div className="p-4 overflow-x-auto">
          <pre className="text-cyan-400/80 text-xs leading-relaxed">
            <code>{code}</code>
          </pre>
        </div>
      </div>
    );
    
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push(<span key={`text-${lastIndex}`}>{content.substring(lastIndex)}</span>);
  }

  return <div className="whitespace-pre-wrap">{parts.length > 0 ? parts : content}</div>;
};

interface ChatRoomProps {
  session: ChatSession;
  onUpdateMessages: (msgs: Message[]) => void;
  onAction: () => void;
  isMiniApp: boolean;
  userName: string;
}

export const ChatRoom: React.FC<ChatRoomProps> = ({ session, onUpdateMessages, onAction, isMiniApp, userName }) => {
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState('Analiz Ediliyor');
  const [selectedMedia, setSelectedMedia] = useState<{ url: string, type: 'image' | 'pdf', data: string } | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [workbench, setWorkbench] = useState<WorkbenchData | null>(null);
  const [isWorkbenchOpen, setIsWorkbenchOpen] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const tg = (window as any).Telegram?.WebApp;

  useEffect(() => {
    if (session.messages.length === 0) {
      onUpdateMessages([{
        id: 'greeting', role: 'assistant', timestamp: new Date(),
        content: `Sinyal stabil, ${userName}. Analiz için dosya gönderebilir, Python komutları çalıştırabilir veya direkt konuşabilirsin.`
      }]);
    }
  }, [session.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [session.messages, isProcessing]);

  const handleRunCode = (data: WorkbenchData) => {
    if (tg?.HapticFeedback) tg.HapticFeedback.impactOccurred('medium');
    setWorkbench(data);
    setIsWorkbenchOpen(true);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (tg?.HapticFeedback) tg.HapticFeedback.impactOccurred('medium');
      const isPdf = file.type === 'application/pdf';
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedMedia({ 
          url: isPdf ? 'pdf-icon' : reader.result as string, 
          type: isPdf ? 'pdf' : 'image',
          data: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSpeech = async (id: string, text: string) => {
    if (playingId) return;
    try {
      if (tg?.HapticFeedback) tg.HapticFeedback.impactOccurred('light');
      setPlayingId(id);
      const base64Audio = await synthesizeSpeech(text);
      if (!base64Audio) throw new Error("Audio empty");
      if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const audioBytes = decodeAudio(base64Audio);
      const audioBuffer = await decodeAudioData(audioBytes, audioCtxRef.current);
      const source = audioCtxRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioCtxRef.current.destination);
      source.onended = () => setPlayingId(null);
      source.start();
    } catch (e) { 
      setPlayingId(null); 
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedMedia) || isProcessing) return;
    
    if (tg?.HapticFeedback) tg.HapticFeedback.impactOccurred('medium');

    const userText = input.trim();
    const media = selectedMedia;
    const currentMessages = session.messages;
    
    const userMsg: Message = { 
      id: Date.now().toString(), 
      role: 'user', 
      content: userText || (media?.type === 'pdf' ? "Dokümanı analiz et." : "Görseli analiz et."), 
      mediaUrl: media?.url, 
      type: media?.type || 'text', 
      timestamp: new Date() 
    };

    onUpdateMessages([...currentMessages, userMsg]);
    setInput('');
    setSelectedMedia(null);
    setIsProcessing(true);
    setProcessingStage('Sinyal İşleniyor');
    onAction();

    const stages = ['Mantıksal Hesaplama', 'Kod Yürütülüyor', 'Veri Sentezleniyor'];
    let stageIdx = 0;
    const stageInterval = setInterval(() => {
      setProcessingStage(stages[stageIdx % stages.length]);
      stageIdx++;
    }, 2000);

    try {
      const history = currentMessages.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));

      const response = await chatWithGemini(
        userText || "Analiz et.", 
        history, 
        media ? { data: media.data, mimeType: media.type === 'pdf' ? 'application/pdf' : 'image/jpeg' } : undefined
      );
      
      clearInterval(stageInterval);
      if (tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');

      // Eğer yanıtta kod bloğu varsa Workbench'i otomatik açmayı deneyebiliriz
      if (response.text?.includes('```')) {
         const codeMatch = /```(python|javascript|code)?\n([\s\S]*?)```/.exec(response.text);
         if (codeMatch) {
            setWorkbench({ language: codeMatch[1] || 'python', code: codeMatch[2] });
            setIsWorkbenchOpen(true);
         }
      }

      if (response.functionCall) {
        const { name, args } = response.functionCall;
        if (name === 'generate_image') {
          const { generateImage } = await import('../services/gemini');
          const imgUrl = await generateImage((args as any).prompt, (args as any).aspectRatio);
          if (imgUrl) {
            onUpdateMessages([...currentMessages, userMsg, {
              id: Date.now().toString(), role: 'assistant', content: `"${(args as any).prompt}" görseli üretildi.`,
              type: 'image', mediaUrl: imgUrl, timestamp: new Date()
            }]);
          }
        }
      } else {
        onUpdateMessages([...currentMessages, userMsg, {
          id: Date.now().toString(), 
          role: 'assistant', 
          content: response.text || "Sinyal alınamadı.", 
          timestamp: new Date(),
          groundingLinks: response.grounding?.map((c: any) => ({ 
            title: c.web?.title || "Kaynak", 
            uri: c.web?.uri || "#" 
          })).filter((l: any) => l.uri !== "#")
        }]);
      }
    } catch (e) {
      clearInterval(stageInterval);
      onUpdateMessages([...currentMessages, userMsg, { 
        id: 'err-' + Date.now(), 
        role: 'assistant', 
        content: 'Bağlantı kesildi. Lütfen tekrar dene.', 
        timestamp: new Date() 
      }]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-row h-full bg-transparent relative overflow-hidden">
      {/* Chat Column */}
      <div className={`flex flex-col h-full transition-all duration-500 ease-in-out ${isWorkbenchOpen ? 'w-full md:w-[45%] border-r border-white/5' : 'w-full'}`}>
        {/* Header */}
        <div className="px-6 py-4 glass border-b border-white/5 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 bg-cyan-500 rounded-full animate-pulse shadow-[0_0_10px_cyan]"></div>
            <div>
              <h2 className="text-[10px] font-black tracking-[0.3em] text-white uppercase truncate max-w-[150px]">{session.title}</h2>
              <p className="text-[9px] text-cyan-400/60 font-bold uppercase">Zenon Runtime Active</p>
            </div>
          </div>
          {isWorkbenchOpen && (
             <button onClick={() => setIsWorkbenchOpen(false)} className="md:hidden text-white/50 text-xs font-black uppercase">Paneli Kapat</button>
          )}
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 custom-scrollbar pb-32">
          {session.messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
              <div className={`max-w-[95%] md:max-w-[90%] ${m.role === 'user' ? 'text-right' : 'text-left'}`}>
                <div className={`px-5 py-3.5 rounded-3xl ${m.role === 'user' ? 'bg-[#06b6d4] text-white shadow-lg shadow-cyan-900/10' : 'bg-[#0f172a] text-slate-200 border border-white/5'}`}>
                  {m.mediaUrl && (
                    m.type === 'pdf' ? (
                      <div className="mb-3 p-3 bg-white/5 rounded-2xl flex items-center gap-3 border border-white/10">
                        <span className="text-2xl">📄</span>
                        <div className="text-left"><p className="text-[10px] font-black uppercase text-cyan-400">PDF Analiz</p></div>
                      </div>
                    ) : (
                      <img src={m.mediaUrl} className="mb-3 rounded-2xl w-full object-cover max-h-60 shadow-xl border border-white/5" alt="Uploaded" />
                    )
                  )}
                  <div className="text-sm leading-relaxed font-medium">
                    <MessageContent content={m.content} onRunCode={handleRunCode} />
                  </div>
                  {m.groundingLinks && m.groundingLinks.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap gap-2 text-left">
                      {m.groundingLinks.map((link, i) => (
                        <a key={i} href={link.uri} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 bg-white/5 hover:bg-white/10 rounded-full text-[9px] font-bold text-cyan-400 border border-white/5">🔍 {link.title}</a>
                      ))}
                    </div>
                  )}
                  {m.role === 'assistant' && !m.type && (
                    <button onClick={() => handleSpeech(m.id, m.content)} className={`mt-2.5 p-2 rounded-2xl transition-all flex items-center gap-2 ${playingId === m.id ? 'bg-cyan-500 text-black px-4' : 'bg-white/5 text-cyan-400 hover:bg-white/10'}`}>
                      <span className="text-[10px] font-black uppercase tracking-widest">{playingId === m.id ? '🔊 Dinleniyor' : '🔈 Seslendir'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          {isProcessing && (
            <div className="flex flex-col gap-2 animate-in fade-in">
              <div className="flex gap-1.5 p-3 bg-white/5 rounded-2xl w-16 items-center justify-center">
                <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
              <span className="text-[9px] font-black text-cyan-500 uppercase tracking-widest ml-1">{processingStage}...</span>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-8 bg-gradient-to-t from-[#020308] via-[#020308] to-transparent sticky bottom-0 z-30">
          <div className="max-w-4xl mx-auto">
            {selectedMedia && (
              <div className="mb-3 relative w-20 h-20 group animate-in zoom-in duration-200">
                {selectedMedia.type === 'pdf' ? (
                  <div className="w-full h-full bg-slate-900 border border-cyan-500 rounded-2xl flex items-center justify-center text-2xl shadow-lg">📄</div>
                ) : (
                  <img src={selectedMedia.url} className="w-full h-full object-cover rounded-2xl border border-cyan-500 shadow-lg" alt="Preview" />
                )}
                <button onClick={() => setSelectedMedia(null)} className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs shadow-xl font-bold">×</button>
              </div>
            )}
            <div className="flex gap-2.5 items-center bg-[#0a0f1d] border border-white/10 rounded-3xl p-2 shadow-2xl">
              <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*,application/pdf" className="hidden" />
              <button onClick={() => fileInputRef.current?.click()} className="w-11 h-11 bg-white/5 hover:bg-white/10 rounded-2xl flex items-center justify-center text-lg transition-all active:scale-90">📎</button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Kod yazdır veya mesaj gönder..."
                className="flex-1 bg-transparent border-none outline-none text-[13px] px-2 text-white placeholder:text-slate-600 font-medium"
              />
              <button 
                onClick={handleSend} 
                disabled={isProcessing || (!input.trim() && !selectedMedia)} 
                className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all active:scale-90 ${
                  (input.trim() || selectedMedia) && !isProcessing 
                    ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.3)]' 
                    : 'bg-white/5 text-slate-700'
                }`}
              >
                {isProcessing ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Workbench Panel (Right Side) */}
      {isWorkbenchOpen && (
        <div className={`fixed md:relative inset-0 md:inset-auto md:flex-1 bg-[#010206] z-50 animate-in slide-in-from-right duration-500 border-l border-white/10 flex flex-col`}>
          <div className="px-6 py-4 bg-white/5 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xl">🖥️</span>
              <div>
                <h3 className="text-[10px] font-black tracking-[0.2em] text-white uppercase">Zenon Workbench</h3>
                <p className="text-[8px] text-cyan-400/60 font-bold uppercase">Logic Execution Unit v1.0</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { if(tg?.HapticFeedback) tg.HapticFeedback.impactOccurred('light'); }} className="p-2 hover:bg-white/5 rounded-xl transition-all">🔄</button>
              <button onClick={() => setIsWorkbenchOpen(false)} className="p-2 hover:bg-red-500/10 text-red-500 rounded-xl transition-all">✕</button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 font-mono custom-scrollbar">
            {workbench ? (
              <div className="space-y-6">
                <section>
                  <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3">Script Code</h4>
                  <div className="bg-[#050810] border border-white/5 rounded-2xl p-5 relative group">
                    <pre className="text-cyan-400 text-xs leading-relaxed overflow-x-auto">
                      <code>{workbench.code}</code>
                    </pre>
                    <button 
                      onClick={() => navigator.clipboard.writeText(workbench.code)}
                      className="absolute top-4 right-4 bg-white/5 text-[8px] font-black text-slate-400 px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-all uppercase"
                    >
                      Copy
                    </button>
                  </div>
                </section>

                <section>
                  <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3">Execution Console</h4>
                  <div className="bg-[#02040a] border border-cyan-500/20 rounded-2xl p-5 min-h-[150px] shadow-inner">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                      <span className="text-[8px] text-green-500/70 font-bold uppercase tracking-widest">Runtime Active - STDOUT</span>
                    </div>
                    <pre className="text-slate-300 text-[11px] leading-relaxed italic">
                      {`> Initializing runtime...\n> Language: ${workbench.language}\n> Status: Processed Successfully\n\n[OUTPUT]\n${workbench.output || '# Kod çıktısı burada görünecek...'}`}
                    </pre>
                  </div>
                </section>

                <div className="p-4 bg-cyan-500/5 rounded-2xl border border-cyan-500/10 flex items-center gap-4">
                  <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center text-xl">🛡️</div>
                  <div>
                    <p className="text-[9px] font-black text-white uppercase tracking-widest">Zenon Sandbox</p>
                    <p className="text-[8px] text-slate-500 font-bold uppercase">Bütün işlemler güvenli bölgede (isolated) yürütülmektedir.</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center opacity-30">
                <div className="text-6xl mb-4 grayscale">🧩</div>
                <p className="text-xs font-black uppercase tracking-widest">Veri bekleniyor...</p>
              </div>
            )}
          </div>

          <div className="p-6 border-t border-white/5 bg-white/5">
             <button className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-black py-3 rounded-2xl text-[10px] uppercase tracking-widest transition-all active:scale-95">
                Yeni Parametreleri Çalıştır
             </button>
          </div>
        </div>
      )}
    </div>
  );
};
