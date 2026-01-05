
import React, { useState } from 'react';
import { ImageCreation } from '../types';

interface ImageGalleryProps {
  images: ImageCreation[];
  onDelete: (id: string) => void;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({ images, onDelete }) => {
  const [selectedImage, setSelectedImage] = useState<ImageCreation | null>(null);

  const handleDownload = (img: ImageCreation) => {
    const link = document.createElement('a');
    link.href = img.url;
    link.download = `zenon-archived-${img.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-full bg-[#02040a] p-6 overflow-y-auto custom-scrollbar">
      <div className="max-w-6xl mx-auto w-full py-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h2 className="text-4xl font-black text-white uppercase tracking-tighter italic">SENTEZ ARŞİVİ</h2>
            <p className="text-cyan-500/60 text-[10px] font-black uppercase tracking-[0.5em] mt-2">Kişisel Veri Kayıtlarınız</p>
          </div>
          <div className="bg-white/5 px-6 py-3 rounded-2xl border border-white/5 flex items-center gap-4 backdrop-blur-xl">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Toplam Kayıt</span>
            <span className="text-2xl font-black text-white">{images.length}</span>
          </div>
        </header>

        {images.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center text-5xl mb-6 opacity-20">🖼️</div>
            <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-tight">Arşiv Boş</h3>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-widest max-w-xs leading-relaxed">
              Henüz bir görsel sentezlemediniz. Sanat Laboratuvarı'na giderek ilk eserinizi oluşturun.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {images.map((img) => (
              <div 
                key={img.id} 
                className="group relative bg-[#0a0f1d] rounded-[2rem] overflow-hidden border border-white/5 hover:border-cyan-500/30 transition-all shadow-2xl"
              >
                <div className="aspect-square overflow-hidden bg-black/40">
                  <img 
                    src={img.url} 
                    alt={img.prompt} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 cursor-pointer"
                    onClick={() => setSelectedImage(img)}
                  />
                </div>
                
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6 pointer-events-none group-hover:pointer-events-auto">
                  <div className="mb-4 translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    <p className="text-[9px] font-black text-cyan-400 uppercase tracking-widest mb-1">PROMPT</p>
                    <p className="text-[11px] text-white font-bold italic line-clamp-3 mb-4 leading-relaxed">"{img.prompt}"</p>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 bg-white/10 rounded-lg text-[8px] font-black text-slate-300 uppercase tracking-tighter border border-white/5">
                        {img.aspectRatio}
                      </span>
                      {img.isArtistic && (
                        <span className="px-2 py-1 bg-cyan-500/20 rounded-lg text-[8px] font-black text-cyan-400 uppercase tracking-tighter border border-cyan-500/30">
                          ARTISTIC PRO
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleDownload(img)}
                      className="flex-1 bg-white text-black py-2.5 rounded-xl font-black text-[9px] uppercase tracking-widest hover:scale-105 transition-all shadow-xl"
                    >
                      İNDİR
                    </button>
                    <button 
                      onClick={() => onDelete(img.id)}
                      className="bg-red-500/20 hover:bg-red-500 text-red-500 hover:text-white p-2.5 rounded-xl transition-all border border-red-500/30"
                      title="Sil"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                {/* Date tag (visible initially) */}
                <div className="absolute top-4 left-4 pointer-events-none">
                  <span className="bg-black/40 backdrop-blur-md border border-white/10 px-3 py-1 rounded-full text-[8px] font-black text-white/50 uppercase tracking-widest group-hover:opacity-0 transition-opacity">
                    {img.timestamp.toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Preview Modal */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 md:p-12 animate-in fade-in duration-300"
          onClick={() => setSelectedImage(null)}
        >
          <div 
            className="relative max-w-5xl w-full max-h-full overflow-hidden flex flex-col md:flex-row bg-[#0a0f1d] rounded-[3rem] border border-white/10 shadow-3xl"
            onClick={e => e.stopPropagation()}
          >
            <button 
              onClick={() => setSelectedImage(null)}
              className="absolute top-6 right-6 z-10 w-10 h-10 bg-black/50 text-white rounded-full flex items-center justify-center text-xl hover:bg-red-500 transition-all"
            >
              ×
            </button>
            
            <div className="flex-1 bg-black flex items-center justify-center overflow-hidden">
              <img 
                src={selectedImage.url} 
                className="max-w-full max-h-full object-contain" 
                alt="Preview"
              />
            </div>
            
            <div className="w-full md:w-80 p-8 flex flex-col bg-[#0a0f1d] border-t md:border-t-0 md:border-l border-white/5">
              <div className="flex-1">
                <span className="text-[9px] font-black text-cyan-500 uppercase tracking-[0.3em] block mb-4">VERİ DETAYI</span>
                <h3 className="text-xl font-black text-white mb-6 uppercase tracking-tighter">SENTEZ # {selectedImage.id.slice(-6)}</h3>
                
                <div className="space-y-6">
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">KOMUT GİRİŞİ</p>
                    <p className="text-xs text-slate-300 leading-relaxed font-medium italic">"{selectedImage.prompt}"</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                      <p className="text-[8px] font-black text-slate-600 uppercase mb-1">ORAN</p>
                      <p className="text-[10px] font-bold text-white">{selectedImage.aspectRatio}</p>
                    </div>
                    <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                      <p className="text-[8px] font-black text-slate-600 uppercase mb-1">MOD</p>
                      <p className="text-[10px] font-bold text-white">{selectedImage.isArtistic ? 'PRO' : 'STD'}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 space-y-3">
                <button 
                  onClick={() => handleDownload(selectedImage)}
                  className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl shadow-cyan-900/20"
                >
                  CİHAZA İNDİR
                </button>
                <button 
                  onClick={() => { onDelete(selectedImage.id); setSelectedImage(null); }}
                  className="w-full bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all border border-red-500/20"
                >
                  ARŞİVDEN KALDIR
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
