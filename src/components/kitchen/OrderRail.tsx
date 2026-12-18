"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import type { Recipe } from "@/content/kitchen";
import styles from "./Kitchen.module.css";

type Dish = Recipe & { photo: string | null };
const pad = (n: number) => String(n).padStart(2, "0");

function fitRecipe(stage: HTMLElement, behavior: ScrollBehavior) {
  const { top, bottom } = stage.getBoundingClientRect();
  if (top < 72 || bottom > window.innerHeight) stage.scrollIntoView({ block: "start", behavior });
}

function fitRail(stage: HTMLElement, rail: HTMLElement) {
  // Near the footer the shorter rail can leave the current scroll position
  // past the end of the page. Move there smoothly before removing the recipe.
  const root = document.documentElement;
  const heightLost = stage.offsetHeight - rail.offsetHeight;
  const lastScroll = root.scrollHeight - root.clientHeight - heightLost;
  const margin = parseFloat(getComputedStyle(stage).scrollMarginTop);
  const top = window.scrollY + stage.getBoundingClientRect().top - margin;
  const target = Math.min(top, lastScroll);
  if (target < window.scrollY) window.scrollTo({ top: target, behavior: "smooth" });
}

type TicketMotion = "pull" | "return";

// Both directions meet at the same pose just below the rail. Measure it
// each time since Next, resizing or a different recipe can change the target.
function animateTicket(
  stage: HTMLElement, rail: HTMLOListElement, index: number, detail: HTMLDivElement,
  motion: TicketMotion, finish: () => void,
) {
  const returning = motion === "return";
  const ticket = rail.querySelectorAll("button")[index];
  const receipt = detail.querySelector("article")!;
  const crop = receipt.querySelector<HTMLElement>(`.${styles.crop}`)!;
  const heading = receipt.querySelector("h3")!;
  const drop = Math.min(58, ticket.offsetHeight * .15);
  const tilt = ticket.getBoundingClientRect().left < rail.getBoundingClientRect().left + rail.offsetWidth / 2 ? -1 : 1;
  const hanging = { transform: getComputedStyle(ticket).transform, zIndex: 1 };
  const loose = { transform: `translateY(${drop}px)`, zIndex: 3 };
  const slide = ticket.animate(returning ? [
    // Start in front of the row below, then tuck behind our own strip.
    { ...loose, easing: "ease-in" },
    { transform: `translateY(${drop * .58}px) rotate(${tilt * 1.5}deg)`, zIndex: 3, offset: .28, easing: "ease-out" },
    { transform: `translateY(-3px) rotate(${-tilt * 2.2}deg)`, zIndex: 1, offset: .6, easing: "ease-out" },
    hanging,
  ] : [
    { ...hanging, easing: "ease-in" },
    // The top stays caught while the bottom lifts towards the viewer.
    {
      transform: `perspective(900px) translateY(3px) rotateX(11deg) rotate(${tilt * 1.5}deg)`,
      zIndex: 1, offset: .35, easing: "cubic-bezier(.3,0,.3,1)",
    },
    // Clear the next row's strip on narrow screens.
    {
      transform: `translateY(${drop * 1.24}px) rotate(${tilt * 3}deg) scale(1.035)`,
      zIndex: 3, offset: .78, easing: "ease-out",
    },
    loose,
  ], { duration: 285, fill: "both" });
  const animations = [slide];

  function morph() {
    const slip = ticket.getBoundingClientRect();
    const paper = receipt.getBoundingClientRect();
    const from = ticket.querySelector(`.${styles.photo}`)!.getBoundingClientRect();
    const to = crop.getBoundingClientRect();
    const title = heading.getBoundingClientRect();
    const label = ticket.querySelector("strong")!.getBoundingClientRect();
    const start = {
      left: `${from.left - to.left}px`,
      top: `${from.top - to.top}px`,
      width: `${from.width}px`,
      height: `${from.height}px`,
    };
    const inset = [slip.top - paper.top, paper.right - slip.right, paper.bottom - slip.bottom, slip.left - paper.left];
    const unfold: KeyframeAnimationOptions = {
      duration: returning ? 395 : 485,
      easing: returning ? "cubic-bezier(.58,0,.26,1)" : "cubic-bezier(.22,.72,.18,1)",
      direction: returning ? "reverse" : "normal",
      fill: "both",
    };
    const reveal = receipt.animate({ clipPath: [`inset(${inset.join("px ")}px)`, "inset(0px)"] }, unfold);
    detail.style.opacity = "1";
    ticket.style.visibility = "hidden";
    animations.push(
      reveal,
      rail.animate({ opacity: [1, 0] }, { ...unfold, duration: 230, delay: returning ? 90 : 0 }),
      // Use the same layout offsets for both elements so the heading
      // can't run a compositor frame ahead of the changing photo crop.
      crop.animate([start, { left: "0px", top: "0px", width: "100%", height: "100%" }], unfold),
      heading.animate({
        left: [start.left, "0px"],
        top: [`${label.top - title.top}px`, "0px"],
        transform: [`scale(${label.width / title.width})`, "none"],
      }, unfold),
    );
    detail.querySelectorAll("p, [data-reveal-recipe]").forEach((part, i) => {
      animations.push(part.animate(
        [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
        { ...unfold, duration: returning ? 125 : 240, delay: returning ? 0 : 110 + i * 40, easing: "ease-out" },
      ));
    });
    if (returning) fitRail(stage, rail);
    else fitRecipe(stage, "smooth");
    reveal.onfinish = () => {
      if (!returning) return finish();
      detail.style.opacity = "0";
      ticket.style.removeProperty("visibility");
      slide.play();
    };
  }

  if (returning) {
    slide.pause();
    slide.currentTime = 0;
    slide.onfinish = finish;
    morph();
  } else {
    slide.onfinish = morph;
  }
  return () => {
    ticket.style.removeProperty("visibility");
    detail.style.removeProperty("opacity");
    for (const animation of animations) {
      animation.onfinish = null;
      animation.cancel();
    }
  };
}

function FoodPhoto({ dish, large = false }: { dish: Dish; large?: boolean }) {
  return (
    <span className={styles.photo}>
      <span className={styles.crop}>
        {dish.photo ? (
          <Image
            fill
            src={dish.photo}
            loading={large ? "eager" : "lazy"}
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
      <div data-reveal-recipe>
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
  const [motion, setMotion] = useState<TicketMotion | null>(null);
  const kitchen = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const detail = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<number | null>(null);

  // The rail is inert during the return. Wait for React to enable the
  // buttons before focusing the ticket, even when the recipe changed via Next.
  useLayoutEffect(() => {
    if (index === null && returnFocus.current !== null) {
      rail.current?.querySelectorAll("button")[returnFocus.current]?.focus();
    }
    returnFocus.current = index;
  }, [index]);

  useLayoutEffect(() => {
    if (!motion || index === null || !kitchen.current || !rail.current || !detail.current) return;
    return animateTicket(kitchen.current, rail.current, index, detail.current, motion, () => {
      setMotion(null);
      if (motion === "return") setIndex(null);
    });
  }, [index, motion]);

  function choose(next: number | null) {
    if (motion === "return") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Escape during the initial pull cancels it immediately.
    if (next === null && motion === null && !reduced) {
      setMotion("return");
      return;
    }
    const animate = index === null && next !== null && !reduced;
    setMotion(animate ? "pull" : null);
    setIndex(next);
    if (next === null) return;
    requestAnimationFrame(() => {
      const stage = kitchen.current;
      if (!stage) return;
      stage.querySelector<HTMLButtonElement>("button[aria-pressed=true]")?.focus({ preventScroll: true });
      if (!animate) fitRecipe(stage, "instant");
    });
  }

  return (
    <div
      ref={kitchen}
      className={`rise ${styles.kitchen}`}
      data-reveal
      onKeyDown={(event) => { if (event.key === "Escape" && index !== null) choose(null); }}
    >
      {(index === null || motion !== null) && (
        <ol ref={rail} aria-label="Recipes" className={styles.rail} inert={motion !== null}>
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
      )}
      {index !== null && (
        <div ref={detail} className={styles.detail}>
          <Receipt key={recipes[index].id} dish={recipes[index]} />
          <div className={`label ${styles.controls}`} data-reveal-recipe>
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
