"use client";

import type { CSSProperties } from "react";

/**
 * A short animation in the record's centre label, in the album's own style, played while it spins.
 * Only some albums have one (see INTROS). Everything moves by transform and opacity alone (filters
 * and clips stay still) so it runs on the GPU. Styles live in globals.css under "Album intros";
 * hidden under reduced motion.
 */
export type Intro = "glitch";

// Matched against the lower-cased album name, so Spotify's longer edition titles still hit.
const INTROS: [string, Intro][] = [
  ["spider-verse", "glitch"],
];

export function introFor(album: string): Intro | null {
  const a = album.toLowerCase();
  return INTROS.find(([k]) => a.includes(k))?.[1] ?? null;
}

// Glitch bands: top and height (% of the cover), sideways jump (%), and a fixed hue shift.
const BANDS = [
  [0, 17, 16, 120],
  [17, 12, -24, -70],
  [29, 16, 10, 200],
  [45, 11, -30, 60],
  [56, 18, 20, -120],
  [74, 26, -14, 160],
];

export function AlbumIntro({ cover, intro, onDone }: { cover: string; intro: Intro; onDone: () => void }) {
  const img = (className: string, style?: CSSProperties, key?: number) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img key={key} src={cover} alt="" draggable={false} className={`intro-layer ${className}`} style={style} />
  );

  return (
    <span
      className={`album-intro intro-${intro} pointer-events-none absolute top-1/2 left-1/2 size-[36%] -translate-1/2 overflow-hidden rounded-full`}
      onAnimationEnd={(e) => e.target === e.currentTarget && onDone()}
      aria-hidden
    >
      {intro === "glitch" && (
        <>
          {img("intro-base")}
          {img("intro-split intro-split-a")}
          {img("intro-split intro-split-b")}
          {BANDS.map(([y, h, dx, hue], i) =>
            img(
              "intro-band",
              { "--y": `${y}%`, "--h": `${h}%`, "--dx": `${dx}%`, "--hue": `${hue}deg`, "--k": i } as CSSProperties,
              i,
            ),
          )}
          <span className="intro-layer intro-dots" />
        </>
      )}
    </span>
  );
}
