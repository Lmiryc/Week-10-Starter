/** Mock data for the AI Recipes tab. Ingredients are matched against rescued listings by keyword. */
import { FoodListing } from '@/types/food';

export interface Ingredient {
  id: string;
  label: string;
  emoji: string;
  /** Words in a listing title that count as this ingredient. Empty = pantry staple. */
  keywords: string[];
}

export const INGREDIENTS: Ingredient[] = [
  { id: 'bread', label: 'Bread', emoji: '🍞', keywords: ['sourdough', 'bread', 'croissant'] },
  { id: 'eggs', label: 'Eggs', emoji: '🥚', keywords: ['egg'] },
  { id: 'veggies', label: 'Veggies', emoji: '🥬', keywords: ['produce', 'veggie', 'quinoa'] },
  { id: 'pasta', label: 'Pasta', emoji: '🍝', keywords: ['penne', 'pasta'] },
  { id: 'milk', label: 'Milk', emoji: '🥛', keywords: ['milk'] },
  { id: 'rice', label: 'Rice', emoji: '🍚', keywords: ['rice'] },
  { id: 'fruit', label: 'Fruit', emoji: '🍎', keywords: ['fruit', 'apple', 'strawberr'] },
  { id: 'dough', label: 'Pizza dough', emoji: '🍕', keywords: ['dough'] },
  { id: 'cheese', label: 'Cheese', emoji: '🧀', keywords: [] },
  { id: 'butter', label: 'Butter', emoji: '🧈', keywords: [] },
  { id: 'onion', label: 'Onion', emoji: '🧅', keywords: [] },
  { id: 'garlic', label: 'Garlic', emoji: '🧄', keywords: [] },
];

export interface Recipe {
  id: string;
  title: string;
  emoji: string;
  minutes: number;
  ingredients: string[];
  steps: string[];
}

export const RECIPES: Recipe[] = [
  {
    id: 'french-toast',
    title: 'Day-Old French Toast',
    emoji: '🍞',
    minutes: 15,
    ingredients: ['bread', 'eggs', 'milk', 'butter'],
    steps: ['Whisk eggs and milk.', 'Soak bread slices for 20 seconds each.', 'Fry in butter until golden.'],
  },
  {
    id: 'fried-rice',
    title: 'Veggie Fried Rice',
    emoji: '🍚',
    minutes: 20,
    ingredients: ['rice', 'eggs', 'veggies', 'garlic', 'onion'],
    steps: ['Sauté onion and garlic.', 'Add chopped veggies, then rice.', 'Push aside, scramble eggs, toss together.'],
  },
  {
    id: 'frittata',
    title: 'Garden Frittata',
    emoji: '🍳',
    minutes: 25,
    ingredients: ['eggs', 'veggies', 'cheese', 'onion'],
    steps: ['Soften onion and veggies.', 'Pour in beaten eggs, top with cheese.', 'Bake at 375°F for 12 minutes.'],
  },
  {
    id: 'baked-penne',
    title: 'Cheesy Baked Penne',
    emoji: '🍝',
    minutes: 30,
    ingredients: ['pasta', 'cheese', 'garlic', 'veggies'],
    steps: ['Warm the pasta with garlic and veggies.', 'Top with cheese.', 'Bake until bubbly.'],
  },
  {
    id: 'bread-pudding',
    title: 'Fruit Bread Pudding',
    emoji: '🍮',
    minutes: 45,
    ingredients: ['bread', 'eggs', 'milk', 'fruit', 'butter'],
    steps: ['Cube bread and fruit.', 'Pour over whisked eggs and milk.', 'Dot with butter, bake 35 minutes.'],
  },
  {
    id: 'smoothie',
    title: 'Rescue Smoothie',
    emoji: '🥤',
    minutes: 5,
    ingredients: ['fruit', 'milk'],
    steps: ['Chop fruit.', 'Blend with milk until smooth.'],
  },
  {
    id: 'flatbread',
    title: 'Garlic Veggie Flatbread',
    emoji: '🍕',
    minutes: 20,
    ingredients: ['dough', 'cheese', 'garlic', 'veggies'],
    steps: ['Stretch the dough thin.', 'Top with garlic, veggies, and cheese.', 'Bake at 475°F for 10 minutes.'],
  },
  {
    id: 'rice-pudding',
    title: 'Cinnamon Rice Pudding',
    emoji: '🍨',
    minutes: 35,
    ingredients: ['rice', 'milk', 'fruit'],
    steps: ['Simmer rice in milk, stirring often.', 'Sweeten to taste.', 'Serve topped with fruit.'],
  },
];

/** Ingredient ids found in a set of listings (by title keywords). */
export function ingredientsIn(listings: FoodListing[]) {
  const found = new Set<string>();
  for (const l of listings) {
    const t = l.title.toLowerCase();
    for (const ing of INGREDIENTS) {
      if (ing.keywords.some((k) => t.includes(k))) found.add(ing.id);
    }
  }
  return found;
}

export function ingredientById(id: string) {
  return INGREDIENTS.find((i) => i.id === id);
}
