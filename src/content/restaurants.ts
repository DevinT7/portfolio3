import beli from "./beli.json";

// Places come from Beli via scripts/import-beli.mjs, which rewrites beli.json and
// public/kitchen/places/<id>.webp. Put hand tweaks here so a re-import keeps them.
export type Restaurant = {
  id: string;
  name: string;
  city?: string;
  neighborhood?: string;
  cuisine?: string;
  score: number;
  visited?: string;
  mapsUrl?: string;
  note?: string;
  photoY?: number;
  photoAlt?: string;
};

const tweaks: Record<string, Partial<Restaurant> & { hide?: boolean }> = {
  "whipped-bakery-and-cafe": { photoAlt: "A strawberry-topped cupcake and a cold drink on a marble table" },
  "sangam-chettinad-indian-cuisine": { photoAlt: "A platter of red spiced bites with sliced onion and herbs" },
  "fonda-san-miguel": { photoAlt: "A plate of green enchiladas with rice, beans and tortilla chips" },
  "sushi-warriors": { photoAlt: "Sushi arranged around a purple orchid" },
  "the-pizza-press": { photoAlt: "A half pepperoni, half cheese pizza in an open box" },
  "salt-and-straw": { photoAlt: "Two flavors of ice cream in a red cup" },
  "machi-sushi": { photoAlt: "Rows of nigiri and sushi rolls under purple light" },
  "le-panier": { photoAlt: "A golden flaky pastry on Le Panier bakery paper" },
  "taqueria-de-diez-d-10": { photoAlt: "Tacos with cilantro, lime and sliced radishes" },
  "jacks-fish-spot": { photoAlt: "Fish and chips with a lemon wedge next to two tacos" },
};

export const restaurants: Restaurant[] = (beli.places as Restaurant[])
  .map((place) => ({ ...place, ...tweaks[place.id] }))
  .filter((place) => !tweaks[place.id]?.hide);
