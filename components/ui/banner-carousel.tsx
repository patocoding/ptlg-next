"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export type BannerCarouselItem = {
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
};

type BannerCarouselProps = {
  items: BannerCarouselItem[];
  intervalMs?: number;
  className?: string;
};

export function BannerCarousel({
  items,
  intervalMs = 6000,
  className = "",
}: BannerCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const hasMultipleItems = items.length > 1;
  const activeItem = items[activeIndex];

  useEffect(() => {
    if (!hasMultipleItems) return;

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, intervalMs);

    return () => window.clearInterval(interval);
  }, [hasMultipleItems, intervalMs, items.length]);

  function goToPrevious() {
    setActiveIndex((current) => (current === 0 ? items.length - 1 : current - 1));
  }

  function goToNext() {
    setActiveIndex((current) => (current + 1) % items.length);
  }

  if (!activeItem) {
    return null;
  }

  return (
    <section
      aria-label="Banners em destaque"
      className={`relative overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-900 shadow-sm dark:border-zinc-800 ${className}`}
    >
      <div className="relative aspect-[16/7] min-h-[280px] w-full">
        {items.map((item, index) => (
          <Image
            key={item.src}
            src={item.src}
            alt={item.alt}
            fill
            priority={index === 0}
            className={`object-cover transition-opacity duration-700 ease-in-out ${
              index === activeIndex ? "opacity-100" : "opacity-0"
            }`}
            sizes="(min-width: 1024px) calc(100vw - 18rem), 100vw"
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent" />

        {(activeItem.title || activeItem.subtitle) && (
          <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8 lg:p-10">
            {activeItem.title && (
              <h2 className="font-title max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                {activeItem.title}
              </h2>
            )}
            {activeItem.subtitle && (
              <p className="font-subtitle mt-3 max-w-2xl text-base text-white/85 sm:text-lg">
                {activeItem.subtitle}
              </p>
            )}
          </div>
        )}
      </div>

      {hasMultipleItems && (
        <>
          <button
            type="button"
            aria-label="Banner anterior"
            onClick={goToPrevious}
            className="absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-zinc-950 shadow-sm transition-colors hover:bg-white sm:inline-flex"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m15 18-6-6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Próximo banner"
            onClick={goToNext}
            className="absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-zinc-950 shadow-sm transition-colors hover:bg-white sm:inline-flex"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m9 18 6-6-6-6" />
            </svg>
          </button>

          <div className="absolute bottom-4 right-4 flex items-center gap-2">
            {items.map((item, index) => (
              <button
                key={item.src}
                type="button"
                aria-label={`Ir para o banner ${index + 1}`}
                onClick={() => setActiveIndex(index)}
                className={`h-2.5 rounded-full transition-[width,background-color] duration-300 ${
                  index === activeIndex ? "w-8 bg-white" : "w-2.5 bg-white/50"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
