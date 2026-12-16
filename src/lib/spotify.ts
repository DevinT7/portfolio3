import { unstable_cache } from "next/cache";

/** One clean (non-explicit) track, flattened to what the music section shows. */
export type Track = {
  id: string;
  title: string;
  artist: string;
  album: string;
  albumId: string;
  year: number;
  cover: string;
  url?: string;
};

export type Music = { tracks: Track[]; sample: boolean };

const ID = process.env.SPOTIFY_CLIENT_ID;
const SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const REFRESH = process.env.SPOTIFY_REFRESH_TOKEN;

type SpotifyTrack = {
  id: string;
  name: string;
  explicit: boolean;
  external_urls?: { spotify?: string };
  artists: { name: string }[];
  album: { id: string; name: string; release_date: string; images: { url: string; width: number | null }[] };
};

async function accessToken(): Promise<string | null> {
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${ID}:${SECRET}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: REFRESH ?? "" }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  return (await res.json()).access_token ?? null;
}

/**
 * Your most played tracks over roughly the last six months, explicit ones dropped, cached for an hour.
 * Only `explicit === false` passes: a track Spotify hasn't flagged either way is left out too.
 */
const topClean = unstable_cache(
  async (): Promise<Track[] | null> => {
    try {
      const token = await accessToken();
      if (!token) return null;
      const res = await fetch("https://api.spotify.com/v1/me/top/tracks?time_range=medium_term&limit=50", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!res.ok) return null;
      const items: SpotifyTrack[] = (await res.json()).items ?? [];
      return items
        .filter((t) => t.explicit === false)
        .map((t) => {
          // Smallest cover that's still sharp at sleeve size.
          const imgs = [...t.album.images].sort((a, b) => (a.width ?? 0) - (b.width ?? 0));
          const cover = (imgs.find((i) => (i.width ?? 0) >= 300) ?? imgs.at(-1))?.url ?? "";
          return {
            id: t.id,
            title: t.name,
            artist: t.artists.map((a) => a.name).join(", "),
            album: t.album.name,
            albumId: t.album.id,
            year: Number(t.album.release_date.slice(0, 4)),
            cover,
            url: t.external_urls?.spotify,
          };
        })
        .filter((t) => t.cover);
    } catch {
      return null;
    }
  },
  ["spotify-top-clean"],
  { revalidate: 3600 },
);

/**
 * Placeholder records for local development only, so the section can be seen before Spotify is
 * connected. Not your listening: real data replaces it as soon as the SPOTIFY_* env vars are set.
 * All tracks are marked not explicit by Apple Music, which the covers come from.
 */
const SAMPLE: Track[] = [
  ["Take On Me", "a-ha", "Hunting High and Low", 1985, "Music/c6/e1/c8/mzi.ixgzfcmc.jpg"],
  ["Everybody Wants to Rule the World", "Tears for Fears", "Songs from the Big Chair", 1985, "Music211/v4/74/41/43/744143ae-afad-8380-106e-1c1bc48922e4/14UMGIM34762.rgb.jpg"],
  ["Africa", "Toto", "Toto IV", 1982, "Music115/v4/69/ce/d2/69ced240-07a7-2a04-bbab-2afbacf30809/074643772822.jpg"],
  ["Billie Jean", "Michael Jackson", "Thriller", 1982, "Music115/v4/32/4f/fd/324ffda2-9e51-8f6a-0c2d-c6fd2b41ac55/074643811224.jpg"],
  ["Running Up That Hill", "Kate Bush", "Hounds of Love", 1985, "Music116/v4/62/97/32/62973286-5bb3-0de7-c051-8b2de8d95472/cover.jpg"],
  ["Everywhere", "Fleetwood Mac", "Tango in the Night", 1987, "Music125/v4/07/7a/2f/077a2f8e-d348-34be-fd5f-f7b655e1dc7c/603497872893.jpg"],
  ["I Wanna Dance with Somebody", "Whitney Houston", "Whitney", 1987, "Music115/v4/86/b5/25/86b525b1-bff1-4bf6-6112-531251b3d672/dj.hthdmusj.jpg"],
  ["You Make My Dreams", "Daryl Hall & John Oates", "Voices", 1980, "Music124/v4/e0/96/ad/e096ad2e-7ec8-480e-8ddf-d9aa469d4610/828765861427.jpg"],
  ["Every Breath You Take", "The Police", "Synchronicity", 1983, "Music221/v4/91/22/4d/91224d23-76f8-0ca3-da49-41f9aeeba1d4/23UM1IM00741.rgb.jpg"],
  ["Dreams", "Fleetwood Mac", "Rumours", 1977, "Music125/v4/dd/77/35/dd773533-06a7-4566-bef4-2c43c24d08f6/603497925759.jpg"],
  ["Blinding Lights", "The Weeknd", "After Hours", 2020, "Music125/v4/6f/bc/e6/6fbce6c4-c38c-72d8-4fd0-66cfff32f679/20UMGIM12176.rgb.jpg"],
].map(([title, artist, album, year, path]) => ({
  id: String(title),
  title: String(title),
  artist: String(artist),
  album: String(album),
  albumId: String(album),
  year: Number(year),
  cover: `https://is1-ssl.mzstatic.com/image/thumb/${path}/600x600bb.jpg`,
}));

/** Clean top tracks from Spotify; the sample in development; null when there's nothing to show. */
export async function getMusic(): Promise<Music | null> {
  if (ID && SECRET && REFRESH) {
    const tracks = await topClean();
    if (tracks?.length) return { tracks, sample: false };
  }
  return process.env.NODE_ENV === "development" ? { tracks: SAMPLE, sample: true } : null;
}
