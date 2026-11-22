import { ComingSoon } from '@/components/ui/ComingSoon';

export default function DevLabScreen() {
  return (
    <ComingSoon
      hasHeader
      icon="lab"
      title="Developer Lab"
      subtitle="Interactive controls for the list-performance assignment demo."
      features={[
        'Grid vs list layouts',
        'Multiple food item types',
        'Sticky category headers',
        'Recycling demonstration',
        'Favorite & reservation state',
        'Add, remove & filter listings',
        'FlashList vs FlatList comparison',
      ]}
    />
  );
}
