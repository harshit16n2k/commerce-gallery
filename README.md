# Commerce Gallery

## Tech Stack

- React Native 0.82
- TypeScript
- React Navigation (Native Stack)
- Redux Toolkit
- react-native-reanimated v2+
- react-native-gesture-handler

## Setup

```bash
yarn install
cd ios && pod install && cd ..
yarn ios
# or
yarn android
```


## Architecture
- Feature-based folder structure (gallery, product, cart) to ensure separation of concerns.

- Shared animation logic extracted into reusable hooks:
    - useHeroTransition
    - useAddToCartAnimation

- Layout measurements are performed on the UI thread using Reanimated measure() for accurate hero positioning.

- Cart layout is shared via CartLayoutProvider (Context) to avoid unnecessary Redux-driven re-renders.

- Business state (cart items) managed using Redux Toolkit for predictable state updates.

## Animation Strategy

- All major animations (Hero, Carousel, Add-to-Cart) are powered by Reanimated Shared Values.

- Animations execute on the UI thread using Reanimated worklets.

- Animation worklets run on the UI thread after JS triggers the transitions.

- Carousel snap logic and gesture handling implemented using react-native-gesture-handler + Reanimated for deterministic performance.

- Visual effects (scale/parallax) implemented using interpolate for minimal runtime cost.


## Performance Verification

- Profiled using the React Native Performance Monitor.
- All major animations are driven by Reanimated shared values and execute on the UI thread.
- Observed smooth frame rates during Hero, Carousel, and Add-to-Cart transitions using the React Native Performance Monitor.

## Known Limitations

- Hero transition depends on consistent header height and safe-area handling across screens.
- Infinite carousel assumes at least one product image.

