import { useEffect, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { GALLERY_IMAGES } from '../data/constants';

export default function Gallery() {
  const [activeImage, setActiveImage] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveImage(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <section id="gallery" className="py-24 bg-coffee-950 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-[0.3em] text-primary font-bold">
            Ambiance Gallery
          </span>
          <h2 className="font-playfair text-3xl sm:text-5xl font-bold tracking-tight text-stone-50 mt-3">
            A Glimpse Into the Sanctuary
          </h2>
          <p className="text-stone-400 mt-4">
            Explore our micro-roastery counter, warm lighting, and quiet seating booths.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {GALLERY_IMAGES.map((img) => (
            <button
              key={img.full}
              type="button"
              onClick={() => setActiveImage(img)}
              className="group relative overflow-hidden rounded-2xl h-64 cursor-pointer text-left"
            >
              <img
                src={img.thumb}
                alt={img.alt}
                className="w-full h-full object-cover transform group-hover:scale-105 transition duration-500 bg-coffee-850"
              />
              <div className="absolute inset-0 bg-coffee-950/45 opacity-0 group-hover:opacity-100 transition duration-300 flex items-center justify-center">
                <Maximize2 className="h-8 w-8 text-primary" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {activeImage && (
        <div
          onClick={() => setActiveImage(null)}
          className="fixed inset-0 z-50 bg-coffee-950/95 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setActiveImage(null)}
            className="absolute top-6 right-6 text-stone-200 hover:text-primary transition p-2"
            aria-label="Close Lightbox"
          >
            <X className="h-8 w-8" />
          </button>
          <img
            src={activeImage.full}
            alt={activeImage.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] rounded-xl object-contain shadow-2xl border border-coffee-800"
          />
        </div>
      )}
    </section>
  );
}
