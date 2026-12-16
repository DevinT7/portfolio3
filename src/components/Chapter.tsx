import type { ReactNode } from "react";

/**
 * A titled part of a page, headed like the home page's Work and Projects: the name, a mono note on
 * the right, and an accent rule that draws across as it scrolls in (see `.chapter-rule`).
 */
export function Chapter({ id, title, note, children }: { id: string; title: string; note: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-16 md:mt-28">
      <div className="rise mb-8 md:mb-10" data-reveal>
        <div className="mb-4 flex items-baseline justify-between gap-6">
          <h2 id={id} className="display text-[clamp(1.5rem,2.6vw,2rem)]">
            {title}
          </h2>
          <span className="label">{note}</span>
        </div>
        <span className="chapter-rule block h-[2px] bg-accent" aria-hidden />
      </div>
      {children}
    </section>
  );
}
