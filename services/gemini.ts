
import { GoogleGenAI, Type, Modality } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSmartComment = async (persona: string = 'Samimi') => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Twitter'da (X) bir paylaşıma doğal, insansı ve bot olduğu anlaşılmayacak bir yorum üret. 
      Persona: ${persona}. 
      Kural: Sadece "takipleşelim" veya "beğendim" deme. 
      Paylaşımın içeriğine ilgi duyuyormuşsun gibi yap ve cümlenin sonunda çok doğal bir şekilde karşılıklı destekten (follow-for-follow) bahset. 
      Sadece 1 adet kısa yorum metni döndür. Türkçe olsun.`,
      config: {
        temperature: 0.85,
        topP: 0.95,
      }
    });
    return response.text?.trim() || "Harika bir bakış açısı, içeriği çok beğendim! Takibe aldım, karşılıklı destek olalım mı?";
  } catch (error) {
    return "Paylaşımınız çok başarılı, takibe geçtim. Geri dönüş yaparsanız harika olur!";
  }
};

export const chatWithGemini = async (prompt: string, history: any[], mediaData?: { data: string, mimeType: string }) => {
  const ai = getAI();
  try {
    const parts: any[] = [{ text: prompt }];
    
    if (mediaData) {
      parts.push({
        inlineData: {
          mimeType: mediaData.mimeType,
          data: mediaData.data.split(',')[1] || mediaData.data
        }
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [...history, { role: 'user', parts }],
      config: {
        systemInstruction: `Sen 'Zenon Core' adlı fütüristik bir yapay zekasın. 
        Görsel, video ve PDF analiz yeteneğin var. 
        Yanıtların Türkçe, kısa, profesyonel ve teknik derinliği olan yanıtlar olsun.
        Eğer kullanıcı bir görsel oluşturmanı isterse 'generate_image' fonksiyonunu çağır.`,
        tools: [
          // KURAL: googleSearch kullanılıyorsa diğer araçlar kullanılamaz. 
          // Görsel oluşturma (Function Calling) daha önemli olduğu için burada googleSearch devre dışı bırakıldı.
          { 
            functionDeclarations: [
              {
                name: 'generate_image',
                parameters: {
                  type: Type.OBJECT,
                  description: 'Görsel oluşturma talebi.',
                  properties: {
                    prompt: { type: Type.STRING, description: 'Görsel detayı' },
                    aspectRatio: { type: Type.STRING, enum: ['1:1', '16:9', '9:16', '4:3', '3:4'] }
                  },
                  required: ['prompt']
                }
              }
            ]
          }
        ],
      }
    });
    
    if (response.functionCalls && response.functionCalls.length > 0) {
      return { functionCall: response.functionCalls[0] };
    }

    return { 
      text: response.text || "Zenon sinyal alamadı.",
      grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  } catch (error: any) {
    console.error("Zenon Chat Error:", error);
    return { text: "İletişim hattı koptu. Sinyal gücü yetersiz." };
  }
};

export const generateImage = async (prompt: string, aspectRatio: string = "1:1") => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio: aspectRatio as any } }
    });
    const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
    return part ? `data:image/png;base64,${part.inlineData.data}` : null;
  } catch (error: any) {
    return null;
  }
};

export const generateAdvancedImage = async (prompt: string, isArtistic: boolean, aspectRatio: string = "1:1") => {
  const ai = getAI();
  const model = isArtistic ? 'gemini-3-pro-image-preview' : 'gemini-2.5-flash-image';
  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: [{ text: prompt }] },
      config: { 
        imageConfig: { 
          aspectRatio: aspectRatio as any,
          ...(isArtistic ? { imageSize: "1K" } : {})
        } 
      }
    });
    
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error: any) { 
    return null; 
  }
};

export const generateVideo = async (prompt: string, onStatus: (msg: string) => void) => {
  const ai = getAI();
  try {
    onStatus('Sinyal gönderiliyor...');
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });
    
    onStatus('Pikseller işleniyor...');
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) return null;
    
    onStatus('Video indiriliyor...');
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    
    const blob = await response.blob();
    const videoBlob = new Blob([blob], { type: 'video/mp4' });
    return URL.createObjectURL(videoBlob);
  } catch (error: any) {
    return null;
  }
};

export const synthesizeSpeech = async (text: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } }
        }
      }
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
  } catch (error: any) {
    return null;
  }
};

export const encodeAudio = (bytes: Uint8Array) => {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

export const decodeAudio = (base64: string) => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}
