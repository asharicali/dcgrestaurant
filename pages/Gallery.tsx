
import React, { useState, useEffect } from 'react';
import { GalleryImage } from '../types';
import { MOCK_GALLERY } from '../constants';

const Gallery: React.FC = () => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('dcg_gallery');
    if (stored) {
      setImages(JSON.parse(stored));
    } else {
      setImages(MOCK_GALLERY);
    }
  }, []);

  const openLightbox = (img: GalleryImage) => {
    setSelectedImage(img);
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    setSelectedImage(null);
    document.body.style.overflow = 'auto';
  };

  return (
    <div className="min-h-screen bg-[#fdf6ec] py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="brush-font text-6xl text-[#3d2b1f] mb-4">Gallery</h1>
          <p className="serif-font text-xl text-[#3d2b1f]/60 italic">Sights, smiles, and fresh Quezon harvest.</p>
        </div>

        {images.length > 0 ? (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {images.map((img) => (
              <div 
                key={img.id} 
                onClick={() => openLightbox(img)}
                className="relative group overflow-hidden rounded-[2.5rem] break-inside-avoid shadow-lg bg-white cursor-pointer hover:shadow-2xl transition-all duration-300 border-4 border-transparent hover:border-[#facc15]"
              >
                <img 
                  src={img.src} 
                  alt={img.caption} 
                  loading="lazy"
                  className="w-full object-cover group-hover:scale-105 transition-transform duration-700" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#3d2b1f]/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-8 flex flex-col justify-end">
                  <span className="text-[10px] bg-[#facc15] text-[#3d2b1f] font-black px-3 py-1.5 rounded-full uppercase tracking-widest mb-2 inline-block w-fit shadow-sm">
                    {img.category}
                  </span>
                  <p className="text-white font-bold text-xl leading-tight drop-shadow-md">{img.caption}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-32 opacity-20 italic">
            <p className="text-2xl font-bold">Captured moments coming soon...</p>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 md:p-12 animate-in fade-in duration-300"
          onClick={closeLightbox}
        >
          <button 
            className="absolute top-8 right-8 text-white text-4xl hover:text-[#facc15] transition-colors z-[110]"
            onClick={closeLightbox}
          >
            &times;
          </button>
          
          <div className="relative max-w-5xl w-full h-full flex flex-col items-center justify-center gap-6" onClick={(e) => e.stopPropagation()}>
            <img 
              src={selectedImage.src} 
              alt={selectedImage.caption} 
              className="max-h-[80vh] w-auto object-contain rounded-2xl shadow-2xl border-4 border-white/10" 
            />
            <div className="text-center text-white space-y-2">
              <span className="text-xs uppercase tracking-widest font-black text-[#facc15]">{selectedImage.category}</span>
              <h3 className="brush-font text-3xl md:text-4xl">{selectedImage.caption}</h3>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Gallery;
