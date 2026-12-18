// Each ticket uses public/kitchen/<id>.webp or the illustration if there's no photo.
// photoY sets the vertical focal point for the different crops on the ticket and recipe.
export type Recipe = {
  id: string;
  title: string;
  year?: string;
  illustration: "cookie" | "roll" | "lemon" | "banana" | "brownie" | "cake" | "pizza" | "chicken" | "meringue";
  photoY?: number;
  makes?: string;
  ingredients: [amount: string, ingredient: string][];
  steps?: string[];
};

export const kitchen: Recipe[] = [
  {
    id: "pizza",
    title: "Skillet Pizza",
    illustration: "pizza",
    photoY: 65,
    makes: "one 12-inch pizza",
    ingredients: [
      ["250 g", "Pizza dough, at room temperature"],
      ["1 tbsp", "Olive oil"],
      ["90 g", "Tomato sauce"],
      ["150 g", "Low-moisture mozzarella, shredded"],
      ["20 g", "Parmesan, finely grated"],
      ["½ tsp", "Dried oregano"],
      ["1 pinch", "Chili flakes"],
    ],
    steps: [
      "Set an oven rack about 6 inches under the broiler and heat the broiler. Brush a 12-inch oven-safe skillet with the olive oil.",
      "Press and stretch the dough into the skillet so it reaches the edges.",
      "Cook over medium heat for 3–4 minutes, until the bottom is golden and set. Lift an edge to check.",
      "Spread on the sauce. Scatter the mozzarella right to the edges so it crisps against the pan, then the parmesan, oregano and chili flakes.",
      "Broil for 3–5 minutes, until the cheese bubbles and browns in spots. Rest 2 minutes, slide it out and slice.",
    ],
  },
  {
    id: "double-chocolate-meringue-cake",
    title: "Double Chocolate Meringue Cake",
    illustration: "meringue",
    photoY: 43,
    makes: "one 8-inch layer cake",
    ingredients: [
      ["190 g", "All-purpose flour"],
      ["300 g", "Sugar"],
      ["65 g", "Cocoa powder"],
      ["1½ tsp", "Baking soda"],
      ["1 tsp", "Fine salt"],
      ["2", "Large eggs"],
      ["240 ml", "Buttermilk"],
      ["120 ml", "Neutral oil"],
      ["240 ml", "Hot coffee"],
      ["100 g", "Dark chocolate, chopped"],
      ["4", "Egg whites"],
      ["200 g", "Sugar, for the meringue"],
      ["¼ tsp", "Cream of tartar"],
      ["1 tsp", "Vanilla extract"],
      ["To finish", "Rainbow sprinkles"],
    ],
    steps: [
      "Heat the oven to 350°F. Grease two 8-inch round pans and line the bottoms with parchment.",
      "Whisk the flour, sugar, cocoa, baking soda and salt. Whisk in the eggs, buttermilk and oil, then the hot coffee. The batter will be thin. Fold in the chopped chocolate.",
      "Divide between the pans and bake 30–35 minutes, until a toothpick comes out with a few moist crumbs. Cool 10 minutes, turn out and cool completely.",
      "For the meringue, whisk the egg whites, sugar and cream of tartar in a heatproof bowl over simmering water until the sugar dissolves and it reaches 160°F, about 4 minutes.",
      "Take it off the heat, add the vanilla and beat on high until stiff, glossy peaks form and the bowl feels cool, 5–7 minutes.",
      "Stack the layers with meringue between them, swoop the rest over the top and sides, and finish with sprinkles. Best the day it's made.",
    ],
  },
  {
    id: "honey-butter-fried-chicken",
    title: "Honey Butter Fried Chicken",
    illustration: "chicken",
    photoY: 52,
    makes: "3 servings",
    ingredients: [
      ["500 g", "Boneless chicken thighs, bite-size"],
      ["½ tsp", "Fine salt"],
      ["¼ tsp", "Black pepper"],
      ["1", "Large egg"],
      ["60 g", "Cornstarch"],
      ["30 g", "All-purpose flour"],
      ["For frying", "Neutral oil"],
      ["40 g", "Butter"],
      ["1 clove", "Garlic, minced"],
      ["60 ml", "Honey"],
      ["1 tbsp", "Soy sauce"],
    ],
    steps: [
      "Season the chicken with the salt and pepper. Toss with the egg, then the cornstarch and flour until every piece is coated.",
      "Heat 2 inches of oil to 350°F in a heavy pot. Fry in batches for 5–6 minutes, until golden and cooked through. Drain on a rack.",
      "For extra crunch, fry everything again at 375°F for 1–2 minutes.",
      "Melt the butter in a wide pan over medium heat and cook the garlic for 30 seconds. Stir in the honey and soy sauce and let it bubble until slightly thick, 1–2 minutes.",
      "Toss the chicken in the glaze until coated and serve right away.",
    ],
  },
  {
    id: "banana-bread",
    title: "Banana Bread",
    illustration: "banana",
    photoY: 46,
    makes: "1 loaf",
    ingredients: [
      ["3", "Very ripe bananas"],
      ["115 g", "Butter, melted"],
      ["150 g", "Brown sugar"],
      ["1", "Large egg"],
      ["1 tsp", "Vanilla extract"],
      ["1 tsp", "Baking soda"],
      ["½ tsp", "Fine salt"],
      ["½ tsp", "Cinnamon"],
      ["190 g", "All-purpose flour"],
    ],
    steps: [
      "Heat the oven to 350°F. Grease a 9 × 5 inch loaf pan and line it with parchment.",
      "Mash the bananas in a large bowl. Stir in the melted butter, brown sugar, egg and vanilla.",
      "Sprinkle the baking soda, salt and cinnamon over the batter and stir them in. Fold in the flour until no dry streaks remain.",
      "Pour into the pan and bake 55–65 minutes, until a toothpick comes out clean. Cover loosely with foil if the top browns too fast.",
      "Cool in the pan for 10 minutes, then lift out onto a rack.",
    ],
  },
];
