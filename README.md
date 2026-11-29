# PantryShare Skia Component Library

Six React Native graphics components for the PantryShare Expo app. Storybook renders the same library source in the browser through React Native Web and CanvasKit. The package entry point exports the components, TypeScript props, and color tokens.

## Interactive component gallery

[Open the full Storybook](./components/) to try the components, switch between examples, and adjust props in the Controls panel.

<iframe src="./components/iframe.html?id=pantryshare-overview--gallery&amp;viewMode=story" title="PantryShare Skia component gallery" width="100%" height="660" loading="lazy" style="border:1px solid #dde6d9;border-radius:12px;"></iframe>

### Final App components

These eight stories use the Skia effects from the final PantryShare app. Choose **Final App** in the Storybook sidebar.

| Component | What to try |
| --- | --- |
| [Background Swirl](./components/?path=/story/final-app-background-swirl--discover) | Switch between the Discover shader and the soft screen backdrop |
| [Rescue Jar](./components/?path=/story/final-app-rescue-jar--in-progress) | Change the fill level and watch the liquid rise |
| [Card Glow](./components/?path=/story/final-app-card-glow--selected) | Select a listing to show its animated border |
| [Neighborhood Map](./components/?path=/story/final-app-neighborhood-map--nearby-pickups) | Change the search radius and select a pickup area |
| [Step Tracker](./components/?path=/story/final-app-step-tracker--share-flow) | Move through the five listing steps |
| [Confetti](./components/?path=/story/final-app-confetti--reservation) | Replay the celebration |
| [PantryPoints Ring](./components/?path=/story/final-app-pantrypoints-ring--next-tier) | Change the points or target to see the reward tier fill |
| [Loading Shimmer](./components/?path=/story/final-app-loading-shimmer--recipe-loading) | Preview one or more recipe loading cards |

## Where the components fit

| PantryShare feature | Component | App data |
| --- | --- | --- |
| Discover | `AvailabilityMeter` | Remaining and original portions for a food listing |
| Discover and reservations | `PickupCountdown` | Pickup window start and end timestamps in milliseconds |
| AI Recipes | `ProgressRing` with `variant="recipe"` | Ingredients on hand out of the recipe total |
| Profile and rewards | `ProgressRing` with `variant="points"` | PantryPoints and the next badge target |
| Profile and community impact | `ImpactChart` | Labeled counts by day or week |
| Nearby | `PickupAreaIllustration` | Public neighborhood name for an illustration in the pickup preview |
| Share and Profile | `FeatureBanner` | Heading, optional description, and `share` or `impact` gradient |

Discover keeps its two-column layout and search, filters, favorites, and reservation interactions in React Native. Use a stable listing ID for both list keys and favorites. Pass the latest availability in as props so recycled cells display the current listing. Nearby can show a real map in the app with approximate areas, plus the Skia illustration in the listing preview. Forms, map interactions, account permissions, and recipe generation belong to the app.

## Run the catalog

Use Node 24 or Node 22.13 or later.

```sh
npm ci
npm run storybook
```

Open [localhost:6006](http://localhost:6006). Start with **PantryShare → Overview → Gallery**, then use the component stories to inspect props and states. For a package and static catalog build, run `npm run verify`.

## Use the library in an Expo app

Install the Skia version supported by your Expo SDK. This library has been built against React Native Skia 2.14.0. From the app directory, after pushing the library branch to your fork:

```sh
npx expo install @shopify/react-native-skia
npm install "git+https://github.com/Lmiryc/Week-10-Starter.git#yclmir"
```

For a local install, run `npm pack` in the library checkout and install the resulting archive from the app. The branch includes the package bundle in `dist/`. Rebuild and commit it when changing the public library source.

```tsx
import { AvailabilityMeter, ProgressRing, PickupCountdown } from 'pantryshare-skia';

<AvailabilityMeter remaining={listing.remaining} capacity={listing.capacity} />
<ProgressRing variant="recipe" value={recipe.ingredientsOnHand} target={recipe.ingredientsTotal} />
<PickupCountdown startsAt={Date.parse(reservation.startsAt)} endsAt={Date.parse(reservation.endsAt)} />
```

The countdown is a display derived from timestamps. Your reservation workflow remains responsible for the actual cutoff. Set `animated` on `FeatureBanner` to enable subtle native motion that respects the device's reduced motion setting. If your Expo app also targets web, initialize CanvasKit before importing the library. Follow the [React Native Skia web setup](https://wcandillon.github.io/react-native-skia/v2/docs/getting-started/web/).

## Update the published gallery

GitHub Pages serves this README and the static Storybook in `components/` from the root of `yclmir`. When you change a component or story, run:

```sh
npm run build-pages
```

Commit the updated `components/` output along with the source changes and push `yclmir`. The Storybook assets and CanvasKit binary load from the same Pages site.

## Project structure

- `src/components/` contains the React Native components and Skia drawing code.
- `src/index.ts` defines the app-facing package exports.
- `src/final-app/` contains Storybook adaptations of the final app effects from commit `b9a1e2a`.
- `src/stories/` contains mock examples and interactive Storybook controls.
- `dist/` contains the JavaScript bundle and type declarations for Git installs.
- `components/` contains the generated Storybook files for GitHub Pages.
