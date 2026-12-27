"use client";
import { useRef, type ReactNode } from "react";

/** Native scroll-snap: swipe on touch, arrows on desktop. */
export function Carousel({ children, label }: { children: ReactNode; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const move = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="carousel">
      <button aria-label="Previous products" onClick={() => move(-1)}>‹</button>
      <div ref={track} tabIndex={0} role="region" aria-label={label}>{children}</div>
      <button aria-label="Next products" onClick={() => move(1)}>›</button>
    </div>
  );
}
