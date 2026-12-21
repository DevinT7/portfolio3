/**
 * Draws an arm or a leg from its bones: a smooth centre line whose points carry the limb's
 * half-width there, so muscles are just wider points. Everything on the limb (its colours, shadows,
 * the suit's webbing) is then placed by `t`, 0-1 along it, and `u`, -1 to 1 across it.
 */
export type Bone = [x: number, y: number, r: number];

const f = (n: number) => n.toFixed(1);

export function limb(bones: Bone[]) {
  const last = bones.length - 1;
  // Catmull-Rom through the points, for x, y and width alike.
  const spline = (t: number, k: 0 | 1 | 2) => {
    const s = Math.min(Math.max(t, 0), 1) * last;
    const i = Math.min(Math.floor(s), last - 1);
    const v = s - i;
    const [a, b, c, d] = [bones[Math.max(i - 1, 0)][k], bones[i][k], bones[i + 1][k], bones[Math.min(i + 2, last)][k]];
    return 0.5 * (2 * b + (c - a) * v + (2 * a - 5 * b + 4 * c - d) * v * v + (3 * b - a - 3 * c + d) * v * v * v);
  };
  const at = (t: number, u: number) => {
    const e = 0.01;
    const dx = spline(t + e, 0) - spline(t - e, 0);
    const dy = spline(t + e, 1) - spline(t - e, 1);
    const n = Math.hypot(dx, dy) || 1;
    const r = spline(t, 2) * u;
    return `${f(spline(t, 0) - (dy / n) * r)},${f(spline(t, 1) + (dx / n) * r)}`;
  };
  const run = (t0: number, t1: number, u: (t: number) => number, steps = 14) =>
    Array.from({ length: steps + 1 }, (_, i) => at(t0 + ((t1 - t0) * i) / steps, u(i / steps)));

  return {
    at,
    /** A stretch of the limb, or part of its width. */
    band: (t0 = 0, t1 = 1, u0 = -1, u1 = 1) => `M${run(t0, t1, () => u0).join("L")}L${run(t1, t0, () => u1).join("L")}Z`,
    /** A brushed shadow or highlight: pointed at both ends, `w` wide in the middle. */
    brush: (t0: number, t1: number, u: number, w: number) =>
      `M${run(t0, t1, () => u).join("L")}L${run(t1, t0, (k) => u + w * Math.sin(k * Math.PI)).join("L")}Z`,
    /** Suit webbing: lines along the limb, tied by rings that sag towards the hand or foot. */
    web: (t0: number, t1: number, rings: number, sag = 0.05) => {
      const across = [-1, -0.4, 0.4, 1];
      const lines = across.slice(1, 3).map((u) => `M${run(t0, t1, () => u, 8).join("L")}`);
      for (let i = 0; i <= rings; i++) {
        const t = t0 + ((t1 - t0) * i) / rings;
        lines.push(`M${at(t, -1)}` + across.slice(1).map((u, k) => `Q${at(t + sag, (across[k] + u) / 2)} ${at(t, u)}`).join(""));
      }
      return lines.join("");
    },
  };
}
