import { limb, type Bone } from "./limb";

/**
 * The Spider-people who narrate /about in the verse, one per universe: the classic suit upside down
 * on the cover, then four busts that share a build and differ in suit and prop. Drawn after the
 * comics: a small egg-shaped head with a narrow jaw, swept eyes in heavy black rims, and (on the
 * classic suit) webbed red over the shoulders, down the chest and on the gloves and boots, with blue
 * flanks, inner arms and legs. All decorative: what they say is real text beside them (Speaker.tsx).
 */
export type Hero = "cover" | "music" | "food" | "kitchen" | "travel";

const INK = "#141218";
const RED = { base: "#dc2234", dark: "#9c1026", light: "#ff5a55" };
const BLUE = { base: "#2348c9", dark: "#122470", light: "#5a86ff" };
const BLACK = { base: "#211e2b", dark: "#0e0c14", light: "#4a4560" };
const WHITE = { base: "#fbf9ff", dark: "#c9c0de", light: "#ffffff" };
const NAVY = { base: "#1c2f96", dark: "#0f1a58", light: "#4a63e0" };
type Tone = typeof RED;

// `web` is null for suits without webbing. `rim` and `lens` are the eyes.
const SUITS: Record<Hero, { mask: Tone; yoke: Tone; body: Tone; web: string | null; rim: string; lens: string; spider: string }> = {
  cover: { mask: RED, yoke: RED, body: BLUE, web: INK, rim: INK, lens: "#fff", spider: INK },
  kitchen: { mask: RED, yoke: RED, body: BLUE, web: INK, rim: INK, lens: "#fff", spider: INK },
  music: { mask: BLACK, yoke: BLACK, body: BLACK, web: "#e8283f", rim: "#e8283f", lens: "#fff", spider: "#ff2d46" },
  food: { mask: WHITE, yoke: WHITE, body: BLACK, web: null, rim: INK, lens: "#fff", spider: INK },
  travel: { mask: NAVY, yoke: NAVY, body: NAVY, web: null, rim: "#ff2d46", lens: "#fff", spider: "#ff2d46" },
};

const f = (n: number) => n.toFixed(1);

/** Webbing: spokes out of `c`, tied by rings that sag back towards it. `sy` stretches it vertically. */
function webbing(c: [number, number], spokes: number, rings: number[], sx = 1, sy = 1) {
  const step = (Math.PI * 2) / spokes;
  const p = (a: number, r: number) => `${f(c[0] + Math.cos(a) * r * sx)},${f(c[1] + Math.sin(a) * r * sy)}`;
  const angles = Array.from({ length: spokes }, (_, i) => (i + 0.5) * step);
  return [
    ...angles.map((a) => `M${p(a, 1)}L${p(a, 230)}`),
    ...rings.map((r) => `M${p(angles[0], r)}` + angles.map((a) => `Q${p(a + step / 2, r * 0.86)} ${p(a + step, r)}`).join("")),
  ].join("");
}

const FACE = "M100 12C135 12 155 40 155 76C155 105 143 131 123 149C115 157 107 161 100 161C93 161 85 157 77 149C57 131 45 105 45 76C45 40 65 12 100 12Z";
const FACE_WEB = webbing([100, 97], 18, [13, 24, 36, 49, 63, 78, 95], 0.92, 1.04);
// Left eye: a sharp point low by the nose, sweeping up and out to a broad outer corner.
const RIM = "M97 107C92 83 74 64 45 57C41 83 48 107 66 116C80 122 92 117 97 107Z";
const LENS = "M89 104C84 87 70 74 52 68C51 87 57 101 69 107C78 111 85 109 89 104Z";
const GLINT = "M52 68C70 74 84 87 89 104C81 90 68 80 52 74Z";
// Travel's mask (after 2099) has flame-shaped markings instead of webbing.
const FLAME = "M97 110C90 82 74 63 50 52C51 62 49 69 51 78C50 90 53 98 59 106L62 128 68 116 76 146 82 119 90 132Z";

function Head({ hero }: { hero: Hero }) {
  const s = SUITS[hero];
  const clip = `cast-face-${hero}`;
  const eye = (
    <>
      <path d={hero === "travel" ? FLAME : RIM} fill={s.rim} stroke={INK} strokeWidth={s.rim === INK ? 0 : 3} />
      <path d={LENS} fill={s.lens} />
      <path d={GLINT} fill="#b9c4dc" />
    </>
  );
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <clipPath id={clip}><path d={FACE} /></clipPath>
      <path d={FACE} fill={s.mask.base} />
      <g clipPath={`url(#${clip})`}>
        <path d="M118 0C160 40 150 120 96 165H200V0Z" fill={s.mask.dark} opacity="0.55" />
        <path d="M143 22C150 80 138 128 104 162H200V22Z" fill={s.mask.dark} />
        <path d="M58 58C62 34 78 22 100 21C84 28 70 40 58 58Z" fill={s.mask.light} />
        {s.web && <path d={FACE_WEB} fill="none" stroke={s.web} strokeWidth="1.7" />}
        {/* A faint seam where there's no webbing, so the mask still reads as cloth over a face. */}
        {hero === "food" && <path d="M100 114V161M86 141Q100 149 114 141" fill="none" stroke={s.mask.dark} strokeWidth="2.5" />}
      </g>
      <path d={FACE} fill="none" stroke={INK} strokeWidth="5.5" />
      <g className="cast-eyes">
        {eye}
        <g transform="translate(200) scale(-1 1)">{eye}</g>
      </g>
    </g>
  );
}

/** The chest emblem: a small body with eight thin, jointed legs. */
function Spider({ x, y, size = 1, fill }: { x: number; y: number; size?: number; fill: string }) {
  const legs = "M2-4 9-13 7-25M2-2 14-9 17-20M2 1 14 5 17 17M2 4 9 12 7 27";
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} fill={fill} stroke={fill} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d={legs} fill="none" />
      <path d={legs} fill="none" transform="scale(-1 1)" />
      <path d="M0-9C4-8 4-3 2.500 0C6 4 5 12 0 17C-5 12-6 4-2.500 0C-4-3-4-8 0-9Z" strokeWidth="1" />
    </g>
  );
}

function Prop({ hero }: { hero: Hero }) {
  if (hero === "music")
    return (
      <g stroke={INK} strokeWidth="5" strokeLinejoin="round">
        <path d="M40 88C26 -14 174 -14 160 88" fill="none" strokeWidth="19" strokeLinecap="round" />
        <path d="M40 88C26 -14 174 -14 160 88" fill="none" stroke="#ffe45c" strokeWidth="10" strokeLinecap="round" />
        <rect x="21" y="64" width="27" height="52" rx="12" fill="#ff3d55" />
        <rect x="152" y="64" width="27" height="52" rx="12" fill="#ff3d55" />
        <path d="M29 80v20M171 80v20" strokeWidth="4" strokeLinecap="round" />
      </g>
    );
  if (hero === "kitchen")
    return (
      <g stroke={INK} strokeWidth="5.5" strokeLinejoin="round" transform="rotate(-7 100 30)">
        <path d="M58 42C20 34 26 -12 62 -6C70 -36 130 -36 138 -6C174 -12 180 34 142 42Z" fill="#fff" />
        <path d="M56 30H144V52C116 42 84 42 56 52Z" fill="#fff" />
        <path d="M82 28 79 4M118 28l3-24" fill="none" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    );
  if (hero === "travel")
    return (
      <g stroke={INK} strokeWidth="5.5" strokeLinejoin="round" transform="rotate(5 100 30)">
        <path d="M44 26C32 -4 60 -24 100 -26C140 -24 168 -4 156 26Z" fill="#f7f4ea" />
        <path d="M47 22H153V40H47Z" fill="#141a3c" />
        <path d="M43 40C70 30 130 30 157 40C140 54 60 54 43 40Z" fill="#141218" />
        <path d="M100 -12l6 9 11 1-8 8 2 11-11-5-11 5 2-11-8-8 11-1Z" fill="#ffe45c" strokeWidth="3" />
      </g>
    );
  return null;
}

/** Held up beside the head by a gloved fist. */
function Taco() {
  return (
    <g stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M156 216C152 192 160 178 170 168L200 176C198 194 198 206 200 216Z" fill={BLACK.base} />
      <g transform="translate(188 126) rotate(-14)">
        <path d="M-41 14C-46-2-38-10-32-14C-32-26-20-32-13-28C-6-40 8-40 14-28C24-34 34-24 33-14C44-8 44 4 41 14Z" fill="#59b84a" />
        <circle cx="-15" cy="-17" r="7" fill="#e2283b" />
        <circle cx="15" cy="-18" r="7" fill="#e2283b" />
        <path d="M-45 22C-42-22 42-22 45 22Z" fill="#ffc53d" />
        <path d="M-24 10h.1M-6 0h.1M12 9h.1M27 13h.1M-10 14h.1" stroke="#c9781b" strokeWidth="5" />
      </g>
      <path d="M162 168C158 152 168 144 178 147C192 141 211 147 211 161C211 177 198 184 184 182C172 182 164 178 162 168Z" fill={WHITE.base} />
      <path d="M178 148v13M190 146v14M201 149v11" fill="none" strokeWidth="3.5" />
    </g>
  );
}

const BUST = "M78 128C78 144 74 150 62 156C46 163 22 164 8 176C-6 188 -10 204 -10 222H210C210 204 206 188 192 176C178 164 154 163 138 156C126 150 122 144 122 128Z";
// The yoke: over the traps and shoulders, then narrowing down the chest.
const YOKE = "M78 128C78 144 74 150 62 156C46 163 22 164 8 176L4 180C22 182 36 190 44 222H156C164 190 178 182 196 180L192 176C178 164 154 163 138 156C126 150 122 144 122 128Z";
const BUST_WEB = webbing([100, 128], 22, [22, 36, 51, 67, 84, 102], 1.12, 0.94);

function Bust({ hero }: { hero: Exclude<Hero, "cover"> }) {
  const s = SUITS[hero];
  const clip = `cast-yoke-${hero}`;
  const body = `cast-body-${hero}`;
  return (
    <svg viewBox="-14 -34 232 248" aria-hidden className="cast" overflow="visible">
      <clipPath id={clip}><path d={YOKE} /></clipPath>
      <clipPath id={body}><path d={`${BUST}M-20-40`} /></clipPath>
      {/* Food's universe wears a hood, pink on the inside. */}
      {hero === "food" && (
        <g stroke={INK} strokeWidth="5.5" strokeLinejoin="round">
          <path d="M100 -20C156 -20 178 26 172 76C170 112 156 142 136 164H64C44 142 30 112 28 76C22 26 44 -20 100 -20Z" fill={WHITE.base} />
          <path d="M100 -5C144 -5 162 32 157 74C155 108 142 134 126 154H74C58 134 45 108 43 74C38 32 56 -5 100 -5Z" fill="#ff5fa8" />
          <path d="M100 -5V20M70 4 82 24M130 4 118 24M50 34 64 42M150 34l-14 8" fill="none" stroke="#b32c72" strokeWidth="2.5" />
        </g>
      )}
      <g strokeLinejoin="round" strokeLinecap="round">
        <path d={BUST} fill={s.body.base} />
        <g clipPath={`url(#${body})`}>
          <path d="M210 222C210 190 198 178 184 172C196 190 184 206 176 222ZM24 222C22 204 26 192 34 186C20 188 8 200 6 222Z" fill={s.body.dark} />
          <path d="M-2 212C-1 194 6 184 18 178C10 188 6 198 6 212Z" fill={s.body.light} />
        </g>
        <path d={YOKE} fill={s.yoke.base} />
        <g clipPath={`url(#${clip})`}>
          <path d="M60 120H140C136 160 122 170 100 174C78 170 64 160 60 120Z" fill={s.yoke.dark} />
          <path d="M126 222C142 200 160 184 200 176V222Z" fill={s.yoke.dark} opacity="0.6" />
          <path d="M22 173C40 166 56 164 68 160C58 170 42 172 22 173Z" fill={s.yoke.light} />
          {s.web && <path d={BUST_WEB} fill="none" stroke={s.web} strokeWidth="1.7" />}
        </g>
        {s.yoke !== s.body && <path d={YOKE} fill="none" stroke={INK} strokeWidth="3.5" />}
        {/* Collarbones, where a plain suit would otherwise be flat. */}
        {!s.web && <path d="M92 178C76 172 56 172 40 177M108 178C124 172 144 172 160 177" fill="none" stroke={s.yoke.dark} strokeWidth="3.5" />}
        <path d={BUST} fill="none" stroke={INK} strokeWidth="5.5" />
        <Spider x={100} y={196} size={hero === "music" || hero === "travel" ? 0.95 : 0.72} fill={s.spider} />
      </g>
      <g transform="translate(9 0) scale(.91)">
        <g className="cast-head">
          <Head hero={hero} />
          <Prop hero={hero} />
        </g>
      </g>
      {hero === "food" && <Taco />}
    </svg>
  );
}

/* ── The cover: hanging upside down, one hand on the web, the other throwing a web. ── */

// Each limb from the body outwards. Widths follow the muscles: thigh, knee, calf, ankle.
const LEFT_THIGH: Bone[] = [[150, 236, 31], [108, 210, 35], [66, 180, 28], [44, 157, 20]];
const LEFT_SHIN: Bone[] = [[42, 164, 19], [66, 132, 25], [104, 101, 19], [136, 77, 12], [150, 62, 13], [160, 36, 12], [165, 14, 7]];
const RIGHT_THIGH: Bone[] = [[190, 236, 31], [232, 202, 35], [274, 166, 28], [294, 141, 20]];
const RIGHT_SHIN: Bone[] = [[297, 148, 19], [274, 114, 25], [238, 85, 19], [206, 64, 12], [192, 50, 13], [181, 24, 12], [176, 3, 7]];
const LEFT_ARM: Bone[] = [[112, 344, 24], [84, 351, 25], [54, 346, 20], [32, 334, 14]];
const LEFT_FOREARM: Bone[] = [[36, 340, 14], [18, 318, 18], [2, 292, 14], [-9, 270, 9]];
const RIGHT_ARM: Bone[] = [[228, 344, 24], [256, 332, 25], [280, 306, 20], [297, 279, 14]];
const RIGHT_FOREARM: Bone[] = [[299, 285, 14], [276, 254, 18], [240, 229, 14], [208, 212, 9]];

/** `red` is where the glove or boot starts; `outer` is the side a red, webbed stripe runs down. */
function Limb({ bones, red, outer, rings = 6, shade = 1 }: { bones: Bone[]; red?: number; outer?: -1 | 1; rings?: number; shade?: -1 | 1 }) {
  const l = limb(bones);
  const [x, y, r] = bones[0]; // rounded off at the knee or elbow
  const stripe = outer && l.band(0, 1, outer * 0.1, outer);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx={x} cy={y} r={r} fill={BLUE.base} stroke={INK} strokeWidth="9" />
      <path d={l.band()} fill={BLUE.base} stroke={INK} strokeWidth="9" />
      <circle cx={x} cy={y} r={r} fill={red === 0 ? RED.base : BLUE.base} />
      <path d={l.band()} fill={BLUE.base} />
      <path d={l.brush(0.06, 0.94, shade, -shade * 0.95)} fill={BLUE.dark} />
      <path d={l.brush(0.2, 0.8, shade, -shade * 0.42)} fill={INK} />
      <path d={l.brush(0.14, 0.66, -shade * 0.72, shade * 0.3)} fill={BLUE.light} />
      {stripe && <path d={stripe} fill={RED.base} stroke={INK} strokeWidth="2.5" />}
      {red !== undefined && (
        <>
          <path d={l.band(red)} fill={RED.base} />
          <path d={l.brush(red, 1, shade, -shade * 0.8)} fill={RED.dark} />
          <path d={l.brush(red + 0.05, 0.9, -shade * 0.75, shade * 0.3)} fill={RED.light} />
          <path d={l.web(red, 0.97, rings)} fill="none" stroke={INK} strokeWidth="1.7" />
          {red > 0 && <path d={`M${l.at(red, -1)}Q${l.at(red + 0.05, 0)} ${l.at(red, 1)}`} fill="none" stroke={INK} strokeWidth="3.5" />}
        </>
      )}
    </g>
  );
}

const TORSO = "M150 392C146 376 132 372 112 368C94 364 88 344 96 326C102 306 116 292 126 268C132 254 134 244 130 226C140 208 200 208 210 226C206 244 208 254 214 268C224 292 238 306 244 326C252 344 246 364 228 368C208 372 194 376 190 392Z";
const CHEST = "M150 392C146 376 132 372 112 368C98 365 91 353 92 340C116 340 128 326 134 300C140 280 144 262 143 250L130 246V230H210V246L197 250C196 262 200 280 206 300C212 326 224 340 248 340C249 353 242 365 228 368C208 372 194 376 190 392Z";
const CHEST_WEB = webbing([170, 392], 24, [24, 40, 57, 75, 94, 114, 135, 157], 1.05, 1);

function Hanging() {
  return (
    <svg viewBox="-50 -12 370 518" aria-hidden className="cast cast-hanging" overflow="visible">
      <clipPath id="cast-torso"><path d={TORSO} /></clipPath>
      <clipPath id="cast-chest"><path d={CHEST} /></clipPath>
      <path d="M170 -1500V214" stroke={INK} strokeWidth="8" />
      <path d="M170 -1500V214" stroke="#fff" strokeWidth="4" />

      <Limb bones={LEFT_THIGH} shade={-1} />
      <Limb bones={RIGHT_THIGH} shade={1} />
      <Limb bones={LEFT_SHIN} red={0.36} shade={1} rings={9} />
      <Limb bones={RIGHT_SHIN} red={0.36} shade={-1} rings={9} />
      <Limb bones={LEFT_ARM} outer={-1} shade={1} />

      <g strokeLinejoin="round" strokeLinecap="round">
        <path d={TORSO} fill={BLUE.base} stroke={INK} strokeWidth="9" />
        <path d={TORSO} fill={BLUE.base} />
        <g clipPath="url(#cast-torso)">
          {/* Ribs and lats, feathered in ink like the comics do on the blue. */}
          <path d="M250 320C232 300 214 282 208 240L230 220V320ZM90 320C108 300 126 282 132 240L118 220V320Z" fill={BLUE.dark} />
          <path d="M246 318 214 306 234 300 208 288 224 280 206 270 216 240 250 240ZM94 318 126 306 106 300 132 288 116 280 134 270 124 240 90 240Z" fill={INK} />
        </g>
        <path d={CHEST} fill={RED.base} />
        <g clipPath="url(#cast-chest)">
          <path d="M136 394H204C204 372 190 364 170 362C150 364 136 372 136 394Z" fill={RED.dark} />
          <path d="M254 330C220 346 196 330 188 300C182 276 184 256 186 226H214L260 330Z" fill={RED.dark} opacity="0.6" />
          <path d="M106 362C104 350 112 344 126 340C118 348 114 354 116 364Z" fill={RED.light} />
          <path d={CHEST_WEB} fill="none" stroke={INK} strokeWidth="1.7" />
          {/* Pecs and the line down the middle. */}
          <path d="M124 332C138 318 156 314 170 322C184 314 202 318 216 332M170 318V250" fill="none" stroke={INK} strokeWidth="3" />
          <path d="M128 247Q170 254 212 247" fill="none" stroke={INK} strokeWidth="3.5" />
        </g>
        <path d={CHEST} fill="none" stroke={INK} strokeWidth="3" />
        <g transform="rotate(180 170 340)"><Spider x={170} y={340} size={0.82} fill={INK} /></g>
      </g>

      <Limb bones={RIGHT_ARM} outer={1} shade={-1} />
      <Limb bones={LEFT_FOREARM} red={0} shade={-1} rings={7} />
      <Limb bones={RIGHT_FOREARM} red={0} shade={-1} rings={7} />

      {/* Gripping the web. */}
      <g stroke={INK} strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M212 201C202 190 186 186 172 189C158 190 154 200 156 210C156 222 166 228 178 226C190 228 202 224 208 219Z" fill={RED.base} />
        <path d="M157 199C166 196 176 198 180 202M156 208C166 205 176 207 180 211M160 218C168 215 176 216 179 219" fill="none" strokeWidth="3" />
        <path d="M194 189C190 180 180 178 174 183C172 188 178 192 186 194Z" fill={RED.base} strokeWidth="4" />
      </g>

      {/* Thwip: index and little finger out, the middle two pressed to the palm. */}
      <g transform="translate(-9 270) rotate(-114) scale(1.05)" strokeLinejoin="round" strokeLinecap="round" fill="none">
        {[["M20 -7L36 -11 50 -10", 9], ["M18 9L32 15 43 16", 8], ["M4 -8L15 -20 27 -24", 9]].map(([d, w]) => (
          <g key={d}>
            <path d={d as string} stroke={INK} strokeWidth={(w as number) + 7} />
            <path d={d as string} stroke={RED.base} strokeWidth={w} />
          </g>
        ))}
        <path d="M-6 -9C6 -13 16 -14 24 -11C30 -6 30 8 24 13C16 16 6 13 -6 9Z" fill={RED.base} stroke={INK} strokeWidth="4" />
        <path d="M-6 -8V8" stroke={RED.base} strokeWidth="5" />
        <path d="M27 -5C20 -7 14 -6 12 -2C15 1 21 2 28 1M28 3C21 3 15 4 13 7C16 10 22 11 26 9" fill={RED.light} stroke={INK} strokeWidth="2.6" />
      </g>

      <g transform="rotate(-7 170 384) translate(254 514) rotate(180) scale(.84)">
        <g className="cast-head"><Head hero="cover" /></g>
      </g>
    </svg>
  );
}

export function SpiderCast({ hero }: { hero: Hero }) {
  return hero === "cover" ? <Hanging /> : <Bust hero={hero} />;
}
