
import React, { useState, useEffect } from 'react';
import { AppView, Message, UserStats, ChatSession, ImageCreation } from './types';
import { Sidebar } from './components/Sidebar';
import { ChatRoom } from './components/ChatRoom';
import { ImageGen } from './components/ImageGen';
import { ImageGallery } from './components/ImageGallery';
import { VideoGen } from './components/VideoGen';
import { GlobalNexus } from './components/GlobalNexus';
import { Dashboard } from './components/Dashboard';
import { BotSettings } from './components/BotSettings';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ZenonLive } from './components/ZenonLive';
import { TwitterManager } from './components/TwitterManager';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>('chat');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [imageHistory, setImageHistory] = useState<ImageCreation[]>(() => {
    const saved = localStorage.getItem('zenon_image_history_v1');
    return saved ? JSON.parse(saved).map((i: any) => ({ ...i, timestamp: new Date(i.timestamp) })) : [];
  });
  
  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    return !localStorage.getItem('zenon_onboarded_v3');
  });
  
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('zenon_stats_v1');
    return saved ? JSON.parse(saved) : {
      messagesSent: 0,
      imagesGenerated: 0,
      starsUsed: 0,
      currentStars: 25,
      xp: 0
    };
  });

  const tg = (window as any).Telegram?.WebApp;

  useEffect(() => {
    if (tg) {
      tg.ready();
      tg.expand();
      tg.enableClosingConfirmation();
      if (tg.headerColor) tg.setHeaderColor('#020308');
      if (tg.backgroundColor) tg.setBackgroundColor('#020308');
      setCurrentUser(tg.initDataUnsafe?.user);
    }
    
    const savedSessions = localStorage.getItem('zenon_sessions_v1');
    if (savedSessions) {
      const parsed = JSON.parse(savedSessions);
      setSessions(parsed);
      if (parsed.length > 0) setActiveSessionId(parsed[0].id);
      else createNewSession();
    } else {
      createNewSession();
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('zenon_sessions_v1', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('zenon_stats_v1', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('zenon_image_history_v1', JSON.stringify(imageHistory));
  }, [imageHistory]);

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: `Zenon - ${new Date().toLocaleDateString('tr-TR')}`,
      messages: [],
      lastInteraction: new Date()
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  };

  const updateSessionMessages = (id: string, messages: Message[]) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, messages, lastInteraction: new Date() } : s));
  };

  const trackAction = (type: 'msg' | 'img' | 'star' | 'video') => {
    setStats(prev => ({
      ...prev,
      messagesSent: type === 'msg' ? prev.messagesSent + 1 : prev.messagesSent,
      imagesGenerated: (type === 'img' || type === 'video') ? prev.imagesGenerated + 1 : prev.imagesGenerated,
      starsUsed: type === 'star' ? prev.starsUsed + 1 : prev.starsUsed,
      currentStars: type === 'star' ? prev.currentStars - 1 : prev.currentStars,
      xp: prev.xp + (type === 'img' ? 15 : type === 'video' ? 50 : 3)
    }));
    
    if (tg?.HapticFeedback) {
      if (type === 'star' || type === 'video') tg.HapticFeedback.notificationOccurred('success');
      else tg.HapticFeedback.impactOccurred('light');
    }
  };

  const addImageToGallery = (creation: ImageCreation) => {
    setImageHistory(prev => [creation, ...prev]);
  };

  const deleteFromGallery = (id: string) => {
    setImageHistory(prev => prev.filter(i => i.id !== id));
  };

  const handleOnboardingComplete = () => {
    setShowWelcome(false);
    localStorage.setItem('zenon_onboarded_v3', 'true');
    if (tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');
  };

  const activeSession = sessions.find(s => s.id === activeSessionId);
  const isAdmin = true;

  if (showWelcome) {
    return <WelcomeScreen onComplete={handleOnboardingComplete} />;
  }

  const navItems = [
    { id: 'chat', icon: '🧠', label: 'AI' },
    { id: 'twitter', icon: '𝕏', label: 'X-CORE' },
    { id: 'images', icon: '🎨', label: 'SANAT' },
    { id: 'nexus', icon: '🛰️', label: 'GLOBAL' },
    { id: 'dashboard', icon: '📈', label: 'PROFİL' },
  ];

  return (
    <div className="flex flex-col h-screen w-full bg-[#020308] text-slate-200 overflow-hidden">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-cyan-600/5 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-600/5 blur-[120px] rounded-full"></div>
      </div>

      <div className="flex flex-1 overflow-hidden relative z-10">
        <div className="hidden md:block">
          <Sidebar 
            activeView={activeView} 
            onViewChange={setActiveView} 
            sessions={sessions}
            activeSessionId={activeSessionId}
            onSessionSelect={setActiveSessionId}
            onNewChat={createNewSession}
            isAdmin={isAdmin}
            stars={stats.currentStars}
            xp={stats.xp}
          />
        </div>
        
        <main className="flex-1 relative flex flex-col min-w-0 bg-black/20 backdrop-blur-3xl md:border-l border-white/5">
          {activeView === 'chat' && (
            activeSession ? (
              <ChatRoom 
                session={activeSession}
                onUpdateMessages={(msgs) => updateSessionMessages(activeSession.id, msgs)}
                onAction={() => trackAction('msg')}
                isMiniApp={true}
                userName={currentUser?.first_name || 'Kullanıcı'}
              />
            ) : (
              <div className="flex-1 flex items-center justify-center">
                 <button onClick={createNewSession} className="bg-cyan-600 px-6 py-3 rounded-2xl font-bold">Yeni Sohbet Başlat</button>
              </div>
            )
          )}
          {activeView === 'live' && <ZenonLive />}
          {activeView === 'twitter' && <TwitterManager />}
          {activeView === 'images' && (
            <ImageGen 
              stars={stats.currentStars} 
              onGenerate={(creation) => {
                trackAction('img');
                if (creation.isArtistic) trackAction('star');
                addImageToGallery(creation);
              }}
            />
          )}
          {activeView === 'video' && (
            <VideoGen onGenerate={() => trackAction('video')} />
          )}
          {activeView === 'gallery' && (
            <ImageGallery 
              images={imageHistory} 
              onDelete={deleteFromGallery}
            />
          )}
          {activeView === 'nexus' && <GlobalNexus userName={currentUser?.first_name || 'Kullanıcı'} />}
          {activeView === 'dashboard' && <Dashboard stats={stats} />}
          {activeView === 'settings' && isAdmin && <BotSettings onSave={() => {}} initialToken="" />}
        </main>
      </div>

      <div className="md:hidden glass border-t border-white/5 pb-safe z-50">
        <nav className="flex items-center justify-around h-16">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveView(item.id as AppView);
                if (tg?.HapticFeedback) tg.HapticFeedback.impactOccurred('light');
              }}
              className={`flex flex-col items-center justify-center w-full h-full transition-all relative ${
                activeView === item.id ? 'text-cyan-400' : 'text-slate-500'
              }`}
            >
              <span className="text-xl mb-1">{item.icon}</span>
              <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
              {activeView === item.id && (
                <div className="absolute bottom-0 w-8 h-1 bg-cyan-500 rounded-t-full"></div>
              )}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default App;
