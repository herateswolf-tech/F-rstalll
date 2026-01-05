
export type AppView = 'chat' | 'images' | 'video' | 'gallery' | 'nexus' | 'dashboard' | 'settings' | 'live' | 'twitter';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  type?: 'text' | 'image' | 'video' | 'search' | 'pdf';
  mediaUrl?: string;
  timestamp: Date;
  groundingLinks?: { title: string, uri: string }[];
}

export interface ImageCreation {
  id: string;
  url: string;
  prompt: string;
  aspectRatio: string;
  isArtistic: boolean;
  timestamp: Date;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  lastInteraction: Date;
}

export interface UserStats {
  messagesSent: number;
  imagesGenerated: number;
  starsUsed: number;
  currentStars: number;
  xp: number;
}

export interface GlobalSignal {
  id: string;
  user: string;
  action: string;
  timestamp: Date;
  previewUrl?: string;
}
