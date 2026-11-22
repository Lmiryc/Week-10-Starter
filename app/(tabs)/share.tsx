import { ComingSoon } from '@/components/ui/ComingSoon';

export default function ShareScreen() {
  return (
    <ComingSoon
      icon="plus"
      title="Share Food"
      subtitle="List extra groceries, baked goods, or meals in under a minute."
      features={[
        'Photo upload interface',
        'Category, quantity & date labels',
        'Allergen and storage info',
        'Pickup area & availability',
        'Progress indicator + Publish Listing',
      ]}
    />
  );
}
