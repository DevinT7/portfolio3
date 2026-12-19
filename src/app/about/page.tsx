import type { Metadata } from "next";
import Link from "next/link";
import { ScrollEffects } from "@/components/ScrollEffects";
import { NavOrigin } from "@/components/NavOrigin";
import { PageTransition } from "@/components/PageTransition";
import { SiteDock } from "@/components/SiteDock";
import { Explore } from "@/components/Explore";
import { Music } from "@/components/music/Music";
import { Beli } from "@/components/beli/Beli";
import { restaurants } from "@/content/restaurants";
import { Kitchen } from "@/components/kitchen/Kitchen";
import { Chapter } from "@/components/Chapter";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "About — Devin Thenuwara",
  description: site.about.line,
};

export default function About() {
  const { places, photos, kitchen } = site.about;
  const hasFood = restaurants.length > 0 || kitchen.length > 0;

  return (
    <PageTransition>
    <div id="page" className="relative mx-auto flex min-h-dvh max-w-[1240px] flex-col px-4 md:px-8">
      <ScrollEffects />
      <NavOrigin />

      <header
        className="rise flex h-16 items-center justify-between md:h-20 md:pl-24 min-[1440px]:pl-0"
        data-reveal
      >
        <Link
          href="/"
          transitionTypes={["nav-back"]}
          className="label hidden origin-left text-fg transition-[color,transform] duration-300 ease-[var(--ease-out)] hover:scale-105 hover:text-accent md:inline-block"
        >
          ← {site.name}
        </Link>
      </header>
      <SiteDock current="about" />

      {/* The first chapter sits under the heading's own bottom padding, not a chapter gap on top of it. */}
      <main className="flex-1 [&>section:first-child+section]:mt-0 [&_h2]:scroll-mt-20">
        <section className="flex flex-wrap items-baseline justify-between gap-4 pt-10 pb-12 md:pt-16 md:pb-16">
          <div className="rise" data-reveal>
            <h1 className="display text-[clamp(2.25rem,6.5vw,5rem)]">
              Outside of <span className="serif">work.</span>
            </h1>
            <p className="mt-4 text-base text-muted md:text-lg">
              What I’m listening to, where I’m eating, and where I’ve been.
            </p>
          </div>
          <nav aria-label="About sections" className="rise flex flex-wrap gap-x-5 md:gap-x-7" data-reveal>
            {[
              ["music-label", "Music"],
              ...(hasFood ? [["food", "Food"]] : []),
              ["travel-label", "Travel"],
            ].map(([id, label]) => (
              <a key={id} href={`#${id}`} className="label inline-flex min-h-11 items-center gap-1 text-fg hover:text-accent">
                {label} <span aria-hidden className="text-accent">↓</span>
              </a>
            ))}
          </nav>
        </section>

        <Music />
        {hasFood && (
          <Chapter
            id="food"
            title="Food"
            note={
              <span className="-my-3 inline-flex gap-5">
                {restaurants.length > 0 && <a href="#beli" className="py-3 hover:text-accent">Beli ↓</a>}
                {kitchen.length > 0 && <a href="#kitchen-label" className="py-3 hover:text-accent">Kitchen ↓</a>}
              </span>
            }
          >
            <div className="space-y-14 md:space-y-20">
              <Beli />
              <Kitchen />
            </div>
          </Chapter>
        )}
        <Chapter id="travel-label" title="Travel" note={`Been to · ${places.length}`}>
          <Explore photos={photos} places={places} preview />
          <Link
            href="/travel"
            transitionTypes={["nav-forward"]}
            className="group mt-6 flex items-center justify-between border-y border-line py-5 text-xl font-bold tracking-tight transition-colors hover:text-accent md:text-2xl"
          >
            View all {photos.length} photos
            <span aria-hidden className="text-accent transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </Chapter>
      </main>

      <footer
        className="rise flex items-end justify-between py-16 md:py-24"
        data-reveal
      >
        <Link
          href="/"
          transitionTypes={["nav-back"]}
          className="label inline-block origin-left text-fg transition-[color,transform] duration-300 ease-[var(--ease-out)] hover:scale-105 hover:text-accent"
        >
          ← Back
        </Link>
        <p className="label">© {new Date().getFullYear()}</p>
      </footer>
    </div>
    </PageTransition>
  );
}
