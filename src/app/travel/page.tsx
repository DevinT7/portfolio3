import type { Metadata } from "next";
import Link from "next/link";
import { Explore } from "@/components/Explore";
import { NavOrigin } from "@/components/NavOrigin";
import { PageTransition } from "@/components/PageTransition";
import { ScrollEffects } from "@/components/ScrollEffects";
import { SiteDock } from "@/components/SiteDock";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Travel — Devin Thenuwara",
  description: "Photos from my travels, from Austin to Sri Lanka.",
};

export default function Travel() {
  const { photos, places } = site.about;

  return (
    <PageTransition>
      <div id="page" className="relative mx-auto max-w-[1240px] px-4 md:px-8">
        <ScrollEffects />
        <NavOrigin />
        <header className="rise flex h-16 items-center pl-16 md:h-20 md:pl-24 min-[1440px]:pl-0" data-reveal>
          <Link href="/about" transitionTypes={["nav-back"]} className="label py-3 text-fg hover:text-accent">
            ← About
          </Link>
        </header>
        <SiteDock current="about" />

        <main>
          <div className="rise mb-8 pt-10 md:mb-10 md:pt-16" data-reveal>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4">
              <h1 className="display text-[clamp(3rem,6.5vw,5rem)]">Travel</h1>
              <div className="label flex items-center gap-3 md:gap-5">
                <span>{places.length} places</span>
                <a href="#photos" className="py-3 text-fg hover:text-accent">
                  {photos.length} photos <span aria-hidden className="text-accent">↓</span>
                </a>
              </div>
            </div>
            <span className="chapter-rule block h-[2px] bg-accent" aria-hidden />
          </div>
          <Explore photos={photos} places={places} />
        </main>

        <footer className="flex items-center justify-between py-16 md:py-24">
          <Link href="/about" transitionTypes={["nav-back"]} className="label py-3 text-fg hover:text-accent">
            ← Back to About
          </Link>
          <p className="label">© {new Date().getFullYear()}</p>
        </footer>
      </div>
    </PageTransition>
  );
}
