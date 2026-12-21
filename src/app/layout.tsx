import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk, IBM_Plex_Mono, Source_Serif_4, Silkscreen, VT323, Bangers, Comic_Neue } from "next/font/google";
import { Presence } from "@/components/Presence";
import { Spidey } from "@/components/Spidey";
import "./globals.css";

const grotesk = Schibsted_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  style: ["italic"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

// Pixel faces for the verse chat's Spidey Tracker (Ask.tsx).
const silkscreen = Silkscreen({ variable: "--font-pixel", subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const vt323 = VT323({ variable: "--font-crt", subsets: ["latin"], weight: "400", display: "swap" });

// Lettering for the verse's comic pages (about/comic.css). Not preloaded: most visits never use it.
const bangers = Bangers({ variable: "--font-comic", subsets: ["latin"], weight: "400", display: "swap", preload: false });
const comicNeue = Comic_Neue({ variable: "--font-comic-body", subsets: ["latin"], weight: "700", style: ["normal", "italic"], display: "swap", preload: false });

const BOOT = `(function(){
var d=document.documentElement,intro=false;
d.classList.add('js');
try{
  var t=localStorage.getItem('theme');
  if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
  d.setAttribute('data-theme',t);
  if(localStorage.getItem('verse')==='1')d.setAttribute('data-verse','');
}catch(e){}
try{
  intro=!localStorage.getItem('intro')&&!location.hash&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  localStorage.setItem('intro','1');
}catch(e){}
if(intro)d.classList.add('intro');
setTimeout(function(){
  d.classList.remove('intro','intro-play');
  document.querySelectorAll('[data-reveal]').forEach(function(e){e.classList.add('is-in')});
},intro?4000:2500);
})()`;

export const metadata: Metadata = {
  title: "Devin Thenuwara — Software Engineer",
  description: "Software engineer, UT Austin ’28.",
  openGraph: {
    title: "Devin Thenuwara — Software Engineer",
    description: "Software engineer, UT Austin ’28.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f3ef" },
    { media: "(prefers-color-scheme: dark)", color: "#121211" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${grotesk.variable} ${sourceSerif.variable} ${plexMono.variable} ${silkscreen.variable} ${vt323.variable} ${bangers.variable} ${comicNeue.variable} antialiased`}
    >
      <head>
        {/* Runs before first paint:
            - `js` opts into reveal animations (nothing is hidden without JS)
            - `intro` plays the name intro on a visitor's first visit ever, unless the visitor
              prefers reduced motion or arrived on a deep link like /#ibm
            - failsafe: if the app is slow to hydrate, show everything anyway */}
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        {children}
        <Presence />
        <Spidey />
        {/* Halftone for light in the verse (globals.css, "No glow"): the element paints soft dots
            multiplied by a falloff in black and white; this turns brightness into crisp dots in the
            accent, so they come out big where the light is strong and shrink to nothing at the edge. */}
        <svg width="0" height="0" aria-hidden className="absolute">
          <filter id="ink-dots" colorInterpolationFilters="sRGB">
            <feColorMatrix type="luminanceToAlpha" result="lum" />
            <feComponentTransfer in="lum" result="dots">
              <feFuncA type="linear" slope="24" intercept="-11" />
            </feComponentTransfer>
            <feFlood className="ink-dots-ink" result="ink" />
            <feComposite in="ink" in2="dots" operator="in" />
          </filter>
        </svg>
      </body>
    </html>
  );
}
