import { ComingSoon } from '@/components/ui/ComingSoon';

export default function RecipesScreen() {
  return (
    <ComingSoon
      icon="sparkles"
      title="AI Recipes"
      subtitle="Turn rescued ingredients into a meal tonight."
      features={[
        'Ingredient selection cards',
        'Cook Now & Plan a Meal modes',
        'Recipe-match rings (Skia-ready)',
        'Missing ingredient suggestions',
        'PantryBackup for canceled pickups',
      ]}
    />
  );
}
