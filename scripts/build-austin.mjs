// Draws the Austin skyline on the comic cover of /about: node scripts/build-austin.mjs
// Writes public/comic/downtown.svg, downtown-night.svg, ut-tower.svg and riverfront.svg.
import { writeFileSync } from "node:fs";

const INK = "#141218";
const H = 400;
const f = (n) => +n.toFixed(1);

// Lit windows in a grid, some of them off. A fixed sequence, so rebuilding gives the same city.
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function windows(x, y, w, h, { cw = 5, ch = 7, gx = 5, gy = 7, lit = 0.55 } = {}) {
  const cols = Math.floor((w - 8 + gx) / (cw + gx));
  const left = x + (w - (cols * (cw + gx) - gx)) / 2;
  let d = "";
  for (let j = y + 9; j + ch < y + h - 4; j += ch + gy)
    for (let i = 0; i < cols; i++) if (rand() < lit) d += `M${f(left + i * (cw + gx))} ${f(j)}h${cw}v${ch}h-${cw}z`;
  return d;
}

function downtown(body, side, light) {
  const out = [];
  const shape = (d) => out.push(`<path d="${d}" fill="${body}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`);
  const shade = (d) => out.push(`<path d="${d}" fill="${side}"/>`);
  const line = (d) => out.push(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/>`);
  const lamps = (d) => out.push(`<path d="${d}" fill="${light}"/>`);
  const box = (x, w, h, opt) => {
    const y = H - h;
    shape(`M${x} ${H + 5}V${y}h${w}V${H + 5}z`);
    shade(`M${x + w * 0.72} ${H}V${y + 2}h${f(w * 0.28 - 2)}V${H}z`);
    lamps(windows(x, y, w, h, opt));
  };

  // The blocks in between.
  [[0, 70, 120], [62, 58, 170], [150, 74, 135], [212, 50, 205], [330, 66, 150], [388, 52, 190], [500, 70, 128], [560, 50, 172], [700, 64, 150], [850, 60, 170], [936, 54, 140], [1120, 60, 175], [1230, 60, 150], [1440, 70, 160], [1500, 54, 200], [1548, 60, 130]].forEach((b) => box(...b));

  // 360 Condominiums: a curved cap that sweeps up to a spire.
  shape(`M268 ${H + 5}V170C282 168 306 156 312 128V${H + 5}z`);
  line("M312 130V84");
  lamps(windows(268, 172, 44, 228));

  // The Independent, "the Jenga tower": boxes stacked out of line, under an open crown.
  out.push(`<g transform="translate(336)">`);
  [[436, 60, 0, 90], [444, 54, 90, 66], [434, 54, 156, 66], [446, 46, 222, 54]].forEach(([x, w, y, h]) => {
    shape(`M${x} ${H + 5 - y}V${H - y - h}h${w}V${H + 5 - y}z`);
    lamps(windows(x, H - y - h, w, h));
  });
  shape("M450 124V98H488V124z");
  line("M460 124V98M469 124V98M478 124V98");
  out.push("</g>");

  // Frost Bank Tower: the folded glass crown everyone calls the owl.
  out.push(`<g transform="translate(612 -40) scale(1.1)">`);
  shape(`M612 ${H + 5}V232L620 214V196L634 180 640 150 652 172 664 150 670 180 684 196V214L692 232V${H + 5}z`);
  shade("M652 172 664 150 670 180 684 196V214L652 226z");
  line("M612 232H692M620 214 652 226 684 214M634 180 652 196 670 180M652 172V226M640 150 634 180M620 196 652 226 684 196");
  lamps(windows(612, 232, 80, 168, { lit: 0.7 }));
  out.push("</g>");

  // Sixth and Guadalupe: a broad shaft with a narrower one stepping out of the top.
  out.push(`<g transform="translate(174)">`);
  shape(`M776 ${H + 5}V150H836V${H + 5}z`);
  shape("M788 150V72H836V150z");
  shade(`M820 ${H}V74H834V${H}z`);
  lamps(windows(776, 150, 46, 250) + windows(788, 72, 34, 78));
  out.push("</g>");

  // Waterline, the tallest in Texas: slabs setting back as they climb.
  out.push(`<g transform="translate(-150)">`);
  shape(`M1010 ${H + 5}V210H1100V${H + 5}z`);
  shape("M1020 210V110H1092V210z");
  shape("M1030 110V26H1084V110z");
  shade(`M1078 ${H}V212H1098V${H}zM1074 208V112H1090V208zM1068 108V28H1082V108z`);
  line("M1057 26V110");
  lamps(windows(1010, 210, 66, 190) + windows(1020, 110, 52, 100) + windows(1030, 26, 36, 84));
  out.push("</g>");

  // The Austonian: slim and rounded, with a slanted glass top.
  out.push(`<g transform="translate(-540)">`);
  shape(`M1180 ${H + 5}V126C1184 104 1206 92 1228 84V${H + 5}z`);
  line("M1180 140C1196 132 1212 126 1228 124");
  lamps(windows(1180, 140, 48, 260));
  out.push("</g>");

  // The sail-shaped tower by the river.
  out.push(`<g transform="translate(-160)">`);
  shape(`M1290 ${H + 5}V120C1326 170 1348 260 1352 ${H + 5}z`);
  line("M1290 170C1308 172 1316 176 1322 182M1290 220C1314 222 1328 226 1336 232M1290 270C1318 272 1336 276 1344 282M1290 320C1322 322 1340 326 1349 330");
  lamps(windows(1290, 176, 26, 224));
  out.push("</g>");

  // The Texas State Capitol, dome and all.
  out.push(`<g transform="translate(-1090 -64) scale(1.16)">`);
  shape(`M1356 ${H + 5}V338H1384V326H1444V338H1472V${H + 5}z`);
  shape("M1390 326V296H1438V326z");
  shape("M1388 296C1388 262 1402 250 1414 248C1426 250 1440 262 1440 296z");
  shape("M1407 249V234H1421V249z");
  line("M1414 234V220M1402 296C1402 272 1408 256 1414 249M1426 296C1426 272 1420 256 1414 249M1398 326V298M1406 326V298M1414 326V298M1422 326V298M1430 326V298M1356 352H1472");
  lamps(windows(1356, 350, 116, 50, { gx: 7, lit: 0.8 }));
  out.push("</g>");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 ${H}">${out.join("")}</svg>`;
}

// The UT Tower: limestone shaft with columns of windows, clocks, then the belfry, lit burnt orange.
function tower() {
  const stone = "#f6e7c8";
  const shadow = "#d9b98a";
  const glow = "#ff8b2b";
  const deep = "#d9601a";
  let slots = "";
  for (let y = 214; y < 540; y += 17) for (const x of [57, 70, 83, 96, 109, 122]) slots += `M${x} ${y}h5v10h-5z`;
  let base = "";
  for (let x = 12; x < 180; x += 14) if (x < 38 || x > 138) base += `M${x} 508h6v16h-6zM${x} 536h6v16h-6z`;
  const s = `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 184 560">
<path d="M4 565V494L16 478H168L180 494V565z" fill="${stone}" ${s}/><path d="M4 494 16 478H168L180 494z" fill="#c8452f" ${s}/>
<path d="M42 565V196H142V565z" fill="${stone}" ${s}/><path d="M124 565V198H140V565z" fill="${shadow}"/>
<path d="M52 565V206M132 565V206" stroke="${INK}" stroke-width="2" fill="none"/>
<path d="M38 196V184H146V196z" fill="${stone}" ${s}/><path d="M44 184V174H140V184z" fill="${glow}" ${s}/>
<path d="M54 174V124H130V174z" fill="${glow}" ${s}/><path d="M114 172V126H128V172z" fill="${deep}"/>
<path d="M48 174V138L54 130 60 138V174zM124 174V138L130 130 136 138V174z" fill="${glow}" ${s}/>
<circle cx="92" cy="149" r="17" fill="#fff8e6" ${s}/><path d="M92 138V149L100 154" stroke="${INK}" stroke-width="3.500" stroke-linecap="round" fill="none"/>
<path d="M62 124V114H122V124z" fill="${glow}" ${s}/>
<path d="M68 114V66H116V114z" fill="${deep}" ${s}/>
<path d="M68 114V66h7v48zM82 114V66h6v48zM96 114V66h6v48zM109 114V66h7v48z" fill="${glow}" stroke="${INK}" stroke-width="2.500"/>
<path d="M63 66V56H121V66z" fill="${glow}" ${s}/><path d="M72 56V42H112V56z" fill="${glow}" ${s}/>
<path d="M78 42 84 28H100L106 42z" fill="${deep}" ${s}/><path d="M92 28V8" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
<path d="${slots}${base}" fill="#5b2a1c"/></svg>`;
}

// In front, in solid ink: live oaks and the Congress Avenue Bridge.
function riverfront() {
  let d = "M0 170V84";
  for (let x = 0; x < 640; x += 40) d += `q4 -${f(16 + rand() * 22)} 20 -${f(10 + rand() * 8)}q18 -8 20 ${f(14 + rand() * 6)}`;
  d = `${d}V170z`;
  let trees = "M1130 170V96";
  for (let x = 1130; x < 1600; x += 42) trees += `q4 -${f(18 + rand() * 24)} 22 -${f(10 + rand() * 8)}q18 -6 20 ${f(12 + rand() * 6)}`;
  trees += "V170z";
  let arches = "";
  let lamps = "";
  for (let x = 560; x < 1200; x += 92) {
    arches += `M${x + 8} 170V142C${x + 8} 100 ${x + 84} 100 ${x + 84} 142V170z`;
    lamps += `M${x} 82V58`;
  }
  let bulbs = "";
  for (let x = 560; x < 1200; x += 92) bulbs += `<circle cx="${x}" cy="55" r="5"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 170"><path d="M540 100H1210V170H540z" fill="#4d0f26"/><path d="${d}${trees}" fill="${INK}"/><path d="M540 82H1210V170H540z${arches}" fill="${INK}" fill-rule="evenodd"/><path d="${lamps}" stroke="${INK}" stroke-width="4"/><g fill="#ffe45c">${bulbs}</g></svg>`;
}

const save = (name, svg) => writeFileSync(new URL(`../public/comic/${name}.svg`, import.meta.url), svg.replace(/(\.\d)00"/g, '$1"'));
save("downtown", downtown("#8c1531", "#640d26", "#ffc94d"));
seed = 7;
save("downtown-night", downtown("#4a2a9e", "#331a78", "#ffe45c"));
save("ut-tower", tower());
save("riverfront", riverfront());
