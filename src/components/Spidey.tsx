"use client";

import { useEffect, useRef } from "react";
import { toggleVerse } from "./VerseToggle";

/**
 * A little Spider-Man lounging in a web hammock slung across the page's top-left corner (it scrolls away with the header): one end tied at
 * the left edge just above the lap rail, the other at the top edge. He rocks gently and nods when
 * you hover. Click him and he sinks into the web, gets launched, backflips at the top (a comic burst
 * pops and the page glitches into or out of the verse), and drops back into the hammock, which
 * bounces. Styles: globals.css, "Spidey". Sits outside #page, so the glitch's page copies skip him.
 *
 * He also keeps an eye on things: his head turns toward the cursor when it comes near, he sits up
 * when a project opens with his spider-sense going off (wiggly lines around his head, as in the
 * comics and the films), and after 30s with nothing happening he dozes off (z z z) until the next
 * move, scroll or key.
 */
const SLEEP_AFTER = 30_000;
const LOOK_RANGE = 260;

type P = [number, number];
const A: P = [3, 66]; // tied at the left edge
const B: P = [112, 1]; // tied at the top edge

// Hammock strands: cubic curves from A to B, each sagging a little deeper than the last.
const STRANDS: [P, P][] = [
  [[34, 66], [70, 50]],
  [[30, 78], [76, 58]],
  [[26, 88], [82, 64]],
];

const at = ([c1, c2]: [P, P], t: number): P => {
  const u = 1 - t;
  const f = (i: 0 | 1) => u * u * u * A[i] + 3 * u * u * t * c1[i] + 3 * u * t * t * c2[i] + t * t * t * B[i];
  return [f(0), f(1)];
};
const d = ([c1, c2]: [P, P]) => `M${A} C${c1} ${c2} ${B}`;

// Cross threads tie the strands together, like the mesh of a net.
const TIES = [0.2, 0.32, 0.44, 0.56, 0.68, 0.8].map((t) => STRANDS.map((s) => at(s, t)));

// Spider-sense: wiggly lines fanned around his head, in the figure's own drawing (head centre 20,9.5;
// up is -y). Each line is drawn twice with its wave flipped, and the two swap back and forth so the
// lines boil, like hand-drawn lines redrawn every few frames.
const HEAD: P = [20, 9.5];
const SENSE = [-162, -132, -104, -76, -48, -18].map((deg, i) => {
  const a = (deg * Math.PI) / 180;
  const [ux, uy] = [Math.cos(a), Math.sin(a)];
  const [nx, ny] = [-uy, ux];
  const r0 = 11 + (i % 2) * 1.2;
  const len = i % 2 ? 6 : 7.5;
  const wave = (amp: number) => {
    const pt = (r: number, o: number) => `${(HEAD[0] + ux * r + nx * o).toFixed(2)},${(HEAD[1] + uy * r + ny * o).toFixed(2)}`;
    let d = `M${pt(r0, 0)}`;
    for (let k = 0; k < 3; k++) d += ` Q${pt(r0 + ((k + 0.5) * len) / 3, k % 2 ? -amp : amp)} ${pt(r0 + ((k + 1) * len) / 3, 0)}`;
    return d;
  };
  return [wave(1.3), wave(-1.3)];
});

// He lies in the deepest stretch of the middle strand, his back along it, head up the slope.
const SEAT = 0.44;
const [sx, sy] = at(STRANDS[1], SEAT);
const [ax, ay] = at(STRANDS[1], SEAT - 0.05);
const [bx, by] = at(STRANDS[1], SEAT + 0.05);
const ANGLE = Math.atan2(by - ay, bx - ax);
const SLOPE = (ANGLE * 180) / Math.PI;
// Lifted off the strand along its upward normal, so he lies on the web rather than under it.
const LIFT = 9;
const SEAT_X = sx + Math.sin(ANGLE) * LIFT;
const SEAT_Y = sy - Math.cos(ANGLE) * LIFT;

export function Spidey() {
  const root = useRef<HTMLButtonElement>(null);
  const busy = useRef(false);

  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Sit up while a project panel is open (the panel follows the URL hash). If his corner has scrolled
    // away, the hammock drops into the top-left of the screen so the reaction is seen, then rises back
    // out when the panel closes. Only on wide screens, where the panel leaves that corner free.
    const wide = matchMedia("(min-width: 768px)");
    let lift = 0;
    const sync = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const open = !!id && !!document.querySelector(`ul a[href="#${CSS.escape(id)}"]`);
      el.classList.toggle("alert", open);
      clearTimeout(lift);
      if (open) {
        el.classList.remove("lift");
        if (wide.matches && scrollY > el.offsetHeight) el.classList.add("drop");
      } else if (el.classList.contains("drop")) {
        el.classList.add("lift");
        lift = window.setTimeout(() => el.classList.remove("drop", "lift"), 350);
      }
    };
    sync();
    addEventListener("hashchange", sync);

    // Doze after a while with no activity; any activity wakes him.
    let nap = 0;
    const wake = () => {
      el.classList.remove("asleep");
      clearTimeout(nap);
      nap = window.setTimeout(() => el.classList.add("asleep"), SLEEP_AFTER);
    };
    wake();

    // Turn his head toward a nearby cursor.
    const head = el.querySelector<SVGGElement>(".spidey-head");
    let frame = 0;
    const look = (e: PointerEvent) => {
      wake();
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = head?.getBoundingClientRect();
        if (!r) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const near = Math.hypot(dx, dy) < LOOK_RANGE;
        // Rightward and downward cursors tip his head forward, the rest back; capped so it stays natural.
        const tilt = near ? Math.max(-28, Math.min(28, (dx + dy) * 0.12)) : 0;
        el.style.setProperty("--look", `${tilt}deg`);
        el.classList.toggle("watching", near);
      });
    };
    addEventListener("pointermove", look, { passive: true });
    addEventListener("scroll", wake, { passive: true });
    addEventListener("keydown", wake);

    return () => {
      removeEventListener("hashchange", sync);
      removeEventListener("pointermove", look);
      removeEventListener("scroll", wake);
      removeEventListener("keydown", wake);
      clearTimeout(nap);
      clearTimeout(lift);
      cancelAnimationFrame(frame);
    };
  }, []);

  const go = () => {
    const el = root.current;
    if (!el || busy.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return toggleVerse();
    busy.current = true;
    el.classList.add("go");
    setTimeout(toggleVerse, 560); // the burst, at the top of the jump
    setTimeout(() => {
      el.classList.remove("go");
      busy.current = false;
    }, 1700);
  };

  return (
    <button ref={root} type="button" onClick={go} className="spidey" aria-label="Toggle the comic-book theme">
      <svg viewBox="0 0 116 96" width="116" height="96" aria-hidden overflow="visible">
        <g className="spidey-net" fill="none" stroke="currentColor" strokeLinecap="round">
          {STRANDS.map((s, i) => (
            <path key={i} d={d(s)} strokeWidth={i === 0 ? 1.4 : 1} opacity={i === 0 ? 0.85 : 0.55} />
          ))}
          {TIES.map((pts, i) => (
            <polyline key={i} points={pts.map((p) => p.join(",")).join(" ")} strokeWidth="0.8" opacity="0.45" />
          ))}
        </g>

        {/* Outer: where he lies. Middle: the screen-space jump and flip. Inner: his pose along the web. */}
        <g transform={`translate(${SEAT_X} ${SEAT_Y})`}>
          <g className="spidey-man">
            <polygon
              className="spidey-burst"
              points="0,-26 5,-10 20,-18 11,-4 26,1 10,6 18,20 4,11 0,27 -5,11 -19,20 -11,5 -26,0 -10,-5 -20,-18 -5,-10"
              fill="#e2283b"
              stroke="#ffe45c"
              strokeWidth="3"
            />
            <g className="spidey-zzz" fill="currentColor" fontFamily="var(--font-mono)" fontWeight="600">
              <text x="10" y="-12" fontSize="7">z</text>
              <text x="15" y="-19" fontSize="8.5">z</text>
              <text x="21" y="-27" fontSize="10">z</text>
            </g>
            <g transform={`rotate(${SLOPE + 90}) translate(-15 -23) scale(0.75)`} stroke="#141218" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">
              {/* Drawn standing, head up; turned so he lies back along the web. y here grows toward his
                  feet, and his back faces the web. */}
              <g className="spidey-legs">
                <path d="M15.5 32 14.5 47h5l.5-15z" fill="#2546d8" />
                <path className="spidey-crossed" d="M24.5 32 21 46.5l4.6 1.2 3.2-15z" fill="#2546d8" />
                <path d="M14.3 44h5.4l-.2 6h-5.6z" fill="#e2283b" />
                <path className="spidey-crossed" d="M21 44.5l5 1.3-1.5 5.8-5.3-1.4z" fill="#e2283b" />
              </g>
              {/* arms folded up behind his head */}
              <path d="M12.5 18.5 9 9.5l3-1.5 3.5 9M27.5 18.5 31 9.5l-3-1.5-3.5 9" fill="#2546d8" />
              <path d="M12 17.5h16l-2.5 15h-11z" fill="#2546d8" />
              <path d="M15 17.5h10l-1.6 15h-6.8z" fill="#e2283b" />
              <path d="M20 21.5v6M17.6 22.6l4.8 3.8M22.4 22.6l-4.8 3.8" strokeWidth="0.9" />
              <g className="spidey-sense" fill="none" strokeWidth="1.5" strokeLinecap="round">
                {SENSE.map(([a, b], i) => (
                  <g key={i} style={{ "--i": i } as React.CSSProperties}>
                    <path d={a} pathLength={1} />
                    <path d={b} pathLength={1} />
                  </g>
                ))}
              </g>
              <g className="spidey-head">
                <ellipse cx="20" cy="9.5" rx="7.2" ry="8.2" fill="#e2283b" />
                <path d="M20 1.3v16.4M12.9 9.5h14.2M15 3.6l10 11.8M25 3.6 15 15.4" strokeWidth="0.45" opacity="0.6" />
                <g className="spidey-eyes" fill="#fff" strokeWidth="1.1">
                  <path d="M18.6 9.6c-.6 2.2-3 3-4.8 2.1-.6-2.2.6-4.6 2.6-5.1.9 1 1.9 1.8 2.2 3z" />
                  <path d="M21.4 9.6c.6 2.2 3 3 4.8 2.1.6-2.2-.6-4.6-2.6-5.1-.9 1-1.9 1.8-2.2 3z" />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
    </button>
  );
}
