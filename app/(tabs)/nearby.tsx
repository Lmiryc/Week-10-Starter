import { ComingSoon } from '@/components/ui/ComingSoon';

export default function NearbyScreen() {
  return (
    <ComingSoon
      icon="map"
      title="PantryNear"
      subtitle="See food pickups and backup grocery stores around you."
      features={[
        'Neighborhood map with pickup markers',
        '1, 3, 5 & 10 mile radius options',
        'Listing preview cards',
        'Nearby grocery stores for backup ingredients',
        'Approximate pickup areas to protect privacy',
      ]}
    />
  );
}
