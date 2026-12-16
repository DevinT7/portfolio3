"use client";

import type { CSSProperties } from "react";

/**
 * The moment a record goes on: its cover fills the disc, plays an intro in the album's own style,
 * then shrinks into the centre label. Styles are picked from the album name (see INTROS); anything
 * unlisted gets the soft "haze". Pure CSS (globals.css, "Album intros"); hidden under reduced motion.
 */
export type Intro = "glitch" | "neon" | "sketch" | "disco" | "haze";

// Matched against the lower-cased album name, so Spotify's longer edition titles still hit.
const INTROS: [string, Intro][] = [
  ["spider-verse", "glitch"],
  ["after hours", "neon"],
  ["hunting high and low", "sketch"],
  ["thriller", "disco"],
  ["off the wall", "disco"],
  ["make it big", "disco"],
  ["whitney", "disco"],
];

export function introFor(album: string): Intro {
  const a = album.toLowerCase();
  return INTROS.find(([k]) => a.includes(k))?.[1] ?? "haze";
}

// Glitch bands: top and height (% of the cover), and how far each one jumps sideways.
const BANDS = [
  [0, 12, 18],
  [12, 9, -26],
  [21, 15, 11],
  [36, 7, -34],
  [43, 14, 22],
  [57, 10, -15],
  [67, 13, 30],
  [80, 20, -20],
];

export function AlbumIntro({ cover, intro, onDone }: { cover: string; intro: Intro; onDone: () => void }) {
  return (
    <span
      className={`album-intro intro-${intro} pointer-events-none absolute inset-0 overflow-hidden rounded-full`}
      onAnimationEnd={(e) => e.target === e.currentTarget && onDone()}
      aria-hidden
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cover} alt="" className="intro-base absolute inset-0 size-full object-cover" />
      {intro === "glitch" &&
        BANDS.map(([y, h, dx], i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            src={cover}
            alt=""
            className="intro-band absolute inset-0 size-full object-cover"
            style={{ "--y": `${y}%`, "--h": `${h}%`, "--dx": `${dx}%`, "--k": i } as CSSProperties}
          />
        ))}
      {intro === "sketch" && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt="" className="intro-color absolute inset-0 size-full object-cover" />
          <span className="intro-hatch absolute inset-0" />
        </>
      )}
      {intro === "disco" && (
        <>
          <span className="intro-beams absolute inset-[-25%]" />
          <span className="intro-sparkle absolute inset-0" />
        </>
      )}
      {intro === "haze" && <span className="intro-bloom absolute inset-0" />}
    </span>
  );
}
