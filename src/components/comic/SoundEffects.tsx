"use client";

import { useEffect } from "react";

/**
 * In the verse, a click on the page pops a comic sound effect at the pointer. The words come from
 * the nearest `data-sfx` ("BOOM! WUB!"), so each section has its own. Styles: about/comic.css.
 */
export function SoundEffects() {
  useEffect(() => {
    let turn = 0;
    const pop = (e: MouseEvent) => {
      // Keyboard "clicks" have no position (detail 0).
      if (!e.detail || !document.documentElement.hasAttribute("data-verse")) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const target = e.target as Element;
      if (!target.closest("#page") || target.closest("dialog")) return;
      const words = (target.closest("[data-sfx]")?.getAttribute("data-sfx") ?? "THWIP!").split(" ");
      const el = document.createElement("span");
      el.className = "sfx-pop";
      el.setAttribute("aria-hidden", "true");
      el.textContent = words[turn % words.length];
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY}px`;
      el.style.setProperty("--lean", `${turn % 2 ? 9 : -11}deg`);
      turn++;
      document.body.append(el);
      setTimeout(() => el.remove(), 650);
    };
    document.addEventListener("click", pop);
    return () => document.removeEventListener("click", pop);
  }, []);
  return null;
}
