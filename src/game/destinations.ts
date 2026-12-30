import type { DestinationId, GeneratorId } from "./types";

export interface Customer {
  name: string;
  skin: string;
  hair: string;
  shirt: string;
  style: "bob" | "bun" | "short" | "curly" | "cap" | "long";
  line: string;
}

export interface Destination {
  id: DestinationId;
  city: string;
  country: string;
  blurb: string;
  restaurant: string;
  theme: string;
  stars: number;
  cost: number;
  /** position on the travel map, in percent */
  map: { x: number; y: number };
  colors: { sky: string; ground: string; wall: string; roof: string; accent: string; trim: string };
  decorations: { id: string; name: string; model: string; cost: number }[];
  customers: Customer[];
}

export const GENERATORS: Record<GeneratorId, { name: string; unlockAt: number }> = {
  coffee: { name: "Coffee Machine", unlockAt: 0 },
  oven: { name: "Bakery Oven", unlockAt: 0 },
  fruit: { name: "Fruit Basket", unlockAt: 0 },
  cooking: { name: "Cooking Station", unlockAt: 3 },
  drinks: { name: "Beverage Station", unlockAt: 6 },
};

export function generatorChain(gen: GeneratorId, dest: DestinationId): string {
  switch (gen) {
    case "coffee":
      return "coffee";
    case "oven":
      return "bakery";
    case "fruit":
      return "fruit";
    case "cooking":
      return `${dest}-dish`;
    case "drinks":
      return `${dest}-drink`;
  }
}

const SKINS = ["#ffdcc0", "#f2c29b", "#d99e73", "#a9714b", "#7d5136"];
const HAIRS = ["#3b2a26", "#8a4b2a", "#e2a93b", "#1f1f2e", "#c8553d", "#b9b4c7"];
const SHIRTS = ["#f28ca0", "#7fb8e6", "#8fd1a8", "#f5b85b", "#b39ddb", "#ff9e80"];
const STYLES: Customer["style"][] = ["bob", "bun", "short", "curly", "cap", "long"];
const LINES = [
  "Something lovely, please!",
  "I've been dreaming of this all day.",
  "A little treat for my friend.",
  "Your café smells wonderful!",
  "Surprise me with your best!",
  "I'll take it to the park.",
];

function cast(seed: number, names: string[]): Customer[] {
  return names.map((name, i) => {
    const n = seed * 7 + i * 11;
    return {
      name,
      skin: SKINS[(n + i) % SKINS.length],
      hair: HAIRS[(n + 2) % HAIRS.length],
      shirt: SHIRTS[(seed + i) % SHIRTS.length],
      style: STYLES[(seed + i) % STYLES.length],
      line: LINES[(seed + i * 5) % LINES.length],
    };
  });
}

const MODELS: Record<string, string[]> = {
  paris: ["tulips", "balloons", "fountain", "fairylights"],
  tokyo: ["lanterns", "luckycat", "bamboo", "petals"],
  bali: ["frangipani", "torches", "surfboards", "kites"],
  venice: ["windowboxes", "gondola", "candles", "banners"],
  seoul: ["silklanterns", "onggi", "maple", "moonlamp"],
  newyork: ["cab", "jukebox", "jazz", "neon"],
  bangkok: ["lotus", "tuktuk", "marketlamps", "flags"],
  london: ["roses", "postbox", "bus", "umbrellas"],
};

function decor(prefix: string, names: string[]) {
  return names.map((name, i) => ({
    id: `${prefix}-${i}`,
    model: MODELS[prefix][i],
    name,
    cost: [150, 350, 700, 1200][i],
  }));
}

export const DESTINATIONS: Destination[] = [
  {
    id: "paris",
    city: "Paris",
    country: "France",
   
    blurb: "Warm croissants under the Eiffel Tower.",
    restaurant: "Le Petit Wagon",
    theme: "Parisian Rose",
    stars: 0,
    cost: 0,
    map: { x: 46, y: 35 },
    colors: { sky: "#bfe0f7", ground: "#e9d8c4", wall: "#fbeedd", roof: "#8a93b8", accent: "#e8788f", trim: "#4f6d7a" },
    decorations: decor("paris", ["Tulip Planters", "Balloon Cart", "Little Fountain", "Fairy Lights"]),
    customers: cast(1, ["Amélie", "Hugo", "Margaux", "Théo", "Colette", "Louis"]),
  },
  {
    id: "tokyo",
    city: "Tokyo",
    country: "Japan",
   
    blurb: "Cherry blossoms and careful craft.",
    restaurant: "Sakura Stop",
    theme: "Blossom Lantern",
    stars: 20,
    cost: 500,
    map: { x: 89, y: 43 },
    colors: { sky: "#fbdbe6", ground: "#d9d3cf", wall: "#f7f0e6", roof: "#4d5575", accent: "#e4574f", trim: "#6b4a3a" },
    decorations: decor("tokyo", ["Paper Lanterns", "Lucky Cat", "Bamboo Grove", "Petal Shower"]),
    customers: cast(2, ["Haruka", "Ren", "Yui", "Sota", "Aoi", "Daichi"]),
  },
  {
    id: "bali",
    city: "Bali",
    country: "Indonesia",
   
    blurb: "Palm shade, sea breeze and sambal.",
    restaurant: "Warung Senja",
    theme: "Tropical Sunset",
    stars: 50,
    cost: 1200,
    map: { x: 80, y: 68 },
    colors: { sky: "#ffe0bd", ground: "#f0d9a8", wall: "#f3e3c3", roof: "#a9714b", accent: "#2fa58c", trim: "#7d5136" },
    decorations: decor("bali", ["Frangipani Pots", "Tiki Torches", "Surfboard Rack", "Beach Kites"]),
    customers: cast(3, ["Ayu", "Made", "Putri", "Wayan", "Sari", "Ketut"]),
  },
  {
    id: "venice",
    city: "Venice",
    country: "Italy",
   
    blurb: "Gelato by the glittering canals.",
    restaurant: "La Piccola Riva",
    theme: "Canal Terracotta",
    stars: 90,
    cost: 2000,
    map: { x: 56, y: 44 },
    colors: { sky: "#cbe8f5", ground: "#d8c3ae", wall: "#f3c9a5", roof: "#c4664a", accent: "#2f8f8a", trim: "#7a4535" },
    decorations: decor("venice", ["Window Boxes", "Spare Gondola", "Table Candles", "Carnival Banners"]),
    customers: cast(4, ["Giulia", "Marco", "Chiara", "Luca", "Bianca", "Enzo"]),
  },
  {
    id: "seoul",
    city: "Seoul",
    country: "South Korea",
   
    blurb: "Hanok roofs and midnight bingsu.",
    restaurant: "Moonlight Madang",
    theme: "Hanok Twilight",
    stars: 140,
    cost: 3000,
    map: { x: 78, y: 32 },
    colors: { sky: "#d6d1f3", ground: "#cfc7c0", wall: "#efe6da", roof: "#3f4a5c", accent: "#d9637e", trim: "#5d4037" },
    decorations: decor("seoul", ["Cheongsachorong", "Onggi Jars", "Maple Corner", "Moon Lamp"]),
    customers: cast(5, ["Ji-woo", "Min-jun", "Seo-yeon", "Ha-joon", "Soo-ah", "Do-yun"]),
  },
  {
    id: "newyork",
    city: "New York",
    country: "USA",
   
    blurb: "Big city, big burgers, bright lights.",
    restaurant: "Corner Comet Diner",
    theme: "Retro Diner",
    stars: 200,
    cost: 4200,
    map: { x: 26, y: 35 },
    colors: { sky: "#c4d8f7", ground: "#c9c9d1", wall: "#d98b72", roof: "#59607a", accent: "#ffbe3d", trim: "#3d4a66" },
    decorations: decor("newyork", ["Yellow Cab", "Jukebox", "Street Jazz", "Neon Sign"]),
    customers: cast(6, ["Maya", "Jordan", "Riley", "Marcus", "Nina", "Eli"]),
  },
  {
    id: "bangkok",
    city: "Bangkok",
    country: "Thailand",
   
    blurb: "Golden temples and sizzling woks.",
    restaurant: "Golden Lotus Cart",
    theme: "Festival Gold",
    stars: 270,
    cost: 5500,
    map: { x: 74, y: 50 },
    colors: { sky: "#ffe7ad", ground: "#e0c9a6", wall: "#fff2d0", roof: "#c2503a", accent: "#e8a317", trim: "#2e7d6b" },
    decorations: decor("bangkok", ["Lotus Pond", "Tuk-Tuk", "Night Market Lamps", "Festival Flags"]),
    customers: cast(7, ["Mali", "Niran", "Ploy", "Anan", "Fah", "Krit"]),
  },
  {
    id: "london",
    city: "London",
    country: "United Kingdom",
   
    blurb: "A cosy tea room on a drizzly day.",
    restaurant: "The Kettle & Compass",
    theme: "Royal Tea",
    stars: 350,
    cost: 7000,
    map: { x: 41, y: 19 },
    colors: { sky: "#d3dde8", ground: "#c4bdb5", wall: "#e8ded0", roof: "#4a5568", accent: "#c73e4a", trim: "#24524a" },
    decorations: decor("london", ["Rose Baskets", "Post Box", "Red Bus", "Patio Umbrellas"]),
    customers: cast(8, ["Imogen", "Archie", "Freya", "Oscar", "Harriet", "Alfie"]),
  },
];

export const destById = (id: DestinationId) => DESTINATIONS.find((d) => d.id === id)!;
