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
      {!place.photo && <span className={styles.placeholder} />}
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

function Copy({ place }: { place: Place }) {
  return (
    <span className={styles.copy}>
      <strong>{place.name}</strong>
      <span>{[place.cuisine, place.city ?? place.neighborhood].filter(Boolean).join(" · ")}</span>
    </span>
  );
}

function CloseButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.close} aria-label={label} onClick={onClick}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
        <path d="M4 4l12 12M4 16 16 4" />
      </svg>
    </button>
  );
}

function visitMonth(visited: string) {
  return new Date(`${visited}-01T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long", year: "numeric", timeZone: "UTC",
  });
}

export function Rankings({ top, all }: { top: Place[]; all: Place[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const directory = useRef<HTMLDialogElement>(null);
  // The viewer steps through whichever list it was opened from.
  const [places, setPlaces] = useState(top);
  const [index, setIndex] = useState<number | null>(null);
  const selected = index === null ? null : places[index];
  const rest = all.filter((place) => !top.includes(place));
  const mosaic = [...rest.filter((place) => place.photo), ...top.toReversed().filter((place) => place.photo)].slice(0, 4);

  // Wait for the selected restaurant and its close button before moving focus.
  const open = selected !== null;
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  function show(list: Place[], i: number) {
    setPlaces(list);
    setIndex(i);
  }

  function step(direction: number) {
    setIndex((current) => current === null ? null : (current + direction + places.length) % places.length);
  }

  return (
    <>
      <ol className={styles.list} aria-label="My ranked restaurants">
        {top.map((place, i) => (
          <li key={place.id} className={`rise ${i < 3 ? styles.feature : styles.row}`} data-reveal>
            <button
              type="button"
              className={styles.place}
              aria-haspopup="dialog"
              onClick={() => show(top, i)}
            >
              <span className={styles.rank}><span className="sr-only">Rank </span>{i + 1}</span>
              <Photo place={place} sizes={i < 3 ? "(max-width: 700px) 96vw, (max-width: 1240px) 31vw, 380px" : "64px"} />
              <Copy place={place} />
              <Score score={place.score} />
            </button>
          </li>
        ))}
        {rest.length > 0 && (
          <li className={`rise ${styles.row}`} data-reveal>
            <button
              type="button"
              className={`${styles.place} ${styles.more}`}
              aria-haspopup="dialog"
              onClick={() => directory.current?.showModal()}
            >
              <span className={styles.rank} aria-hidden>+</span>
              <span className={`${styles.photo} ${styles.mosaic}`} aria-hidden>
                {mosaic.map((place) => <Photo key={place.id} place={place} sizes="32px" />)}
              </span>
              <span className={styles.copy}>
                <strong>See all {all.length} places</strong>
                <span>{rest.length} more on my list</span>
              </span>
              <span className={styles.arrow} aria-hidden>→</span>
            </button>
          </li>
        )}
      </ol>

      <dialog
        ref={directory}
        className={`${styles.viewer} ${styles.directory}`}
        aria-labelledby="beli-all"
        onClick={(event) => {
          if (event.target === event.currentTarget) directory.current?.close();
        }}
      >
        <div className={styles.sheet}>
          <div className={styles.bar}>
            <h3 id="beli-all">All {all.length} places</h3>
            <CloseButton label="Close all places" onClick={() => directory.current?.close()} />
          </div>
          <ul>
            {all.map((place, i) => (
              <li key={place.id} className={styles.row}>
                <button type="button" className={styles.place} aria-haspopup="dialog" onClick={() => show(all, i)}>
                  <Photo place={place} sizes="64px" />
                  <Copy place={place} />
                  <Score score={place.score} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </dialog>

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
            <CloseButton label="Close restaurant" onClick={() => dialog.current?.close()} />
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
                <span className="label">{places === top ? `Beli · #${index + 1} of ${top.length}` : "Beli"}</span>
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
