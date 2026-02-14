import { useCallback } from 'react';
import {
  Easing,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { LayoutRect } from '../../../utils/layout';
import { AppDispatch } from '../../../store/store';
import { addItem } from '../../cart/cartSlice';
import { Product } from '../types';

const useAddToCartAnimation = (
  cartLayout: LayoutRect | null,
  destinationLayout: LayoutRect | null,
  product: Product,
  dispatch: AppDispatch,
  triggerCartBounce: () => void
) => {
  const flyX = useSharedValue(0);
  const flyY = useSharedValue(0);
  const flyScale = useSharedValue(0.3);
  const flyOpacity = useSharedValue(0);

  const onAddToCartComplete = useCallback(() => {
    triggerCartBounce();
    dispatch(addItem(product));
  }, [dispatch, product, triggerCartBounce]);

  const handleAddToCart = useCallback(() => {
    if (!cartLayout || !destinationLayout) return;

    const flySize = 60;

    const startX =
      destinationLayout.x +
      destinationLayout.width / 2 -
      flySize / 2;

    const startY =
      destinationLayout.y +
      destinationLayout.height / 2 -
      flySize / 2;

    const endX =
      cartLayout.x +
      cartLayout.width / 2 -
      flySize / 2;

    const endY =
      cartLayout.y +
      cartLayout.height / 2 -
      flySize / 2;

    flyX.value = startX;
    flyY.value = startY;
    flyScale.value = 1;
    flyOpacity.value = 1;

    const duration = 650;


    flyX.value = withTiming(endX, {
      duration,
      easing: Easing.inOut(Easing.cubic),
    });

    flyY.value = withSequence(
      withTiming(startY - 120, {
        duration: duration * 0.35,
        easing: Easing.out(Easing.cubic),
      }),
      withTiming(
        endY,
        {
          duration: duration * 0.65,
          easing: Easing.in(Easing.cubic),
        },
        (finished) => {
          if (finished) {
            scheduleOnRN(onAddToCartComplete);
          }
        }
      )
    );

    flyScale.value = withTiming(0.3, {
      duration,
      easing: Easing.inOut(Easing.cubic),
    });

    flyOpacity.value = withDelay(
      duration * 0.5,
      withTiming(0, { duration: duration * 0.5 })
    );
  }, [cartLayout, destinationLayout, onAddToCartComplete]);

  return {
    flyX,
    flyY,
    flyScale,
    flyOpacity,
    handleAddToCart,
  };
};

export default useAddToCartAnimation;