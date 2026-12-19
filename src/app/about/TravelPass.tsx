"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import styles from "./TravelPass.module.css";

// The plane and the dashed trail share the same curve in the SVG's coordinate space.
const route = "M36 134 C120 25 218 33 288 102 C365 166 229 193 237 119 C245 28 380 175 516 78";

export function TravelPass({ places, photos }: { places: number; photos: number }) {
  const link = useRef<HTMLAnchorElement>(null);
  const plane = useRef<SVGGElement>(null);
  const trail = useRef<SVGPathElement>(null);

  function fly() {
    const jet = plane.current;
    const line = trail.current;
    if (!jet || !line || jet.getAnimations().length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timing = { duration: 1800, easing: "cubic-bezier(.3, 0, .2, 1)" };
    jet.animate([
      { offsetDistance: "0%", opacity: 0 },
      { offsetDistance: "6%", opacity: 1, offset: 0.06 },
      { offsetDistance: "100%", opacity: 1 },
    ], timing);
    line.animate({ strokeDashoffset: [1000, 0] }, timing);
  }

  useEffect(() => {
    const pass = link.current;
    if (!pass) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.55) return;
      observer.disconnect();
      fly();
    }, { threshold: 0.55 });
    observer.observe(pass);
    return () => observer.disconnect();
  }, []);

  return (
    <Link
      ref={link}
      href="/travel"
      transitionTypes={["nav-forward"]}
      className={styles.pass}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") fly(); }}
      onFocus={(event) => { if (event.target.matches(":focus-visible")) fly(); }}
    >
      <span className={styles.paper}>
        <span className={styles.copy}>
          <span className={styles.label} aria-hidden>
            <svg width="28" height="16" viewBox="0 0 28 16" fill="currentColor">
              <path d="M0 1h28l-3 4H3zM5 7h18l-2.5 3.5h-13zM9 12.5h10L17 16h-6z" />
            </svg>
            Boarding pass
          </span>
          <span className={styles.title}>Travel</span>
          <span className={styles.count}>{places} places · {photos} photos</span>
        </span>

        <svg aria-hidden className={styles.flight} viewBox="0 0 600 210" fill="none">
          <defs>
            <mask id="travel-trail">
              <path ref={trail} d={route} stroke="white" strokeWidth="9" pathLength="1000" strokeDasharray="1000" />
            </mask>
          </defs>
          <path d={route} mask="url(#travel-trail)" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="5 10" />
          <circle cx="36" cy="134" r="10" fill="var(--paper)" stroke="currentColor" strokeWidth="2" />
          <circle cx="36" cy="134" r="4" fill="currentColor" />
          <text x="36" y="173" fill="currentColor" textAnchor="middle">AUS</text>
          <g ref={plane} className={styles.plane} style={{ offsetPath: `path("${route}")` }}>
            <g className={styles.fold}>
              <path fill="#103397" d="M-33 -5 62 0-38 20z" />
              <path fill="#7194ff" d="M-38 20 62 0-20 5z" />
              <path fill="#4979f8" d="M-53 -32 62 0-33 -5z" />
              <path fill="#1d4ed8" d="M-20 5 62 0-48 40z" />
              <path fill="#acc6ff" d="M-53 -32 62 0-49 -30zM-20 5 62 0-22 7z" />
            </g>
          </g>
        </svg>

        <span className={styles.stub} aria-hidden>
          <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="5">
            <path d="M4 32h54M34 8l24 24-24 24" />
          </svg>
        </span>
      </span>
    </Link>
  );
}
