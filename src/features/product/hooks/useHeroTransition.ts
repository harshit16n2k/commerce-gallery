import { useEffect } from 'react';
import { Easing, useSharedValue, withTiming } from 'react-native-reanimated';
import { LayoutRect } from '../../../utils/layout';

const useHeroTransition = (
  originLayout: LayoutRect,
  destinationLayout: LayoutRect | null
) => {
  const cloneX = useSharedValue(originLayout.x);
  const cloneY = useSharedValue(originLayout.y);
  const cloneWidth = useSharedValue(originLayout.width);
  const cloneHeight = useSharedValue(originLayout.height);
  const cloneOpacity = useSharedValue(1);
  const contentOpacity = useSharedValue(0);
  const cloneBorderRadius = useSharedValue(18);

  useEffect(() => {
    if (!destinationLayout) return;

    const duration = 460;
    const focusedScale = 1.1;
    const scaledWidth = destinationLayout.width * focusedScale;
    const scaledHeight = destinationLayout.height * focusedScale;
    const offsetX = (scaledWidth - destinationLayout.width) / 2;
    const offsetY = (scaledHeight - destinationLayout.height) / 2;

    cloneX.value = withTiming(destinationLayout.x - offsetX, {
      duration,
      easing: Easing.out(Easing.cubic),
    });

    cloneY.value = withTiming(destinationLayout.y - offsetY, {
      duration,
      easing: Easing.out(Easing.cubic),
    });

    cloneWidth.value = withTiming(scaledWidth, {
      duration,
      easing: Easing.out(Easing.cubic),
    });

    cloneHeight.value = withTiming(scaledHeight, {
      duration,
      easing: Easing.out(Easing.cubic),
    });

    cloneBorderRadius.value = withTiming(22, {
      duration,
      easing: Easing.out(Easing.cubic),
    });

    cloneWidth.value = withTiming(
      scaledWidth,
      {
        duration,
        easing: Easing.out(Easing.cubic),
      },
      (finished) => {
        if (finished) {
          contentOpacity.value = 1;

          cloneOpacity.value = 0;
        }
      }
    );
  }, [destinationLayout]);

  return {
    cloneX,
    cloneY,
    cloneWidth,
    cloneHeight,
    cloneOpacity,
    contentOpacity,
    cloneBorderRadius,
  };
};

export default useHeroTransition;
