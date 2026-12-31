"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMarquee } from "./useMarquee";

export function NativeCarousel({ count, groupSelector, cardSelector, renderGroup, label, arrows = false }: {
  count: number;
  groupSelector: string;
  cardSelector: string;
  renderGroup: (duplicate: boolean) => ReactNode;
  label: string;
  arrows?: boolean;
}) {
  const { track, moving } = useMarquee(count, groupSelector);
  const [reduced, setReduced] = useState(false);
  const [edges, setEdges] = useState({ previous: false, next: false });
  const position = useRef(0);
  const holding = useRef(false);
  const pauseRef = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mouse = useRef<{ x: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const looping = moving && !reduced;
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  function pause() {
    pauseRef.current = true;
    if (timer.current) clearTimeout(timer.current);
  }
  function resumeLater() {
    if (timer.current) clearTimeout(timer.current);
    if (holding.current) return;
    timer.current = setTimeout(() => {
      position.current = track.current?.scrollLeft || 0;
      pauseRef.current = false;
    }, 3000);
  }
  function groupWidth() {
    return track.current?.querySelector<HTMLElement>(groupSelector)?.offsetWidth || 0;
  }
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => setEdges({
      previous: el.scrollLeft > 2,
      next: el.scrollLeft + el.clientWidth < el.scrollWidth - 2,
    });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    update();
    return () => observer.disconnect();
  }, [track, looping, count]);
  useEffect(() => {
    const el = track.current;
    if (!el || !looping) return;
    let width = groupWidth();
    if (!width) return;
    el.scrollLeft = width;
    position.current = width;
    let frame = 0;
    let last = 0;
    const observer = new ResizeObserver(() => { width = groupWidth(); });
    observer.observe(el);
    const tick = (time: number) => {
      if (!pauseRef.current && last) {
        const size = width;
        if (size) {
          position.current += Math.min(time - last, 50) * 0.06;
          if (position.current >= size * 2) position.current -= size;
          el.scrollLeft = position.current;
        }
      }
      last = time;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [track, looping, count]);
  function onScroll() {
    const el = track.current;
    if (!el) return;
    if (!looping && arrows) setEdges({ previous: el.scrollLeft > 2, next: el.scrollLeft + el.clientWidth < el.scrollWidth - 2 });
    if (pauseRef.current) {
      if (looping) {
        const width = groupWidth();
        if (width && el.scrollLeft < width * 0.5) el.scrollLeft += width;
        else if (width && el.scrollLeft > width * 2.5) el.scrollLeft -= width;
      }
      position.current = el.scrollLeft;
      resumeLater();
    }
  }
  function move(direction: number) {
    const el = track.current;
    const card = el?.querySelector<HTMLElement>(cardSelector);
    if (!el || !card) return;
    pause();
    const gap = parseFloat(getComputedStyle(card.parentElement!).gap) || 0;
    el.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: reduced ? "auto" : "smooth" });
    resumeLater();
  }
  function finish() {
    holding.current = false;
    mouse.current = null;
    resumeLater();
    window.setTimeout(() => { suppressClick.current = false; }, 0);
  }
  return (
    <div className="product-carousel">
      <div className="product-carousel-track native-product-track" ref={track} role="region" aria-label={label}
        onScroll={onScroll}
        onPointerDown={e => {
          if (!e.isPrimary || e.button !== 0) return;
          holding.current = true;
          suppressClick.current = false;
          pause();
          if (e.pointerType === "mouse") mouse.current = { x: e.clientX, moved: false };
        }}
        onPointerMove={e => {
          const state = mouse.current;
          if (!state) return;
          if (!state.moved && Math.abs(e.clientX - state.x) < 6) return;
          if (!state.moved) {
            state.moved = true;
            suppressClick.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          e.currentTarget.scrollLeft -= e.clientX - state.x;
          state.x = e.clientX;
        }}
        onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}
        onPointerLeave={() => { if (mouse.current && !mouse.current.moved) finish(); }}
        onDragStart={e => e.preventDefault()}
        onClickCapture={e => {
          if (suppressClick.current) { e.preventDefault(); e.stopPropagation(); suppressClick.current = false; }
        }}>
        <div className="product-carousel-marquee">
          {looping && renderGroup(true)}
          {renderGroup(false)}
          {looping && renderGroup(true)}
        </div>
      </div>
      {arrows && (looping || edges.previous || edges.next) && (
        <div className="spotlight-controls product-carousel-controls">
          <button type="button" aria-label="Previous product" disabled={!looping && !edges.previous} onClick={() => move(-1)}><ChevronLeft /></button>
          <button type="button" aria-label="Next product" disabled={!looping && !edges.next} onClick={() => move(1)}><ChevronRight /></button>
        </div>
      )}
    </div>
  );
}

