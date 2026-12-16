"use client";

import type { CSSProperties } from "react";

/**
 * A looping animation in the record's centre label, in the album's own style, while it plays.
 * Only some albums have one (see INTROS). Everything moves by transform and opacity alone (filters
 * and clips stay still) so it runs on the GPU. Styles live in globals.css under "Album intros";
 * hidden under reduced motion.
 */
export type Intro = "glitch" | "sketch";

// Matched against the lower-cased album name, so Spotify's longer edition titles still hit.
const INTROS: [string, Intro][] = [
  ["spider-verse", "glitch"],
  ["hunting high and low", "sketch"],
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

export function AlbumIntro({ cover, intro }: { cover: string; intro: Intro }) {
  const img = (className: string, style?: CSSProperties, key?: number) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img key={key} src={cover} alt="" draggable={false} className={`intro-layer ${className}`} style={style} />
  );

  return (
    <span
      className={`album-intro intro-${intro} pointer-events-none absolute top-1/2 left-1/2 size-[36%] -translate-1/2 overflow-hidden rounded-full`}
      aria-hidden
    >
      {intro === "glitch" && (
        <>
          {img("intro-split intro-split-a")}
          {img("intro-split intro-split-b")}
          {BANDS.map(([y, h, dx, hue], i) =>
            img(
              "intro-band",
              { "--y": `${y}%`, "--h": `${h}%`, "--dx": `${dx}%`, "--hue": `${hue}deg`, "--k": i } as CSSProperties,
              i,
            ),
          )}
        </>
      )}
      {intro === "sketch" && (
        // A pencil line sweeps across and redraws the cover as a sketch on newsprint; then the page
        // peels away corner first, folding back on itself, to the real cover underneath.
        <span className="intro-layer sketch-wipe">
          <span className="intro-layer sketch-inner">
            <span className="peel-frame">
              <span className="peel-window">
                <span className="peel-content">
                  <span className="intro-layer sketch-paper" />
                  {img("sketch-pencil")}
                  <span className="intro-layer sketch-hatch" />
                </span>
              </span>
              <span className="peel-rider">
                <span className="peel-cast" />
                <span className="peel-flap" />
              </span>
            </span>
          </span>
          <span className="sketch-line" />
        </span>
      )}
    </span>
  );
}
