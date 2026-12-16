import { site } from "@/content/site";

const TZ = "America/Chicago";
const WEEKS = 13; // three months
const DAY = 86_400_000;
const PAGES = 5; // per repo, 100 commits a page
const key = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d); // YYYY-MM-DD
const short = (d: Date) => new Intl.DateTimeFormat("en-US", { timeZone: TZ, month: "short", day: "numeric" }).format(d);

type Repo = { name: string; full_name: string; pushed_at: string };
type Commit = { commit: { author: { date: string } } };

const headers: HeadersInit = {
  Accept: "application/vnd.github+json",
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};
const cache = { next: { revalidate: 3600 } };

/** A repo's commits since `since`; [] for an empty repo, null if GitHub refused (e.g. rate limited). */
async function commits(repo: string, since: string): Promise<Commit[] | null> {
  const out: Commit[] = [];
  for (let page = 1; page <= PAGES; page++) {
    try {
      const res = await fetch(
        `https://api.github.com/repos/${repo}/commits?author=${site.github}&since=${since}&per_page=100&page=${page}`,
        { headers, ...cache },
      );
      if (res.status === 409) return out; // empty repository
      if (!res.ok) return null;
      const list: Commit[] = await res.json();
      out.push(...list);
      if (list.length < 100) break;
    } catch {
      return null;
    }
  }
  return out;
}

/**
 * Live from GitHub (refreshed hourly on the server): three months as a strip of weekly squares, shaded by
 * how many commits you made that week, plus the last repo pushed to. Weeks rather than days, so a quiet
 * stretch reads as one light square instead of a row of empty ones. The public events feed lags and drops
 * pushes, so this reads recently pushed repos and their commits directly. Set GITHUB_TOKEN to lift the
 * 60 req/hr unauthenticated limit. Renders nothing if GitHub can't be reached.
 */
export async function GithubActivity() {
  let repos: Repo[] = [];
  try {
    const res = await fetch(`https://api.github.com/users/${site.github}/repos?sort=pushed&per_page=30`, { headers, ...cache });
    if (!res.ok) return null;
    repos = await res.json();
  } catch {
    return null;
  }
  if (!repos.length) return null;

  // Weeks end today: week i covers the 7 days ending (WEEKS - 1 - i) weeks ago.
  const now = new Date().getTime();
  const weekOf = new Map<string, number>();
  const weeks = Array.from({ length: WEEKS }, (_, i) => {
    const end = now - (WEEKS - 1 - i) * 7 * DAY;
    for (let d = 0; d < 7; d++) weekOf.set(key(new Date(end - d * DAY)), i);
    return { start: new Date(end - 6 * DAY), end: new Date(end), n: 0 };
  });

  const since = new Date(now - (WEEKS * 7 + 1) * DAY).toISOString();
  const active = repos.filter((r) => r.pushed_at >= since);
  const lists = await Promise.all(active.map((r) => commits(r.full_name, since)));
  // A partial count would undersell the strip, so show nothing rather than a wrong number.
  if (lists.some((l) => l === null)) return null;
  for (const c of lists.flat() as Commit[]) {
    const i = weekOf.get(key(new Date(c.commit.author.date)));
    if (i !== undefined) weeks[i].n++;
  }

  const total = weeks.reduce((a, w) => a + w.n, 0);
  if (!total) return null;
  const max = Math.max(...weeks.map((w) => w.n));
  const last = repos[0];
  const repo = last.name;

  return (
    <a
      href={`https://github.com/${last.full_name}`}
      target="_blank"
      rel="noopener"
      className="group flex flex-wrap items-center gap-x-5 gap-y-3 outline-offset-4"
      aria-label={`GitHub: ${total} commits in the last 3 months. Last push to ${repo} on ${short(new Date(last.pushed_at))}.`}
    >
      <span className="label text-fg">GitHub</span>
      <span className="flex gap-[2px] md:gap-[3px]" aria-hidden>
        {weeks.map((w, i) => (
          <span key={i} className="group/sq relative">
            <span
              className="block size-2.5 rounded-[2px] transition-transform duration-150 group-hover/sq:scale-125 md:size-3"
              style={{ background: w.n === 0 ? "var(--line)" : "var(--accent)", opacity: w.n === 0 ? 1 : 0.3 + (0.7 * w.n) / max }}
            />
            {/* Tooltip in the style of GitHub's contribution graph. Not on phones: no hover, and the
                right-hand ones would overflow the viewport. */}
            <span
              role="tooltip"
              className="pointer-events-none absolute hidden md:block bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 translate-y-1 rounded-lg bg-fg px-3 py-1.5 text-sm font-medium whitespace-nowrap text-bg opacity-0 shadow-lg transition-[opacity,translate] duration-150 group-hover/sq:translate-y-0 group-hover/sq:opacity-100"
            >
              {w.n === 0 ? "No commits" : `${w.n} ${w.n === 1 ? "commit" : "commits"}`}, {short(w.start)} – {short(w.end)}
              <span className="absolute top-full left-1/2 size-2 -translate-x-1/2 -translate-y-1 rotate-45 bg-fg" aria-hidden />
            </span>
          </span>
        ))}
      </span>
      <span className="label transition-colors group-hover:text-accent">
        {total} commits · 3 mo · {repo}
      </span>
    </a>
  );
}
