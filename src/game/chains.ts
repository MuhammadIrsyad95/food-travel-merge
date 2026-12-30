import type { ChainDef } from "./types";

/** Add a chain here and give each level a model in src/assets/food. */
function chain(id: string, name: string, color: string, items: string[]): ChainDef {
  return {
    id,
    name,
    color,
    items: items.map((label) => ({ name: label })),
  };
}

const list: ChainDef[] = [
  // Universal chains, available in every city
  chain("coffee", "Coffee", "#e8cdb5", ["Coffee Bean", "Coffee Powder", "Espresso", "Cappuccino", "Latte", "Premium Coffee"]),
  chain("bakery", "Bakery", "#f7ddA8", ["Flour", "Dough", "Croissant", "French Bread", "Pastry", "Premium Bakery"]),
  chain("fruit", "Fruit", "#f8c3c3", ["Apple", "Sliced Apple", "Fruit Bowl", "Fruit Tart", "Premium Dessert"]),

  // Local kitchen and drink chains
  chain("paris-dish", "French Kitchen", "#d9d2f5", ["Farm Egg", "Fine Cheese", "Crêpe", "Croque Monsieur", "Le Grand Dîner"]),
  chain("paris-drink", "Citron", "#fdf0a6", ["Lemon", "Lemon Juice", "Citron Pressé", "Sparkling Cider", "Celebration Toast"]),
  chain("tokyo-dish", "Sushi Counter", "#cfe4f7", ["Rice", "Onigiri", "Sushi", "Bento Box", "Kaiseki Feast"]),
  chain("tokyo-drink", "Matcha", "#cdecc4", ["Tea Leaf", "Matcha Powder", "Matcha", "Tea & Dango", "Tea Ceremony"]),
  chain("bali-dish", "Warung", "#ffd2a8", ["Chili", "Sambal", "Sate", "Nasi Goreng", "Island Feast"]),
  chain("bali-drink", "Coconut", "#c9efe4", ["Young Coconut", "Coconut Water", "Es Campur", "Coconut Ice", "Sunset Cooler"]),
  chain("venice-dish", "Trattoria", "#ffc9b8", ["Tomato", "Pomodoro", "Spaghetti", "Pizza", "Carnival Banquet"]),
  chain("venice-drink", "Gelateria", "#fadcec", ["Fresh Cream", "Gelato Scoop", "Gelato Cone", "Coppa", "Doge Sundae"]),
  chain("seoul-dish", "Hansik", "#f6c8cf", ["Cabbage", "Kimchi", "Gimbap", "Jjigae", "Royal Table"]),
  chain("seoul-drink", "Bingsu Bar", "#e2d6fa", ["Pear", "Citron Tea", "Milk Tea", "Bingsu", "Lantern Party"]),
  chain("newyork-dish", "Diner", "#ffdf9e", ["Beef", "Hot Dog", "Burger", "Diner Combo", "Big Apple Platter"]),
  chain("newyork-drink", "Soda Fountain", "#ffcbdc", ["Strawberry", "Fizzy Soda", "Milkshake", "Shake & Donut", "Rooftop Float"]),
  chain("bangkok-dish", "Street Wok", "#ffe1b3", ["Peanut", "Rice Noodles", "Pad Thai", "Tom Yum", "Temple Feast"]),
  chain("bangkok-drink", "Mango Stall", "#ffe58f", ["Mango", "Mango Nectar", "Thai Tea", "Mango Sticky Rice", "Festival Cooler"]),
  chain("london-dish", "Pub Kitchen", "#d5e0ea", ["Potato", "Chips", "Fish & Chips", "Meat Pie", "Sunday Roast"]),
  chain("london-drink", "Tea Room", "#dbe8d0", ["Tea Leaves", "Teapot", "Cup of Tea", "Afternoon Tea", "Royal Tea"]),
];

export const CHAINS: Record<string, ChainDef> = Object.fromEntries(list.map((c) => [c.id, c]));

export const getItem = (chainId: string, level: number) => CHAINS[chainId].items[level - 1];

export const maxLevel = (chainId: string) => CHAINS[chainId].items.length;

export const itemKey = (chainId: string, level: number) => `${chainId}:${level}`;

export const TOTAL_ITEMS = list.reduce((n, c) => n + c.items.length, 0);
