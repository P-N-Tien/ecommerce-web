import React, { useState, useEffect, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export interface LightboxImage {
  src: string;
  alt?: string;
}

interface ImageLightboxProps {
  images: LightboxImage[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

export function ImageLightbox({
  images,
  initialIndex = 0,
  isOpen,
  onClose,
  title = 'Detail Image',
}: ImageLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setIsZoomed(false);
  }, [initialIndex, isOpen]);

  const handlePrev = useCallback(() => {
    setIsZoomed(false);
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  }, [images.length]);

  const handleNext = useCallback(() => {
    setIsZoomed(false);
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  }, [images.length]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose, handlePrev, handleNext]);

  if (!isOpen || !images || images.length === 0) return null;

  const currentImage = images[currentIndex];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/70 backdrop-blur-sm select-none" onClick={onClose}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 text-white" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-slate-200">{title}</span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-slate-300">
            {currentIndex + 1} / {images.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsZoomed(!isZoomed)}
            className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 transition-colors"
            title="Zoom in / Zoom out"
          >
            {isZoomed ? 'Zoom out (-)' : 'Zoom in (+)'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center rounded-lg text-slate-300 hover:text-white transition-colors"
            aria-label="Close"
          >
            <X className="size-7" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center overflow-hidden px-4 py-2" onClick={onClose}>
        <div className="relative inline-flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
          {images.length > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              className="absolute cursor-pointer left-2 sm:-left-10 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white border border-white/15 hover:bg-black/85"
              aria-label="Previous image"
            >
              <ChevronLeft className="size-6" />
            </button>
          )}

          {/* Ảnh chính */}
          {currentImage && (
            <img
              src={currentImage.src}
              alt={currentImage.alt || `Image ${currentIndex + 1}`}
              onClick={() => setIsZoomed(!isZoomed)}
              className={`max-h-[72vh] max-w-[82vw] sm:max-w-[75vw] rounded-lg object-contain shadow-2xl transition-transform duration-300 ${
                isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
              }`}
            />
          )}

          {images.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              className="absolute cursor-pointer right-2 sm:-right-10 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white border border-white/15 hover:bg-black/85"
              aria-label="Next image"
            >
              <ChevronRight className="size-6" />
            </button>
          )}
        </div>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex justify-center gap-2.5 px-4 py-4 overflow-x-auto" onClick={(e) => e.stopPropagation()}>
          {images.map((img, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setIsZoomed(false);
                  setCurrentIndex(idx);
                }}
                className={`relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-md border-2 transition-all ${
                  isActive ? 'border-blue-500 scale-105 opacity-100' : 'border-transparent opacity-50 hover:opacity-80'
                }`}
              >
                <img src={img.src} alt={img.alt || `Thumbnail ${idx + 1}`} className="h-full w-full object-cover" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
