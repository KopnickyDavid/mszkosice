'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

interface NewsImageLightboxProps {
  images: string[];
  title: string;
}

export default function NewsImageLightbox({ images, title }: NewsImageLightboxProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const isOpen = activeIndex !== null;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveIndex(null);
        return;
      }

      if (event.key === 'ArrowRight') {
        setActiveIndex((prev) => {
          if (prev === null) {
            return 0;
          }

          return (prev + 1) % images.length;
        });
      }

      if (event.key === 'ArrowLeft') {
        setActiveIndex((prev) => {
          if (prev === null) {
            return 0;
          }

          return (prev - 1 + images.length) % images.length;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [images.length, isOpen]);

  const goPrevious = () => {
    setActiveIndex((prev) => {
      if (prev === null) {
        return 0;
      }

      return (prev - 1 + images.length) % images.length;
    });
  };

  const goNext = () => {
    setActiveIndex((prev) => {
      if (prev === null) {
        return 0;
      }

      return (prev + 1) % images.length;
    });
  };

  return (
    <section className="mb-8">
      <h2 className="text-white font-montserrat font-bold text-xl mb-4">Fotogaléria</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {images.map((imageUrl, index) => (
          <button
            key={`${title}-image-${index}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            className="rounded-xl border border-white/10 overflow-hidden bg-kosice-dark/60 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy"
            aria-label={`Otvoriť fotografiu ${index + 1}`}
          >
            <div className="relative w-full aspect-4/3">
              <Image
                src={imageUrl}
                alt={`Fotografia ${index + 1} k novinke ${title}`}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, 50vw"
              />
            </div>
          </button>
        ))}
      </div>

      {isOpen && activeIndex !== null && (
        <div
          className="fixed inset-0 z-100 bg-kosice-dark/95 backdrop-blur-sm p-4 md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Náhľad fotografie"
          onClick={() => setActiveIndex(null)}
        >
          <div className="h-full max-w-6xl mx-auto flex flex-col" onClick={(event) => event.stopPropagation()}>
            <div className="flex justify-end mb-4">
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                className="px-4 py-2 rounded-lg border border-white/30 text-white hover:border-kosice-yellow hover:text-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-dark"
              >
                Zavrieť
              </button>
            </div>

            <div className="flex-1 min-h-0 grid grid-cols-[auto_1fr_auto] items-center gap-3 md:gap-6">
              <button
                type="button"
                onClick={goPrevious}
                className="h-11 w-11 rounded-full border border-white/30 text-white hover:border-kosice-yellow hover:text-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-dark"
                aria-label="Predchádzajúca fotografia"
              >
                ‹
              </button>

              <div className="relative w-full h-full rounded-xl overflow-hidden border border-white/15 bg-kosice-navy/50">
                <Image
                  src={images[activeIndex]}
                  alt={`Fotografia ${activeIndex + 1} k novinke ${title}`}
                  fill
                  className="object-contain"
                  sizes="100vw"
                  quality={90}
                  priority
                />
              </div>

              <button
                type="button"
                onClick={goNext}
                className="h-11 w-11 rounded-full border border-white/30 text-white hover:border-kosice-yellow hover:text-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-dark"
                aria-label="Nasledujúca fotografia"
              >
                ›
              </button>
            </div>

            <p className="mt-4 text-sm text-kosice-gray text-center">
              {activeIndex + 1} / {images.length}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
