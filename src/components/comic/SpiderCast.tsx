/**
 * The Spider-people who narrate /about in the verse, one per universe. They share one drawing (a
 * bust, or the full figure hanging upside down on the cover) and differ in suit and prop.
 * All decorative: what they say is real text in the bubble beside them (see Speaker.tsx).
 */
export type Hero = "cover" | "music" | "food" | "kitchen" | "travel";

const INK = "#141218";
const SUITS: Record<Hero, { mask: string; web: string; suit: string; chest: string; rim: string; shade: string }> = {
  cover: { mask: "#e2283b", web: INK, suit: "#2546d8", chest: "#e2283b", rim: INK, shade: INK },
  music: { mask: "#1d1a26", web: "#ff3d55", suit: "#1d1a26", chest: "#1d1a26", rim: "#ff3d55", shade: "#6b5cff" },
  food: { mask: "#fdfbff", web: "#d9cfe6", suit: "#1d1a26", chest: "#fdfbff", rim: INK, shade: "#ff5fa8" },
  kitchen: { mask: "#e2283b", web: INK, suit: "#2546d8", chest: "#e2283b", rim: INK, shade: INK },
  travel: { mask: "#2036a8", web: "#4d6bff", suit: "#2036a8", chest: "#2036a8", rim: "#ff3d55", shade: INK },
};

const f = (n: number) => n.toFixed(1);

// The mask's web: spokes from the bridge of the nose, tied by rings that sag in between them.
const C = [100, 88];
const SPOKES = Array.from({ length: 14 }, (_, i) => ((i + 0.5) / 14) * Math.PI * 2);
const point = (a: number, r: number) => `${f(C[0] + Math.cos(a) * r * 0.86)},${f(C[1] + Math.sin(a) * r)}`;
const WEB = [
  ...SPOKES.map((a) => `M${C} L${point(a, 100)}`),
  ...[17, 32, 48, 65, 84].map(
    (r) =>
      `M${point(SPOKES[0], r)}` +
      SPOKES.map((a, i) => ` Q${point(a + Math.PI / 14, r * 0.84)} ${point(SPOKES[(i + 1) % 14], r)}`).join(""),
  ),
].join(" ");

const FACE = "M100 16C146 16 160 55 156 92C153 125 126 157 100 159C74 157 47 125 44 92C40 55 54 16 100 16Z";

function Head({ hero }: { hero: Hero }) {
  const s = SUITS[hero];
  const clip = `cast-face-${hero}`;
  const dots = `cast-dots-${hero}`;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <clipPath id={clip}><path d={FACE} /></clipPath>
        <pattern id={dots} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <circle cx="3.5" cy="3.5" r="2" fill={s.shade} />
        </pattern>
      </defs>
      <path d={FACE} fill={s.mask} />
      <g clipPath={`url(#${clip})`}>
        <path d={WEB} fill="none" stroke={s.web} strokeWidth="1.9" />
        {/* Shade falls on one side as halftone, then solid ink at the very edge. */}
        <path d="M128 0C150 60 140 130 84 170H200V0Z" fill={`url(#${dots})`} opacity="0.55" />
        <path d="M150 40C152 100 136 138 96 160L170 170V40Z" fill={INK} opacity="0.85" />
      </g>
      <path d={FACE} fill="none" stroke={INK} strokeWidth="6" />
      <g className="cast-eyes" fill="#fff" stroke={s.rim} strokeWidth="7">
        <path d="M91 99C89 74 70 58 51 60C48 88 60 112 82 112C88 110 91 106 91 99Z" />
        <path d="M109 99C111 74 130 58 149 60C152 88 140 112 118 112C112 110 109 106 109 99Z" />
      </g>
    </g>
  );
}

function Prop({ hero }: { hero: Hero }) {
  if (hero === "music")
    return (
      <g stroke={INK} strokeWidth="5" strokeLinejoin="round">
        <path d="M38 88C30 -8 170 -8 162 88" fill="none" strokeWidth="19" strokeLinecap="round" />
        <path d="M38 88C30 -8 170 -8 162 88" fill="none" stroke="#ffe45c" strokeWidth="10" strokeLinecap="round" />
        <rect x="22" y="70" width="27" height="50" rx="12" fill="#ff3d55" />
        <rect x="151" y="70" width="27" height="50" rx="12" fill="#ff3d55" />
        <path d="M30 84v22M170 84v22" strokeWidth="4" strokeLinecap="round" />
      </g>
    );
  if (hero === "kitchen")
    return (
      <g stroke={INK} strokeWidth="5.5" strokeLinejoin="round" transform="rotate(-7 100 30)">
        <path d="M58 42C20 34 26 -12 62 -6C70 -36 130 -36 138 -6C174 -12 180 34 142 42Z" fill="#fff" />
        <path d="M58 34H142V56C116 48 84 48 58 56Z" fill="#fff" />
        <path d="M82 30 79 6M118 30l3-24" fill="none" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    );
  if (hero === "travel")
    return (
      <g stroke={INK} strokeWidth="5.5" strokeLinejoin="round" transform="rotate(5 100 30)">
        <path d="M46 30C34 0 60 -20 100 -22C140 -20 166 0 154 30Z" fill="#f7f4ea" />
        <path d="M48 26H152V46H48Z" fill="#141a3c" />
        <path d="M44 46C70 36 130 36 156 46C140 62 60 62 44 46Z" fill="#141218" />
        <path d="M100 -8l6 9 11 1-8 8 2 11-11-5-11 5 2-11-8-8 11-1Z" fill="#ffe45c" strokeWidth="3" />
      </g>
    );
  return null;
}

/** Held up beside the head by a gloved fist. */
function Taco() {
  return (
    <g stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M150 214C148 188 158 174 170 166L198 176C194 192 192 204 192 214Z" fill="#1d1a26" />
      <g transform="translate(182 128) rotate(-14)">
        <path d="M-41 14C-46-2-38-10-32-14C-32-26-20-32-13-28C-6-40 8-40 14-28C24-34 34-24 33-14C44-8 44 4 41 14Z" fill="#59b84a" />
        <circle cx="-15" cy="-17" r="7" fill="#e2283b" />
        <circle cx="15" cy="-18" r="7" fill="#e2283b" />
        <path d="M-45 22C-42-22 42-22 45 22Z" fill="#ffc53d" />
        <path d="M-24 10h.1M-6 0h.1M12 9h.1M27 13h.1M-10 14h.1" stroke="#c9781b" strokeWidth="5" />
      </g>
      <path d="M156 168C152 152 164 146 172 148C186 142 206 148 206 162C206 178 192 184 178 182C166 182 158 178 156 168Z" fill="#fdfbff" />
      <path d="M172 149v13M184 147v14M195 150v11" fill="none" strokeWidth="3.5" />
    </g>
  );
}

function Bust({ hero }: { hero: Exclude<Hero, "cover"> }) {
  const s = SUITS[hero];
  const ink = hero === "music" || hero === "travel" ? s.rim : INK;
  return (
    <svg viewBox="-6 -36 224 250" aria-hidden className="cast" overflow="visible">
      {/* Food's universe wears a hood, pink on the inside. */}
      {hero === "food" && (
        <g stroke={INK} strokeWidth="6" strokeLinejoin="round">
          <path d="M100 -12C162 -12 182 44 176 96C174 130 158 156 134 172H66C42 156 26 130 24 96C18 44 38 -12 100 -12Z" fill="#fdfbff" />
          <path d="M100 4C150 4 166 50 162 94C160 128 142 152 126 164H74C58 152 40 128 38 94C34 50 50 4 100 4Z" fill="#ff5fa8" />
        </g>
      )}
      <g stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
        <path d="M10 214C12 176 44 160 76 152H124C156 160 188 176 190 214Z" fill={s.suit} />
        <path d="M70 153H130L146 214H54Z" fill={s.chest} strokeWidth="4" />
        {hero === "kitchen" && <path d="M100 152V214M62 184Q100 172 138 184M58 202Q100 190 142 202M84 152 76 214M116 152l8 62" fill="none" strokeWidth="1.9" />}
        <g stroke={ink} fill={ink} strokeWidth="3.5">
          <ellipse cx="100" cy="195" rx="4.5" ry="8" />
          <path d="M96 190 84 181 80 187M104 190l12-9 4 6M96 194l-15-1M104 194l15-1M96 198l-11 8M104 198l11 8" fill="none" />
        </g>
      </g>
      <g className="cast-head">
        <Head hero={hero} />
        <Prop hero={hero} />
      </g>
      {hero === "food" && <Taco />}
    </svg>
  );
}

// Limbs are thick round strokes: ink first, then the suit slightly thinner on top.
function Limb({ d, boot, w = 27 }: { d: string; boot: string; w?: number }) {
  const [tipX, tipY] = boot.split(" ").slice(-2).map(Number);
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + 11} />
      <path d={d} stroke="#2546d8" strokeWidth={w} />
      <path d={boot} stroke={INK} strokeWidth={w + 11} strokeLinecap="butt" />
      <circle cx={tipX} cy={tipY} r={(w + 11) / 2} fill={INK} />
      <path d={boot} stroke="#e2283b" strokeWidth={w} />
    </g>
  );
}

/** Upside down on a web line that runs up out of the panel. */
function Hanging() {
  return (
    <svg viewBox="0 0 260 420" aria-hidden className="cast cast-hanging" overflow="visible">
      <path d="M130 -1200V200" stroke={INK} strokeWidth="9" />
      <path d="M130 -1200V200" stroke="#fff" strokeWidth="4.5" />
      <Limb d="M112 206 42 142 104 78" boot="M74 109 116 66" w={31} />
      <Limb d="M148 206 218 142 156 78" boot="M186 109 144 66" w={31} />
      <g stroke={INK} strokeWidth="6" strokeLinejoin="round">
        <path d="M100 196H160L176 290C160 306 100 306 84 290Z" fill="#2546d8" />
        <path d="M108 196H152L160 298C144 304 116 304 100 298Z" fill="#e2283b" strokeWidth="4" />
        <path d="M130 196V302M106 220Q130 230 154 220M104 244Q130 254 156 244M102 268Q130 278 158 268" fill="none" strokeWidth="1.9" />
        <ellipse cx="130" cy="262" rx="5" ry="9" fill={INK} strokeWidth="2" />
        <path d="M126 257l-14-9M134 257l14-9M126 262h-17M134 262h17M126 267l-13 9M134 267l13 9" fill="none" strokeWidth="3.5" />
      </g>
      <Limb d="M92 284 46 236 122 172" boot="M88 201 122 172" w={23} />
      <Limb d="M168 284 214 236 138 158" boot="M172 191 138 158" w={23} />
      <g transform="translate(215 428) rotate(180) scale(.85)">
        <g className="cast-head"><Head hero="cover" /></g>
      </g>
    </svg>
  );
}

export function SpiderCast({ hero }: { hero: Hero }) {
  return hero === "cover" ? <Hanging /> : <Bust hero={hero} />;
}
