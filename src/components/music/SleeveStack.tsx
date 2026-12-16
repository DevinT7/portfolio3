"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { Track } from "@/lib/spotify";

/**
 * The crate on phones: the sleeves stand in a row like records flipped through in a crate, the one
 * on the turntable at the front and the rest leaning back on either side. Swipe sideways to flip
 * through; wherever it settles goes onto the turntable (playing on if music was already playing).
 * Tap the front sleeve to play or pause, or a side one to put it on. Vertical swipes still scroll.
 */
export function SleeveStack({
  records,
  current,
  onPick,
  onSwipe,
  onToggle,
}: {
  records: Track[];
  current: number;
  onPick: (i: number) => void;
  onSwipe: (i: number) => void;
  onToggle: () => void;
}) {
  // Fractional position while a finger is dragging the stack; null when it rests on `current`.
  const [drag, setDrag] = useState<number | null>(null);
  const gesture = useRef<{
    id: number;
    x: number;
    y: number;
    from: number;
    step: number;
    axis: "x" | "y" | null;
    lastX: number;
    lastT: number;
    v: number;
  } | null>(null);
  const swiped = useRef(false); // swallows the click that follows a swipe
  const last = records.length - 1;
  const pos = drag ?? current;

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const sleeve = e.currentTarget.querySelector("button");
    gesture.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      from: current,
      step: (sleeve?.offsetWidth ?? 200) * 0.55, // one record per this many px of swipe
      axis: null,
      lastX: e.clientX,
      lastT: e.timeStamp,
      v: 0,
    };
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (g.axis === "y") return; // the page scrolls instead
      try {
        e.currentTarget.setPointerCapture(e.pointerId); // keep the swipe even if the finger leaves the stack
      } catch {
        // The pointer already ended; the move still counts.
      }
    }
    if (g.axis !== "x") return;
    const dt = Math.max(1, e.timeStamp - g.lastT);
    g.v = (e.clientX - g.lastX) / dt;
    g.lastX = e.clientX;
    g.lastT = e.timeStamp;
    let p = g.from - dx / g.step;
    // Past either end it stretches a little and springs back.
    if (p < 0) p *= 0.3;
    if (p > last) p = last + (p - last) * 0.3;
    setDrag(p);
  };

  const up = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    gesture.current = null;
    if (!g || g.id !== e.pointerId || g.axis !== "x" || drag === null) return;
    swiped.current = true;
    window.setTimeout(() => (swiped.current = false), 0);
    // A flick carries on a little past where the finger let go (three records at most).
    const fling = Math.max(-3, Math.min(3, (g.v * 90) / g.step));
    const target = Math.min(last, Math.max(0, Math.round(drag - fling)));
    setDrag(null);
    if (target !== current) onSwipe(target);
  };

  const tap = (i: number) => {
    if (swiped.current) return;
    if (i === current) onToggle();
    else onPick(i);
  };

  return (
    <div
      className="relative touch-pan-y overflow-hidden select-none [margin-inline:calc(50%-50vw)]"
      style={{ perspective: "900px" }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      role="group"
      aria-label="Records"
    >
      <div className="relative mx-auto h-[calc(min(56vw,240px)+2.5rem)]">
        {records.map((r, i) => {
          const d = i - pos;
          const ad = Math.abs(d);
          const side = Math.sign(d);
          // Neighbours sit just off the front sleeve; the rest bunch up behind them.
          const x = side * (Math.min(ad, 1) * 50 + Math.max(ad - 1, 0) * 15);
          const turn = -side * Math.min(ad, 1) * 40;
          const scale = 1 - Math.min(ad, 3) * 0.08;
          const hidden = ad > 3.5;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => tap(i)}
              tabIndex={hidden ? -1 : 0}
              aria-label={i === current ? `${r.title} by ${r.artist}, on the turntable` : `Put on ${r.title} by ${r.artist}`}
              className="absolute top-4 left-1/2 aspect-square w-[min(56vw,240px)] -ml-[min(28vw,120px)] cursor-pointer rounded-[6px]"
              style={
                {
                  transform: `translate3d(${x}%, 0, 0) rotateY(${turn}deg) scale(${scale})`,
                  zIndex: 100 - Math.round(ad * 10),
                  opacity: hidden ? 0 : 1,
                  transition: drag === null ? "transform 0.5s var(--ease-out), opacity 0.3s" : "none",
                  willChange: "transform",
                } as CSSProperties
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={r.cover}
                alt=""
                draggable={false}
                loading={ad < 2.5 ? "eager" : "lazy"}
                className="size-full rounded-[6px] object-cover shadow-[0_10px_24px_rgb(0_0_0/0.28)]"
              />
              {/* Records further back sit in the crate's shadow. */}
              <span
                className="pointer-events-none absolute inset-0 rounded-[6px] bg-black"
                style={{ opacity: Math.min(ad, 2) * 0.22, transition: drag === null ? "opacity 0.5s" : "none" }}
                aria-hidden
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
