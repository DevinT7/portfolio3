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
  /** spotify:track:… — lets the turntable play it through Spotify's embed. */
  uri?: string;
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
            uri: `spotify:track:${t.id}`,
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
 * Placeholder records for local development only, so the section can be seen (and played) before
 * Spotify is connected. Not your listening: real data replaces it as soon as the SPOTIFY_* env vars
 * are set. All are clean tracks.
 */
/**
 * Your recent clean plays, then your picks (Spotify marks none of them explicit), shown until the
 * live keys are set. Columns: track id, title, artist, album, album id, year, cover image id.
 */
const SNAPSHOT: Track[] = [
  ["5hXEcqQhEjfZdbIZLO8mf2", "Everything She Wants", "Wham!", "Make It Big", "02f3y3NTsddjdUMoNiBppI", 1984, "a2fc41b0dd6ce4f0d16a4c46"],
  ["4jhsuQCUCJKA5f0bXb6XdJ", "It's My Life", "Talk Talk", "It's My Life", "152Hw6E0tNz3EQNq9c1CDf", 1984, "e01bb936ba3efeb611838813"],
  ["1CgmY8fVN7kstVDZmsdM5k", "P.Y.T. (Pretty Young Thing)", "Michael Jackson", "Thriller", "2ANVost0y2y52ema1E9xAZ", 1982, "32a7d87248d1b75463483df5"],
  ["1HibhNhwk2tljwC4BGGLXV", "I Can't Help It", "Michael Jackson", "Off the Wall", "2ZytN2cY4Zjrr9ukb2rqTP", 1979, "2b74bf21c7e4f56758610949"],
  ["2WfaOiMkCvy7F5fcp2zZ8L", "Take on Me", "a-ha", "Hunting High and Low", "Hunting High and Low", 1985, "e8dd4db47e7177c63b0b7d53"],
  ["0VjIjW4GlUZAMYd2vXMi3b", "Blinding Lights", "The Weeknd", "After Hours", "4yP0hdKOZPNshxUOjY0cZj", 2020, "8863bc11d2aa12b54f5aeb36"],
  ["7J1uxwnxfQLu4APicE5Rnj", "Billie Jean", "Michael Jackson", "Thriller", "2ANVost0y2y52ema1E9xAZ", 1982, "32a7d87248d1b75463483df5"],
  ["1PtQJZVZIdWIYdARpZRDFO", "Running Up That Hill", "Kate Bush", "Hounds of Love", "Hounds of Love", 1985, "ad08f4b38efbff0c0da0f252"],
  ["2tUBqZG2AbRi7Q0BIrVrEj", "I Wanna Dance with Somebody", "Whitney Houston", "Whitney", "Whitney", 1987, "a520a167a62d5548cdb53101"],
  ["0AAMnNeIc6CdnfNU85GwCH", "Self Love", "Metro Boomin & Coi Leray", "Across the Spider-Verse", "1bwbZJ6khPJyVpOaqgKsoZ", 2023, "6ed9aef791159496b286179f"],
  ["2aSC2xhRxOLiiZZVjhbylH", "Hold On, We're Going Home", "Drake & Majid Jordan", "Nothing Was The Same", "1XslIirSxfAhhxRdn4Li9t", 2013, "a90d170c61fb7d063d47161d"],
  ["1prZ0pr6XoRCxcrC3MCL0M", "Everywhere", "Fleetwood Mac", "Greatest Hits", "Greatest Hits", 1988, "eb832efe061888ee7ef10456"],
  ["0ofHAoxe9vBkTCp2UQIavz", "Dreams", "Fleetwood Mac", "Rumours", "Rumours", 1977, "e52a59a28efa4773dd2bfe1b"],
].map(([id, title, artist, album, albumId, year, img]) => ({
  id: String(id),
  title: String(title),
  artist: String(artist),
  album: String(album),
  albumId: String(albumId),
  year: Number(year),
  cover: `https://i.scdn.co/image/ab67616d00001e02${img}`,
  uri: `spotify:track:${id}`,
  url: `https://open.spotify.com/track/${id}`,
}));

/** Clean top tracks from Spotify, or the snapshot until the keys are set or if Spotify fails. */
export async function getMusic(): Promise<Music> {
  if (ID && SECRET && REFRESH) {
    const tracks = await topClean();
    if (tracks?.length) return { tracks, sample: false };
  }
  return { tracks: SNAPSHOT, sample: true };
}
