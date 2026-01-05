
export interface TelegramUpdate {
  update_id: number;
  message?: {
    message_id: number;
    from: {
      id: number;
      first_name: string;
      username?: string;
    };
    chat: {
      id: number;
      type: 'private' | 'group' | 'supergroup' | 'channel';
    };
    text?: string;
  };
}

export class TelegramService {
  private token: string;
  
  private proxyList = [
    "https://api.allorigins.win/raw?url=",
    "https://api.codetabs.com/v1/proxy?quest=",
    "https://thingproxy.freeboard.io/fetch/",
    "https://corsproxy.io/?"
  ];

  constructor(token: string) {
    this.token = token?.trim() || '';
  }

  private buildUrl(method: string, params: Record<string, string | number> = {}) {
    const baseUrl = `https://api.telegram.org/bot${this.token}/${method}`;
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => query.append(k, v.toString()));
    return `${baseUrl}?${query.toString()}`;
  }

  // Telegram HTML parse mode için güvenli hale getirme
  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  private base64ToBlob(base64Data: string, contentType: string): Blob {
    const base64Content = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const byteCharacters = atob(base64Content);
    const byteArrays = [];

    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }
    return new Blob(byteArrays, { type: contentType });
  }

  private async smartPost(apiUrl: string, formData: FormData): Promise<any> {
    let lastError: any = "Başlatılamadı";
    
    for (const proxyBase of this.proxyList) {
      try {
        const finalUrl = `${proxyBase}${encodeURIComponent(apiUrl)}`;
        const response = await fetch(finalUrl, {
          method: 'POST',
          body: formData,
        });

        const text = await response.text();
        if (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
          continue;
        }

        const data = JSON.parse(text);
        if (data.ok) return data;
        
        return { ok: false, error: data.description || "Telegram Bilinmeyen Hata" };
      } catch (err: any) {
        lastError = err.message || err;
      }
    }
    return { ok: false, error: typeof lastError === 'string' ? lastError : "Proxy hatası" };
  }

  async getUpdates(offset: number): Promise<TelegramUpdate[]> {
    if (!this.token) return [];
    const apiUrl = this.buildUrl('getUpdates', { offset, timeout: 10, limit: 5 });
    try {
      for (const proxyBase of this.proxyList) {
        try {
          const finalUrl = `${proxyBase}${encodeURIComponent(apiUrl)}`;
          const res = await fetch(finalUrl);
          const data = await res.json();
          if (data.ok) return data.result;
        } catch (e) { continue; }
      }
      return [];
    } catch (error) {
      return [];
    }
  }

  async sendMessage(chatId: number, text: string) {
    const escapedText = this.escapeHtml(text);
    const apiUrl = this.buildUrl('sendMessage', { 
      chat_id: chatId, 
      text: escapedText, 
      parse_mode: 'HTML' 
    });
    
    try {
      for (const proxyBase of this.proxyList) {
        try {
          const finalUrl = `${proxyBase}${encodeURIComponent(apiUrl)}`;
          const res = await fetch(finalUrl);
          const data = await res.json();
          if (data.ok) return data;
        } catch (e) { continue; }
      }
      return { ok: false, error: "Mesaj gönderilemedi" };
    } catch (err: any) {
      return { ok: false, error: err.message };
    }
  }

  async sendPhoto(chatId: number, photoDataUrl: string, caption?: string) {
    const apiUrl = `https://api.telegram.org/bot${this.token}/sendPhoto`;
    try {
      const blob = this.base64ToBlob(photoDataUrl, 'image/png');
      const formData = new FormData();
      formData.append('chat_id', chatId.toString());
      formData.append('photo', blob, 'image.png');
      if (caption) formData.append('caption', this.escapeHtml(caption));
      // Fotoğraf gönderiminde de HTML modu
      formData.append('parse_mode', 'HTML');

      return await this.smartPost(apiUrl, formData);
    } catch (error: any) {
      return { ok: false, error: error.message };
    }
  }

  async sendVideo(chatId: number, videoUrl: string, caption?: string) {
    const apiUrl = `https://api.telegram.org/bot${this.token}/sendVideo`;
    try {
      const videoRes = await fetch(videoUrl);
      const blob = await videoRes.blob();
      const formData = new FormData();
      formData.append('chat_id', chatId.toString());
      formData.append('video', blob, 'video.mp4');
      if (caption) formData.append('caption', this.escapeHtml(caption));
      formData.append('parse_mode', 'HTML');

      return await this.smartPost(apiUrl, formData);
    } catch (error: any) {
      return { ok: false, error: error.message };
    }
  }
}
