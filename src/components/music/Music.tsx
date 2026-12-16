import { getMusic } from "@/lib/spotify";
import { Chapter } from "@/components/Chapter";
import { Records } from "./Records";

const CRATE = 12;

/**
 * The music section on /about: a turntable, a crate of sleeves and a by-decade bar chart, all
 * from your clean Spotify top tracks. Renders nothing in production until Spotify is connected.
 */
export async function Music() {
  const music = await getMusic();
  if (!music) return null;

  // One sleeve per album, in the order you play them most.
  const seen = new Set<string>();
  const records = music.tracks.filter((t) => !seen.has(t.albumId) && seen.add(t.albumId)).slice(0, CRATE);

  // Every clean top track counts toward its decade, not just the ones in the crate.
  const byDecade = new Map<number, number>();
  for (const t of music.tracks) {
    const d = Math.floor(t.year / 10) * 10;
    byDecade.set(d, (byDecade.get(d) ?? 0) + 1);
  }
  // A fixed run of decades (60s to now, earlier if you play older), so empty ones show as dark meters.
  const first = Math.min(1960, ...byDecade.keys());
  const last = Math.floor(new Date().getFullYear() / 10) * 10;
  const decades = Array.from({ length: (last - first) / 10 + 1 }, (_, i) => first + i * 10).map((decade) => ({
    decade,
    n: byDecade.get(decade) ?? 0,
  }));

  return (
    <Chapter id="music-label" title="Music" note={`On repeat · ${music.sample ? "sample" : "via Spotify"}`}>
      <Records records={records} decades={decades} total={music.tracks.length} />
    </Chapter>
  );
}
