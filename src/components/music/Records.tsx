"use client";

import { useEffect, useRef, useState } from "react";
import type { Track } from "@/lib/spotify";
import { loadSpotifyApi, type EmbedController } from "./spotifyEmbed";
import { AlbumIntro, introFor } from "./AlbumIntro";
import { SleeveStack } from "./SleeveStack";

const DROP_MS = 450; // without Spotify: arm lifts, record swaps, then the needle drops

/**
 * A turntable and a crate. The crate holds one sleeve per album; pick one and the arm lifts, the
 * record swaps onto the platter and the needle drops. Click the record to lift or drop the needle.
 *
 * With Spotify track URIs, the turntable drives a Spotify player embed below it: the needle is down
 * exactly while Spotify is playing, whether started from the record, a sleeve or the embed's own
 * button, and it lifts when the track ends. The embed loads as the section nears the screen; sound
 * only ever starts from a click. Without URIs (or if Spotify can't load) it's the same turntable,
 * silent. Spins at 33⅓ rpm; still under reduced motion.
 */
export function Records({ records }: { records: Track[] }) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [live, setLive] = useState(false); // Spotify embed ready
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<EmbedController | null>(null);
  const drop = useRef<number | undefined>(undefined);
  const first = records[0]?.uri;

  useEffect(() => {
    const el = root.current;
    if (!el || !first) return;
    let dead = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        loadSpotifyApi().then((api) => {
          if (dead || !host.current) return;
          // Spotify replaces this element with its iframe, so React never owns it.
          const slot = document.createElement("div");
          host.current.appendChild(slot);
          api.createController(slot, { uri: first, width: "100%", height: 80 }, (c) => {
            if (dead) return c.destroy();
            player.current = c;
            setLive(true);
            c.addListener("playback_update", ({ data }) => {
              const ended = data.duration > 0 && data.position >= data.duration;
              setPlaying(!data.isPaused && !ended);
            });
          });
        });
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => {
      dead = true;
      io.disconnect();
      player.current?.destroy();
      player.current = null;
      window.clearTimeout(drop.current);
    };
  }, [first]);

  // play: false just cues the record (a swipe through the stack while nothing is playing).
  const pick = (i: number, play = true) => {
    window.clearTimeout(drop.current);
    const uri = records[i].uri;
    const p = player.current;
    if (i === current) return play && (p ? p.resume() : setPlaying(true));
    setCurrent(i);
    // Decode the cover now so the intro's first frame is ready when the music starts.
    const art = new Image();
    art.src = records[i].cover;
    art.decode().catch(() => {});
    setPlaying(false); // the arm lifts; Spotify's playback update drops it again
    if (p && uri) {
      p.loadUri(uri);
      if (play) p.play();
    } else if (play) {
      drop.current = window.setTimeout(() => setPlaying(true), DROP_MS);
    }
  };

  const toggle = () => (player.current ? player.current.togglePlay() : setPlaying((p) => !p));

  const rec = records[current];
  const introKind = introFor(rec.album);

  return (
    <div ref={root}>
      <div className="grid gap-8 md:gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Turntable */}
        {/* On phones the turntable shrinks into a now-playing row beside the title, with the player
            under both; from md up they stack as before. */}
        <div className="rise grid grid-cols-[minmax(0,42%)_1fr] items-center gap-x-5 gap-y-4 md:block lg:col-span-5" data-reveal>
          <div className="turntable relative mx-auto aspect-square w-full max-w-[460px] rounded-[18px] md:rounded-[28px]" data-playing={playing || undefined}>
            <div className="platter absolute rounded-full" style={{ left: "4%", top: "12%", width: "80%", height: "80%" }} />
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? `Lift the needle off ${rec.title}` : `Play ${rec.title}`}
              className="absolute cursor-pointer rounded-full transition-transform duration-300 ease-[var(--ease-out)] hover:scale-[1.01]"
              style={{ left: "6%", top: "14%", width: "76%", height: "76%" }}
            >
              <span
                key={rec.id}
                className="vinyl record-in absolute inset-0 rounded-full"
                // First value: the drop-in; second: the spin, which only turns while the needle is down.
                style={{ animationPlayState: `running, ${playing ? "running" : "paused"}` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={rec.cover} alt="" className="absolute top-1/2 left-1/2 size-[36%] -translate-1/2 rounded-full object-cover" />
                {/* Glitches in the label every 5s while the music plays, turning with the record. */}
                {playing && introKind && <AlbumIntro key={`intro-${rec.id}`} cover={rec.cover} intro={introKind} />}
                <span className="absolute top-1/2 left-1/2 size-[3%] -translate-1/2 rounded-full bg-[#d8d6cf]" />
              </span>
              {/* Light stays put while the record turns. */}
              <span className="vinyl-sheen pointer-events-none absolute inset-0 rounded-full" />
            </button>

            {/* Tonearm: pivot top right; swings 22° onto the record. */}
            <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden>
              <circle cx="88" cy="14" r="6" className="fill-[#2a2a28] stroke-[#8a8880]" strokeWidth="0.6" />
              <g
                style={{
                  transform: `rotate(${playing ? 22 : 0}deg)`,
                  transformOrigin: "88px 14px",
                  transformBox: "view-box",
                  transition: "transform 0.5s var(--ease-move)",
                }}
              >
                <rect x="85.5" y="4" width="5" height="6" rx="1" className="fill-[#8a8880]" />
                <polyline points="88,14 90,66 84,76" fill="none" className="stroke-[#c9c7bf]" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="80.5" y="74" width="6" height="4" rx="0.8" transform="rotate(-35 84 76)" className="fill-[#c9c7bf]" />
              </g>
              <circle cx="88" cy="14" r="2" className="fill-[#c9c7bf]" />
            </svg>

            <span
              className={`absolute bottom-[5%] right-[6%] size-2 rounded-full transition-colors duration-300 ${playing ? "bg-accent" : "bg-line"}`}
              aria-hidden
            />
            {/* The verse's sound effects, while the needle is down. */}
            {["BOOM!", "BAP!", "WUB!"].map((s, i) => (
              <span key={s} className={`comic-only sfx sfx-${i + 1}`} aria-hidden>{s}</span>
            ))}
          </div>

          <div className="min-w-0 md:mx-auto md:mt-5 md:max-w-[460px]" aria-live="polite">
            <p className="display text-[clamp(1.35rem,3vw,2rem)]">{rec.title}</p>
            <p className="label mt-2 flex flex-wrap gap-x-3">
              <span>
                {rec.artist} · {rec.year}
              </span>
              {rec.url && !live && (
                <a href={rec.url} target="_blank" rel="noopener" className="text-fg transition-colors hover:text-accent">
                  Spotify ↗
                </a>
              )}
            </p>
          </div>
          {/* Spotify's player, driven by the turntable (see the effect above). */}
          {/* Its space is held from the start, so the crate beside it doesn't jump when it loads. */}
          <div
            ref={host}
            className={`col-span-2 overflow-hidden rounded-[12px] transition-opacity duration-500 md:mx-auto md:max-w-[460px] ${first ? "h-20 md:mt-4" : "h-0"} ${live ? "opacity-100" : "opacity-0"}`}
          />
        </div>

        {/* Crate. On wide screens it fills the turntable column's height exactly: each slot takes an
            equal share, the sleeve sits at the bottom of it and the record peeks out above. */}
        <div className="rise md:hidden" data-reveal>
          <SleeveStack
            records={records}
            current={current}
            onPick={(i) => pick(i)}
            onSwipe={(i) => pick(i, playing)}
            onToggle={toggle}
          />
        </div>
        <div className="relative hidden md:block lg:col-span-7">
          <ul
            className="grid grid-cols-4 gap-x-4 gap-y-5 pt-3 lg:absolute lg:inset-0 lg:grid-rows-[repeat(var(--rows),1fr)] lg:gap-y-3 lg:pt-0"
            style={{ "--rows": Math.ceil(records.length / 4) } as React.CSSProperties}
          >
            {records.map((r, i) => {
              const on = i === current;
              return (
                <li key={r.id} className="rise" data-reveal style={{ "--i": i } as React.CSSProperties}>
                  <button
                    type="button"
                    onClick={() => pick(i)}
                    aria-pressed={on}
                    aria-label={`${r.title} by ${r.artist}, ${r.album} (${r.year})`}
                    className="sleeve group relative block aspect-square w-full lg:aspect-auto lg:h-full"
                  >
                    {/* The record inside, which rises out of the sleeve on hover. */}
                    {!on && (
                      <span
                        className="vinyl sleeve-disc absolute inset-[5%] rounded-full lg:inset-auto lg:top-0 lg:left-[5%] lg:aspect-square lg:w-[90%]"
                        aria-hidden
                      />
                    )}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.cover}
                      alt=""
                      loading="lazy"
                      className={`relative size-full rounded-[6px] object-cover lg:absolute lg:bottom-0 lg:left-0 lg:aspect-square lg:h-auto shadow-[0_6px_18px_rgb(0_0_0/0.18)] transition-[opacity,translate] duration-300 ease-[var(--ease-out)] ${on ? "opacity-35" : "group-hover:-translate-y-0.5"}`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>

        </div>
      </div>
    </div>
  );
}
