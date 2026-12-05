/* =========================================================
   QUIZ DATA – edit drinks, beauty goals and recipes here.
   Image and icon names are files inside public/assets/
   ========================================================= */

export type Temperature = "hot" | "cold";

export interface Drink {
  name: string;
  temp: Temperature; // decides the cup icon and the recipe
  image: string; // capsule photo shown on the result screen
  taste: string;
  topping: string;
}

export interface Benefit {
  name: string;
  icon: string;
  perk: string;
}

// Question 1: flavours
export const drinks: Drink[] = [
  {
    name: "Beetroot Latte",
    temp: "hot",
    image: "capsulepink.jpg",
    taste: "earthy, rosy and velvety",
    topping: "a pinch of cinnamon",
  },
  {
    name: "Blue Velvet",
    temp: "cold",
    image: "capsuleblue.jpg",
    taste: "smooth, blueberry-kissed",
    topping: "a few frozen blueberries",
  },
  {
    name: "Salted Caramel",
    temp: "hot",
    image: "capsuleorange.jpg",
    taste: "buttery, slightly salty",
    topping: "a tiny pinch of sea salt",
  },
  {
    name: "Matcha Mint",
    temp: "cold",
    image: "capsulegreen.jpg",
    taste: "fresh, green and cooling",
    topping: "a fresh mint leaf",
  },
  {
    name: "Golden Glow",
    temp: "hot",
    image: "capsuleyellow.jpg",
    taste: "golden, gently spiced",
    topping: "a dusting of turmeric",
  },
  {
    name: "Coconut Mocha",
    temp: "cold",
    image: "capsulebrown.jpg",
    taste: "chocolatey and tropical",
    topping: "toasted coconut flakes",
  },
];

// Question 2: beauty goals
export const benefits: Benefit[] = [
  { name: "Collagen", icon: "collagen.svg", perk: "for bouncy-looking skin" },
  { name: "Antioxidant", icon: "antioxidant.svg", perk: "for a fresh, protected look" },
  { name: "Biotin Complex", icon: "bioten.svg", perk: "for happy hair and nails" },
  { name: "L-Theanine", icon: "ltheanine.svg", perk: "for calm, jitter-free focus" },
  { name: "Pearl powder", icon: "pearlpowder.svg", perk: "for a soft, pearly glow" },
  { name: "Hydration Surge", icon: "hydrationsurge.svg", perk: "for dewy-looking skin" },
];

// Recipes – kept short so the result fits on one screen.
// {topping} is replaced with the drink's topping.
export const recipes: Record<Temperature, string[]> = {
  hot: [
    "Pop a Glowie pod into your coffee machine.",
    "Brew a long coffee (110 ml) into a mug.",
    "Top with 100 ml warm frothed milk.",
    "Stir and finish with {topping}.",
  ],
  cold: [
    "Fill a tall glass with ice.",
    "Brew the pod as an espresso (40 ml) over the ice.",
    "Pour in 150 ml cold milk.",
    "Stir and add {topping}.",
  ],
};

// Cup icon for each temperature
export const tempIcons: Record<Temperature, string> = {
  hot: "hotcoffee.svg",
  cold: "coldcoffee.svg",
};

// Text shown while the result is "brewing"
export const brewingMessages: string[] = [
  "Grinding the beans…",
  "Adding your glow boost…",
  "Pouring with love…",
];

// CTA link. This is a demo, so it's "#" and shows a message instead.
// Later, put a real link here.
export const SHOP_URL = "#";
