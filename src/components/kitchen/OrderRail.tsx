"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Recipe } from "@/content/kitchen";
import styles from "./Kitchen.module.css";

type Dish = Recipe & { photo: string | null };
const pad = (n: number) => String(n).padStart(2, "0");

function FoodPhoto({ dish, large = false }: { dish: Dish; large?: boolean }) {
  return (
    <span className={styles.photo}>
      {dish.photo ? (
        <Image
          fill
          src={dish.photo}
          alt={large ? dish.title : ""}
          sizes={large
            ? "(max-width: 680px) 90vw, (max-width: 1240px) 40vw, 460px"
            : "(max-width: 680px) 40vw, (max-width: 1240px) 20vw, 235px"}
          style={{ objectFit: "cover", objectPosition: `50% ${dish.photoY ?? 50}%` }}
        />
      ) : (
        <svg viewBox="0 0 120 110" aria-hidden="true">
          <use href={`/kitchen/art.svg#kb-${dish.illustration}`} />
        </svg>
      )}
    </span>
  );
}

function CheckMark() {
  return (
    <svg className={styles.check} viewBox="0 0 34 25" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M26 5C18 0 2 4 2 14S24 28 29 15Q31 10 28 9M10 13l5 5Q23 8 33 2" />
    </svg>
  );
}

function Receipt({ dish }: { dish: Dish }) {
  const [directions, setDirections] = useState(false);
  return (
    <article className={styles.receipt} aria-label={dish.title}>
      <div className={styles.summary}>
        <FoodPhoto dish={dish} large />
        <h3>{dish.title}</h3>
        {dish.makes && <p>Makes {dish.makes}</p>}
      </div>
      <div>
        <div className={styles.parts}>
          <button type="button" aria-pressed={!directions} onClick={() => setDirections(false)}>Ingredients</button>
          {!!dish.steps?.length && (
            <button type="button" aria-pressed={directions} onClick={() => setDirections(true)}>Directions</button>
          )}
        </div>
        <div className={styles.instructions} aria-live="polite">
          {directions && dish.steps ? (
            <ol>
              {dish.steps.map((step) => <li key={step}>{step}</li>)}
            </ol>
          ) : (
            <ul>
              {dish.ingredients.map(([amount, ingredient]) => (
                <li key={ingredient}><span>{ingredient}</span>{amount && <b>{amount}</b>}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </article>
  );
}

export function OrderRail({ recipes }: { recipes: Dish[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const kitchen = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLOListElement>(null);

  function choose(next: number | null) {
    setIndex(next);
    requestAnimationFrame(() => {
      if (next === null && index !== null) {
        rail.current?.querySelectorAll("button")[index]?.focus();
        return;
      }
      const stage = kitchen.current;
      if (!stage) return;
      stage.querySelector<HTMLButtonElement>("button[aria-pressed=true]")?.focus({ preventScroll: true });
      const { top, bottom } = stage.getBoundingClientRect();
      if (top < 72 || bottom > window.innerHeight) stage.scrollIntoView({ block: "start" });
    });
  }

  return (
    <div
      ref={kitchen}
      className={`rise ${styles.kitchen}`}
      data-reveal
      onKeyDown={(event) => { if (event.key === "Escape" && index !== null) choose(null); }}
    >
      {index === null ? (
        <ol ref={rail} aria-label="Recipes" className={styles.rail}>
          {recipes.map((dish, i) => (
            <li key={dish.id}>
              <button type="button" className={styles.ticket} onClick={() => choose(i)} aria-label={`View ${dish.title} recipe`}>
                <span className={styles.slip}>
                  <span className={styles.order}>Order #{pad(i + 1)} <CheckMark /></span>
                  <FoodPhoto dish={dish} />
                  <strong>{dish.title}</strong>
                  <span className={styles.link}>View recipe <span aria-hidden>↗</span></span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <div className={styles.detail}>
          <Receipt key={recipes[index].id} dish={recipes[index]} />
          <div className={`label ${styles.controls}`}>
            <button type="button" onClick={() => choose(null)}>← All recipes</button>
            <span aria-live="polite">
              <span className="sr-only">{recipes[index].title} </span>
              {pad(index + 1)} / {pad(recipes.length)}
            </span>
            {recipes.length > 1 && (
              <button type="button" onClick={() => choose((index + 1) % recipes.length)}>Next →</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
