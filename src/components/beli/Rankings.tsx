"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Restaurant } from "@/content/restaurants";
import styles from "./Beli.module.css";

type Place = Restaurant & { photo: string | null };

function Score({ score }: { score: number }) {
  return (
    <span className={styles.score}>
      <span className="sr-only">Rated </span>{score.toFixed(1)}<span className="sr-only"> out of 10</span>
    </span>
  );
}

function Photo({ place, sizes, alt = "" }: { place: Place; sizes: string; alt?: string }) {
  return (
    <span className={styles.photo}>
      {place.photo && (
        <Image
          fill
          src={place.photo}
          alt={alt}
          sizes={sizes}
          style={{ objectFit: "cover", objectPosition: `50% ${place.photoY ?? 50}%` }}
        />
      )}
    </span>
  );
}

function visitMonth(visited: string) {
  return new Date(`${visited}-01T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long", year: "numeric", timeZone: "UTC",
  });
}

export function Rankings({ places }: { places: Place[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const selected = index === null ? null : places[index];

  // Wait for the selected restaurant and its close button before moving focus.
  const open = selected !== null;
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  function step(direction: number) {
    setIndex((current) => current === null ? null : (current + direction + places.length) % places.length);
  }

  return (
    <>
      <ol className={styles.list} aria-label="My ranked restaurants">
        {places.map((place, i) => (
          <li key={place.id} className={`rise ${i < 3 ? styles.feature : styles.row}`} data-reveal>
            <button
              type="button"
              className={styles.place}
              aria-haspopup="dialog"
              onClick={() => setIndex(i)}
            >
              <span className={styles.rank}><span className="sr-only">Rank </span>{i + 1}</span>
              <Photo place={place} sizes={i < 3 ? "(max-width: 700px) 96vw, (max-width: 1240px) 31vw, 380px" : "64px"} />
              <span className={styles.copy}>
                <strong>{place.name}</strong>
                <span>{[place.cuisine, place.city ?? place.neighborhood].filter(Boolean).join(" · ")}</span>
              </span>
              <Score score={place.score} />
            </button>
          </li>
        ))}
      </ol>

      <dialog
        ref={dialog}
        className={styles.viewer}
        aria-labelledby="beli-name"
        onClose={() => setIndex(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}
      >
        {selected && index !== null && (
          <div className={styles.detail}>
            <button type="button" className={styles.close} aria-label="Close restaurant" onClick={() => dialog.current?.close()}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
                <path d="M4 4l12 12M4 16 16 4" />
              </svg>
            </button>
            <div aria-live="polite" aria-atomic="true">
              {selected.photo && (
                <Photo
                  key={selected.id}
                  place={selected}
                  sizes="(max-width: 580px) 94vw, 520px"
                  alt={selected.photoAlt ?? `Food at ${selected.name}`}
                />
              )}
              <div className={styles.info}>
                <span className="label">Beli · #{index + 1} of {places.length}</span>
                <Score score={selected.score} />
                <h3 id="beli-name">{selected.name}</h3>
                <p>{[selected.cuisine, selected.neighborhood, selected.city].filter(Boolean).join(" · ")}</p>
                {selected.visited && <p>Visited {visitMonth(selected.visited)}</p>}
                {selected.note && <blockquote>{selected.note}</blockquote>}
              </div>
            </div>
            <div className={styles.actions}>
              {selected.mapsUrl && (
                <a href={selected.mapsUrl} target="_blank" rel="noopener noreferrer">
                  Google Maps <span aria-hidden>↗</span>
                </a>
              )}
              {places.length > 1 && (
                <>
                  <button type="button" aria-label="Previous restaurant" onClick={() => step(-1)}>←</button>
                  <button type="button" aria-label="Next restaurant" onClick={() => step(1)}>→</button>
                </>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
