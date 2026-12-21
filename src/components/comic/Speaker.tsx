"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { SpiderCast, type Hero } from "./SpiderCast";

/**
 * A Spider-person and what they're saying. Only shown in the verse (styles: about/comic.css). They
 * jump up and the bubble pops the first time the pair scrolls into view; since they aren't laid out
 * outside the verse, switching it on plays that too.
 */
export function Speaker({ hero, flip = false, children }: { hero: Hero; flip?: boolean; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.add("is-said");
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className={`speaker speaker-${hero} ${flip ? "speaker-flip" : ""}`}>
      <SpiderCast hero={hero} />
      <p className="bubble">
        {children}
        <svg className="bubble-tail" viewBox="0 0 60 50" aria-hidden>
          <path d="M22 0C24 20 16 36 2 46C28 42 46 26 50 0" fill="#fff" stroke="#141218" strokeWidth="4" strokeLinejoin="round" />
        </svg>
      </p>
    </div>
  );
}
