import { restaurants } from "@/content/restaurants";
import { findMedia } from "@/lib/media";
import { Rankings } from "./Rankings";
import styles from "./Beli.module.css";

const FEATURED = 10;

export function Beli() {
  if (!restaurants.length) return null;

  const cities = new Set(restaurants.map((place) => place.city).filter(Boolean));
  const places = restaurants.map((place) => {
    const media = findMedia(`kitchen/places/${place.id}`);
    return { ...place, photo: media && !media.video ? media.url : null };
  });
  // Lead with the best places that have a picture. Everything else is under "See all".
  const pictured = places.filter((place) => place.photo);
  const top = (pictured.length ? pictured : places).slice(0, FEATURED);

  return (
    <section id="beli" aria-labelledby="beli-label" className={styles.beli}>
      <div className={`rise mb-6 md:mb-8 ${styles.header}`} data-reveal>
        <h3 id="beli-label" className={styles.heading}>
          <span className={styles.wordmark}><span className="sr-only">Beli</span></span>
          My restaurant rankings
        </h3>
        <span className="label">
          {places.length} {places.length === 1 ? "place" : "places"}
          {cities.size > 0 && ` · ${cities.size} ${cities.size === 1 ? "city" : "cities"}`}
        </span>
      </div>
      <Rankings top={top} all={places} />
    </section>
  );
}
