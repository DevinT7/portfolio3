import { getMusic } from "@/lib/spotify";
import { Chapter } from "@/components/Chapter";
import { Speaker } from "@/components/comic/Speaker";
import { Records } from "./Records";

const CRATE = 16; // four rows of four

/**
 * The music section on /about: a turntable and a crate of sleeves, from your clean Spotify top
 * tracks (or a snapshot of recent clean plays until Spotify is connected).
 */
export async function Music() {
  const music = await getMusic();

  // One sleeve per album, in the order you play them most.
  const seen = new Set<string>();
  const records = music.tracks.filter((t) => !seen.has(t.albumId) && seen.add(t.albumId)).slice(0, CRATE);

  return (
    <Chapter
      id="music-label"
      title="Music"
      note="On repeat"
      className="comic-panel comic-music"
      sfx="THWIP! BOOM! WUB!"
      speaker={<Speaker hero="music">This is the music I <em>love</em> to listen to!</Speaker>}
    >
      <Records records={records} />
    </Chapter>
  );
}
