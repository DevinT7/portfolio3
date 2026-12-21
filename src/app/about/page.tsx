import type { Metadata } from "next";
import Link from "next/link";
import { ScrollEffects } from "@/components/ScrollEffects";
import { NavOrigin } from "@/components/NavOrigin";
import { PageTransition } from "@/components/PageTransition";
import { SiteDock } from "@/components/SiteDock";
import { Music } from "@/components/music/Music";
import { Beli } from "@/components/beli/Beli";
import { restaurants } from "@/content/restaurants";
import { Kitchen } from "@/components/kitchen/Kitchen";
import { Chapter } from "@/components/Chapter";
import { site } from "@/content/site";
import { Speaker } from "@/components/comic/Speaker";
import { SoundEffects } from "@/components/comic/SoundEffects";
import { TravelPass } from "./TravelPass";
import "./comic.css";

export const metadata: Metadata = {
  title: "About — Devin Thenuwara",
  description: site.about.line,
};

export default function About() {
  const { kitchen } = site.about;
  const hasFood = restaurants.length > 0 || kitchen.length > 0;
  const navLink = "label inline-flex min-h-11 items-center gap-1 text-fg hover:text-accent";

  return (
    <PageTransition>
    <div id="page" className="comic-page relative mx-auto flex min-h-dvh max-w-[1240px] flex-col px-4 md:px-8">
      <ScrollEffects />
      <SoundEffects />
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
        <section className="comic-panel comic-cover flex flex-wrap items-baseline justify-between gap-4 pt-10 pb-12 md:pt-16 md:pb-16">
          {/* In the verse this is the comic's cover (see comic.css). */}
          <p className="comic-only comic-corner">Austin, TX · Free!</p>
          <h1 className="display rise text-[clamp(3rem,6.5vw,5rem)]" data-reveal>
            About<span className="comic-only"> Devin!</span>
          </h1>
          <Speaker hero="cover">Hey! Welcome to <em>my</em> universe!</Speaker>
          <nav aria-label="About sections" className="rise flex flex-wrap gap-x-5 md:gap-x-7" data-reveal>
            <a href="#music-label" className={navLink}>
              Music <span aria-hidden className="text-accent">↓</span>
            </a>
            {hasFood && (
              <a href="#food" className={navLink}>
                Food <span aria-hidden className="text-accent">↓</span>
              </a>
            )}
            <Link href="/travel" transitionTypes={["nav-forward"]} className={navLink}>
              Travel <span aria-hidden className="text-accent">→</span>
            </Link>
          </nav>
        </section>

        <Music />
        {hasFood && (
          <Chapter
            id="food"
            title="Food"
            className="comic-panel comic-food"
            sfx="NOM! CRUNCH! YUM!"
            speaker={<Speaker hero="food" flip>These are the places I <em>love</em> to eat!</Speaker>}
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
        <section className="comic-panel comic-travel" data-sfx="WHOOSH!">
          <Speaker hero="travel">And these are the places I’ve <em>swung</em> by!</Speaker>
          <TravelPass places={site.about.places.length} photos={site.about.photos.length} />
        </section>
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
        <p className="comic-only comic-tbc" aria-hidden>To be continued…</p>
        <p className="label">© {new Date().getFullYear()}</p>
      </footer>
    </div>
    </PageTransition>
  );
}
