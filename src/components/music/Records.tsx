"use client";

import { useEffect, useRef, useState } from "react";
import type { Track } from "@/lib/spotify";

type Decade = { decade: number; n: number };

const DROP_MS = 450; // arm lifts, record swaps, then the needle drops
const SEGMENTS = 10; // lights per decade meter

/**
 * A turntable and a crate. The crate holds one sleeve per album; pick one and the arm lifts, the
 * record swaps onto the platter and the needle drops. Click the record to lift or drop the needle.
 * The needle first drops when the section scrolls into view. Spins at 33⅓ rpm; still under
 * reduced motion.
 */
export function Records({ records, decades, total, sample }: { records: Track[]; decades: Decade[]; total: number; sample: boolean }) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLElement>(null);
  const drop = useRef<number | undefined>(undefined);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        drop.current = window.setTimeout(() => setPlaying(true), 600);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(drop.current);
    };
  }, []);

  const pick = (i: number) => {
    window.clearTimeout(drop.current);
    if (i === current) return setPlaying(true);
    setPlaying(false);
    setCurrent(i);
    drop.current = window.setTimeout(() => setPlaying(true), DROP_MS);
  };

  const rec = records[current];
  const max = Math.max(...decades.map((d) => d.n));
  const top = decades.find((d) => d.n === max)!;

  return (
    <section ref={root} aria-labelledby="music-label" className="mb-16 md:mb-24">
      <h2 id="music-label" className="label rise mb-6" data-reveal>
        On repeat · {sample ? "sample" : "via Spotify"}
      </h2>

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Turntable */}
        <div className="rise lg:col-span-5" data-reveal>
          <div className="turntable relative mx-auto aspect-square w-full max-w-[460px] rounded-[28px]">
            <div className="platter absolute rounded-full" style={{ left: "4%", top: "12%", width: "80%", height: "80%" }} />
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? `Lift the needle off ${rec.title}` : `Play ${rec.title}`}
              className="absolute rounded-full"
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
          </div>

          <div className="mx-auto mt-5 max-w-[460px]" aria-live="polite">
            <p className="display text-[clamp(1.5rem,3vw,2rem)]">{rec.title}</p>
            <p className="label mt-2 flex flex-wrap gap-x-3">
              <span>
                {rec.artist} · {rec.year}
              </span>
              {rec.url && (
                <a href={rec.url} target="_blank" rel="noopener" className="text-fg transition-colors hover:text-accent">
                  Spotify ↗
                </a>
              )}
            </p>
          </div>
        </div>

        {/* Crate + decades */}
        <div className="flex flex-col justify-between gap-12 lg:col-span-7">
          <ul className="grid grid-cols-3 gap-x-3 gap-y-6 pt-3 sm:grid-cols-4 md:gap-x-4">
            {records.map((r, i) => {
              const on = i === current;
              return (
                <li key={r.id} className="rise" data-reveal style={{ "--i": i } as React.CSSProperties}>
                  <button
                    type="button"
                    onClick={() => pick(i)}
                    aria-pressed={on}
                    aria-label={`${r.title} by ${r.artist}, ${r.album} (${r.year})`}
                    className="sleeve group relative block aspect-square w-full"
                  >
                    {/* The record inside, which rises out of the sleeve on hover. */}
                    {!on && <span className="vinyl sleeve-disc absolute inset-[5%] rounded-full" aria-hidden />}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.cover}
                      alt=""
                      loading="lazy"
                      className={`relative size-full rounded-[6px] object-cover shadow-[0_6px_18px_rgb(0_0_0/0.18)] transition-[opacity,translate] duration-300 ease-[var(--ease-out)] ${on ? "opacity-35" : "group-hover:-translate-y-0.5"}`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="rise" data-reveal>
            <p className="label mb-3">
              By decade · {Math.round((top.n / total) * 100)}% {String(top.decade).slice(2)}s
            </p>
            {/* A level meter per decade: segments light up with its share of your top tracks. */}
            <ul className="flex justify-between gap-2" aria-label="Top tracks by decade">
              {decades.map((d) => {
                const lit = d.n ? Math.max(1, Math.round((d.n / max) * SEGMENTS)) : 0;
                return (
                  <li key={d.decade} className="flex flex-col items-center gap-2" aria-label={`${d.decade}s: ${d.n} of ${total}`}>
                    <span className="flex flex-col-reverse gap-[3px]" aria-hidden>
                      {Array.from({ length: SEGMENTS }, (_, k) => (
                        <span
                          key={k}
                          className={`meter block h-[5px] w-7 rounded-[1.5px] md:w-9 ${k < lit ? (d === top ? "bg-accent" : "bg-fg/45") : "bg-line"}`}
                          data-lit={k < lit || undefined}
                          style={{ "--k": k } as React.CSSProperties}
                        />
                      ))}
                    </span>
                    <span className="label">{String(d.decade).slice(2)}s</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
