"use client";

import { useRef, useState } from "react";
import { TravelMap } from "./TravelMap";
import { PhotoViewer, type ViewerPhoto } from "./PhotoViewer";
import { Tilt } from "@/components/ui/tilt";

type Place = { name: string; lat: number; lon: number };
type Photo = ViewerPhoto & { date?: string; featured?: boolean };

const at = (i: number) => ({ "--i": i }) as React.CSSProperties;

/**
 * The photo grid and the travel map, linked. Click a pin (or a place name) and that
 * place's photos open under the map. Click a photo and it opens full size (see PhotoViewer),
 * with a link that flies the map to where it was taken.
 */
export function Explore({ photos, places, preview = false }: { photos: Photo[]; places: Place[]; preview?: boolean }) {
  const [sel, setSel] = useState<number | null>(null);
  const [viewing, setViewing] = useState<number | null>(null);
  const map = useRef<HTMLDivElement>(null);

  const showOnMap = (p: Photo) => {
    const i = places.findIndex((pl) => pl.name === p.place);
    if (i < 0) return;
    setSel(i);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
  };

  // Pins always have access to every photo. The viewer follows the visible grid in reading order.
  const visible = preview ? photos.filter((p) => p.featured) : photos;
  const portraits = visible.filter((p) => p.h > p.w);
  const landscapes = visible.filter((p) => p.h <= p.w);
  const gallery = [...portraits, ...landscapes];
  const here = sel === null ? [] : photos.filter((p) => p.place === places[sel].name);

  const mapSection = (
    <section aria-label="Map" className={preview ? "mb-10 md:mb-14" : "mt-16 md:mt-28"}>
      {!preview && (
        <div className="rise mb-8 border-b-2 border-accent pb-4" data-reveal>
          <h2 className="display text-[clamp(1.5rem,2.6vw,2rem)]">Where I’ve been</h2>
        </div>
      )}
      <div ref={map} className="rise" data-reveal>
        <TravelMap places={places} selected={sel} onSelect={setSel} />
      </div>

      {/* Photos from the selected place. */}
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out)] ${here.length ? "mt-6 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
        aria-live="polite"
      >
        <div className="overflow-hidden">
          {sel !== null && (
            <>
              <p className="label mb-3">
                {places[sel].name} · {here.length} {here.length === 1 ? "photo" : "photos"}
              </p>
              <ul className="flex flex-wrap gap-3">
                {here.map((p) => (
                  <li key={p.src}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.src} alt={p.alt} loading="lazy" className="h-40 w-auto rounded-[14px] bg-line object-cover md:h-52" />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );

  return (
    <>
      {preview && mapSection}
      <section aria-label="Photos" className="flex flex-col gap-4">
        {/* Portraits and landscapes each get one shared shape so rows line up. */}
        {[
          // Four portraits sit in a 2x2 / 4-up grid; otherwise three across.
          { list: portraits, cols: portraits.length % 4 === 0 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3", shape: "aspect-[3/4]" },
          { list: landscapes, cols: "sm:grid-cols-2 lg:grid-cols-3", shape: "aspect-[4/3]" },
        ].filter(({ list }) => list.length).map(({ list, cols, shape }) => (
          <ul key={cols} className={`grid grid-cols-2 gap-x-3 gap-y-4 md:gap-4 ${cols}`}>
            {list.map((p, i) => {
              // A lone last photo on the desktop row becomes a wide banner instead of leaving a gap.
              const wide = cols.includes("lg:grid-cols-3") && list.length % 3 === 1 && i === list.length - 1;
              return (
                <li key={p.src} className={`rise ${wide ? "lg:col-span-3" : ""} ${list.length % 2 === 1 && i === list.length - 1 ? "col-span-2 sm:col-span-1" : ""}`} data-reveal style={at(i)}>
                  <figure>
                    <Tilt className="tilt" rotationFactor={5} springOptions={{ stiffness: 220, damping: 22 }}>
                    <button
                      type="button"
                      onClick={() => setViewing(gallery.indexOf(p))}
                      aria-label={`${p.caption}: view larger`}
                      className="group block w-full cursor-zoom-in rounded-[20px] text-left outline-offset-4"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.src}
                        alt={p.alt}
                        width={p.w}
                        height={p.h}
                        loading="lazy"
                        data-photo={p.src}
                        className={`w-full rounded-[20px] bg-line object-cover ${wide ? "lg:aspect-[21/9]" : shape} ${list.length % 2 === 1 && i === list.length - 1 ? "max-sm:aspect-[16/9]" : ""}`}
                      />
                      <figcaption className="label mt-2 flex flex-wrap justify-between gap-x-3 transition-colors group-hover:text-accent">
                        <span>{p.caption}</span>
                        {p.date && <span className="tabular-nums opacity-70">{p.date}</span>}
                      </figcaption>
                    </button>
                    </Tilt>
                  </figure>
                </li>
              );
            })}
          </ul>
        ))}
      </section>

      {!preview && mapSection}

      {viewing !== null && (
        <PhotoViewer
          photos={gallery}
          index={viewing}
          canMap={(p) => places.some((pl) => pl.name === p.place)}
          onNav={setViewing}
          onClose={() => setViewing(null)}
          onMap={(p) => {
            setViewing(null);
            showOnMap(p);
          }}
        />
      )}
    </>
  );
}
