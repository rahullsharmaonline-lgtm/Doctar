import { useState, useEffect, useRef } from "react";

export interface HeroSlide {
  src: string;
  alt: string;
}

/**
 * Cycles through slides with a setTimeout-based interval.
 * Returns the active index so the caller can toggle opacity
 * on stacked images to produce a CSS crossfade effect.
 */
export function useHeroSlideshow(slides: HeroSlide[], intervalMs = 5000) {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (slides.length < 2) return;

    timerRef.current = setTimeout(function tick() {
      setCurrent((c) => (c + 1) % slides.length);
      timerRef.current = setTimeout(tick, intervalMs);
    }, intervalMs);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [slides.length, intervalMs]);

  return { current };
}
