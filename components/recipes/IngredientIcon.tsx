import type { ColorValue } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import type { IconName } from '@/components/ui/Icon';
import { ingredientById } from '@/data/mockRecipes';
import type { IngredientSection } from '@/data/mockRecipes';

const SECTION_ICONS: Record<IngredientSection, IconName> = {
  Vegetables: 'leaf',
  Fruit: 'groceries',
  'Grains & bread': 'baking',
  'Dairy & eggs': 'groceries',
  'Spices & herbs': 'leaf',
};

/** Ingredient labels supply the detail; symbols keep every ingredient usable without emoji fonts. */
export function IngredientIcon({ id, size = 16, color }: { id: string; size?: number; color?: ColorValue }) {
  const ingredient = ingredientById(id);
  return <Icon name={ingredient ? SECTION_ICONS[ingredient.section] : 'groceries'} size={size} color={color} />;
}
