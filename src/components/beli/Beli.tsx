import { restaurants } from "@/content/restaurants";
import { findMedia } from "@/lib/media";
import { Rankings } from "./Rankings";
import styles from "./Beli.module.css";

export function Beli() {
  if (!restaurants.length) return null;

  const cities = new Set(restaurants.map((place) => place.city).filter(Boolean));
  const places = restaurants.map((place) => {
    const media = findMedia(`kitchen/places/${place.id}`);
    return { ...place, photo: media && !media.video ? media.url : null };
  });

  return (
    <section id="beli" aria-labelledby="beli-label" className={`mt-16 md:mt-28 ${styles.beli}`}>
      <div className="rise mb-6 md:mb-8" data-reveal>
        <div className={styles.header}>
          <h2 id="beli-label" className={styles.heading}>
            <span className={styles.wordmark}><span className="sr-only">Beli</span></span>
            My restaurant rankings
          </h2>
          <span className="label">
            {places.length} {places.length === 1 ? "place" : "places"}
            {cities.size > 0 && ` · ${cities.size} ${cities.size === 1 ? "city" : "cities"}`}
          </span>
        </div>
        <span className="chapter-rule block h-[2px] bg-accent" aria-hidden />
      </div>
      <Rankings places={places} />
    </section>
  );
}
