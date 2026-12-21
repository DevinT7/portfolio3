import { site } from "@/content/site";
import { findMedia } from "@/lib/media";
import { Speaker } from "@/components/comic/Speaker";
import { OrderRail } from "./OrderRail";
import styles from "./Kitchen.module.css";

export function Kitchen() {
  const recipes = site.about.kitchen.map((recipe) => {
    const found = findMedia(`kitchen/${recipe.id}`);
    return { ...recipe, photo: found && !found.video ? found.url : null };
  });

  if (!recipes.length) return null;
  return (
    <section aria-labelledby="kitchen-label" className="comic-panel comic-kitchen" data-sfx="SIZZLE! DING! CHOP!">
      <div className="chapter-head rise mb-6 flex items-baseline justify-between gap-6 md:mb-8" data-reveal>
        <h3 id="kitchen-label" className="display scroll-mt-20 text-[clamp(1.5rem,2.6vw,2rem)]">Kitchen</h3>
        <span className={`label ${styles.count}`}>Recipes · {recipes.length}</span>
      </div>
      <Speaker hero="kitchen">And this is what I <em>cook</em> at home!</Speaker>
      <OrderRail recipes={recipes} />
    </section>
  );
}
