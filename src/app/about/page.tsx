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
  const { places, photos } = site.about;

  return (
    <PageTransition>
    <div id="page" className="relative mx-auto flex min-h-dvh max-w-[1240px] flex-col px-4 md:px-8">
      <ScrollEffects />
      <NavOrigin />

      <header
        className="rise flex h-16 items-center justify-between md:h-20"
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
          <h1 className="display rise text-[clamp(3rem,6.5vw,5rem)]" data-reveal>
            About
          </h1>
          <nav aria-label="About sections" className="rise flex flex-wrap gap-x-5 md:gap-x-7" data-reveal>
            {[
              ["music-label", "Music"],
              ...(restaurants.length ? [["beli", "Beli"]] : []),
              ["travel-label", "Travel"],
              ...(site.about.kitchen.length ? [["kitchen-label", "Kitchen"]] : []),
            ].map(([id, label]) => (
              <a key={id} href={`#${id}`} className="label inline-flex min-h-11 items-center gap-1 text-fg hover:text-accent">
                {label} <span aria-hidden className="text-accent">↓</span>
              </a>
            ))}
          </nav>
        </section>

        <Music />
        <Beli />
        <Chapter id="travel-label" title="Travel" note={`Been to · ${places.length}`}>
          <Explore photos={photos} places={places} />
        </Chapter>
        <Kitchen />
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
