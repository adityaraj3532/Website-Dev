"use client";
import { useEffect, useRef, useState } from "react";

export function useMarquee(
  itemCount: number,
  contentSelector: string,
  minItems = 4,
) {
  const track = useRef<HTMLDivElement>(null);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    const container = track.current;
    if (!container || itemCount < minItems) {
      setMoving(false);
      return;
    }

    const content = container.querySelector<HTMLElement>(contentSelector);
    if (!content) {
      setMoving(false);
      return;
    }

    const measure = () =>
      setMoving(itemCount >= minItems && content.scrollWidth > container.clientWidth + 32);
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(content);
    measure();
    return () => observer.disconnect();
  }, [itemCount, contentSelector, minItems]);

  return { track, moving };
}
