import { Chapter } from "@/components/Chapter";
import { site } from "@/content/site";
import { findMedia } from "@/lib/media";
import { OrderRail } from "./OrderRail";
import styles from "./Kitchen.module.css";

export function Kitchen() {
  const recipes = site.about.kitchen.map((recipe) => {
    const found = findMedia(`kitchen/${recipe.id}`);
    return { ...recipe, photo: found && !found.video ? found.url : null };
  });

  if (!recipes.length) return null;
  return (
    <Chapter id="kitchen-label" title="Kitchen" note={<span className={styles.count}>Recipes · {recipes.length}</span>}>
      <OrderRail recipes={recipes} />
    </Chapter>
  );
}
