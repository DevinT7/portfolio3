"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Entry } from "@/content/site";
import { EntryList } from "./EntryList";
import styles from "./SelectedWork.module.css";

function VoiceWaves() {
  // Interpolate between two curves to draw each ribbon of fine lines.
  return (
    <svg viewBox="0 0 548 338" className="absolute inset-0 size-full" fill="none" stroke="#a2d5ff" strokeWidth=".7" strokeOpacity=".68">
      {Array.from({ length: 44 }, (_, i) => {
        const mix = (start: number, end: number) => Math.round(start + (end - start) * i / 43);
        return (
          <path
            key={i}
            d={`M-10 ${mix(32, 272)} C112 ${mix(-155, 155)} 276 ${mix(271, -133)} 558 ${mix(-62, 76)}
                M-10 ${mix(276, 390)} C185 ${mix(460, 117)} 416 ${mix(100, 432)} 558 ${mix(152, 345)}`}
          />
        );
      })}
    </svg>
  );
}

function Cover({ id }: { id: string }) {
  const screens = id === "interval" ? ["home", "meds"] : ["route", "home"];
  return (
    <span aria-hidden className={styles.frame}>
      <span className={`${styles.art} ${styles[id]}`}>
        {id === "ibm" ? (
          <>
            <VoiceWaves />
            <Image src="/logo/ibm.png" alt="" width={626} height={253} className="relative w-[40%] brightness-0 invert" />
          </>
        ) : id === "refind" ? (
          <Image src="/work/refind.webp" alt="" width={2000} height={988} sizes="(min-width: 1240px) 510px, (min-width: 640px) 44vw, 88vw" className={styles.dashboard} />
        ) : (
          <span className={styles.phones}>
            {screens.map((screen) => (
              <span key={screen} className={styles.phone}>
                <Image src={`/${id}/${screen}.webp`} alt="" fill sizes="(min-width: 1240px) 194px, (min-width: 640px) 17vw, 34vw" />
              </span>
            ))}
          </span>
        )}
      </span>
    </span>
  );
}

const views = {
  Grid: (
    <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <rect x="1" y="1" width="6" height="6" rx="1" />
      <rect x="9" y="1" width="6" height="6" rx="1" />
      <rect x="1" y="9" width="6" height="6" rx="1" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
    </svg>
  ),
  List: (
    <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M1 3h.5M1 8h.5M1 13h.5M5 3h10M5 8h10M5 13h10" />
    </svg>
  ),
};

export function SelectedWork({ items }: { items: Entry[] }) {
  const [view, setView] = useState("Grid");

  // Recalculate the scroll positions of Projects and Leadership after a layout change.
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [view]);

  return (
    <section aria-labelledby="work-label">
      <div className="rise mb-5 flex items-center justify-between gap-2 max-md:pr-14 md:mb-7" data-reveal>
        <h2 id="work-label" className="display flex scroll-mt-20 items-center gap-[0.35em] text-[min(6.25vw,2rem)] md:text-[clamp(2rem,3.3vw,2.5rem)]">
          <svg aria-hidden className="size-[0.74em] text-accent max-[370px]:hidden" viewBox="0 0 28 28" stroke="currentColor" strokeWidth="4">
            <path d="M14 0v28M0 14h28M4 4l20 20M4 24 24 4" />
          </svg>
          Selected work
        </h2>
        <div role="group" aria-label="Selected work layout" className={styles.switcher}>
          {Object.entries(views).map(([name, icon]) => (
            <button type="button" key={name} aria-label={`${name} view`} aria-pressed={view === name} onClick={() => setView(name)}>
              {icon}
            </button>
          ))}
        </div>
      </div>

      <div className="rise" data-reveal>
        {view === "Grid" ? (
          <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 md:gap-y-11 lg:gap-x-7">
            {items.map(({ id, name, what }) => (
              <li key={id}>
                <a href={`#${id}`} className={styles.card}>
                  <Cover id={id} />
                  <span className="mt-4 flex items-center justify-between md:mt-5">
                    <span className="display text-[clamp(1.5rem,2.4vw,1.875rem)]">{name}</span>
                    <svg aria-hidden className={styles.arrow} width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 19 19 5M6 5h13v13" />
                    </svg>
                  </span>
                  <span className="mt-2 block text-muted">{what}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <EntryList items={items} reveal={false} />
        )}
      </div>
    </section>
  );
}
