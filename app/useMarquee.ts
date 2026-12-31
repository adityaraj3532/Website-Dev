"use client";
import { useEffect, useRef, useState } from "react";

export function useMarquee(
  itemCount: number,
  contentSelector: string,
  minItems = 4,
) {
  const track = useRef<HTMLDivElement>(null);
  const [moving, setMoving] = useState(false);
  const [duration, setDuration] = useState(18);

  useEffect(() => {
    const container = track.current;
    if (!container || itemCount < 2) {
      setMoving(false);
      return;
    }

    const content = container.querySelector<HTMLElement>(contentSelector);
    if (!content) {
      setMoving(false);
      return;
    }

    const measure = () => {
      const minimum = container.clientWidth <= 600 ? 2 : minItems;
      setMoving(itemCount >= minimum && content.scrollWidth > container.clientWidth + 1);
      // Both carousels travel at the same number of pixels per second.
      setDuration(content.scrollWidth / 60);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(content);
    measure();
    return () => observer.disconnect();
  }, [itemCount, contentSelector, minItems]);

  return { track, moving, duration };
}
