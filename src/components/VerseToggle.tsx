"use client";

import type { ReactNode } from "react";

/**
 * Toggles the comic-print "verse" look (<html data-verse>), which sits on top of light or dark.
 * The swap plays the Self Love record's glitch over the whole screen: the page flips at once, then
 * for about half a second it cuts between single glitched frames (colour flashes, nudged bands, a
 * displaced block, a zoomed echo) before going still.
 * Saved in localStorage; layout.tsx restores it before first paint. Styles: globals.css, "Verse".
 */

// Glitch bands: top and height (% of the screen), sideways nudge (vw), hue shift. Odd and even bands
// cut in on different frames. Nudges stay small: the record's glitch jumps, it doesn't swing.
const BANDS = [
  [6, 10, 2.4, 120],
  [19, 7, -1.8, -70],
  [31, 12, 1.4, 200],
  [47, 8, -2.6, 60],
  [58, 14, 1.8, -120],
  [78, 9, -1.4, 160],
];
function glitch() {
  const page = document.getElementById("page");
  if (!page) return;
  const rect = page.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.className = "verse-glitch";
  layer.setAttribute("aria-hidden", "");
  layer.inert = true;

  // A still copy of what's on screen, without the heavy or live bits.
  const copy = () => {
    const c = page.cloneNode(true) as HTMLElement;
    c.removeAttribute("id");
    c.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
    c.querySelectorAll("iframe,video,canvas").forEach((e) => e.remove());
    Object.assign(c.style, { position: "absolute", left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, margin: "0" });
    return c;
  };

  const add = (cls: string, vars: Record<string, string>) => {
    const el = document.createElement("div");
    el.className = cls;
    for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
    el.appendChild(copy());
    layer.appendChild(el);
  };
  add("vg-tint", {});
  add("vg-echo", {});
  add("vg-block", {});
  add("vg-split vg-split-a", {});
  add("vg-split vg-split-b", {});
  BANDS.forEach(([y, h, dx, hue], k) => add(`vg-band vg-band-${k % 2 ? "b" : "a"}`, { "--y": `${y}%`, "--h": `${h}%`, "--dx": `${dx}vw`, "--hue": `${hue}deg` }));

  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 700);
}

/** Flips the verse look on or off, with the glitch. Shared by the dock button and the hanging Spider-Man. */
export function toggleVerse() {
    const root = document.documentElement;
    const on = !root.hasAttribute("data-verse");
    if (on) root.setAttribute("data-verse", "");
    else root.removeAttribute("data-verse");
    try {
      localStorage.setItem("verse", on ? "1" : "0");
    } catch {}
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) glitch();
}

export function VerseToggle({ className, children }: { className?: string; children?: ReactNode }) {
  const flip = toggleVerse;

  return (
    <button type="button" onClick={flip} className={className} aria-label="Toggle the comic-book theme">
      {children ?? "Verse"}
    </button>
  );
}

/** A small spider web, for the dock. */
export const IconWeb = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
    <path d="M12 7.5 15.2 8.8 16.5 12 15.2 15.2 12 16.5 8.8 15.2 7.5 12 8.8 8.8Z" />
    <path d="M12 4.5 17.3 6.7 19.5 12 17.3 17.3 12 19.5 6.7 17.3 4.5 12 6.7 6.7Z" />
  </svg>
);
