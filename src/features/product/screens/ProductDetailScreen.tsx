import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  Pressable,
  Platform,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { RootStackParamList } from '../../../navigation/RootNavigator';
import { LayoutRect } from '../../../utils/layout';
import { useCartLayout } from '../../../components/CartLayoutProvider';
import { useAppDispatch } from '../../../store/hooks';
import useHeroTransition from '../hooks/useHeroTransition';
import CarouselItem from '../components/CarouselItem';
import useAddToCartAnimation from '../hooks/useAddToCartAnimation';
import AppHeader, { useHeaderHeight } from '../../../components/AppHeader';
import { Colors } from '../../../theme/colors';

type PaginationDotProps = {
  index: number;
  width: number;
  scrollX: SharedValue<number>;
  activeIndex: SharedValue<number>;
};

const PaginationDot = ({ index, width, scrollX, activeIndex }: PaginationDotProps) => {
  const animatedStyle = useAnimatedStyle(() => {
    const center = (index + 1) * width;
    const inputRange = [center - width, center, center + width];
    const scale = interpolate(scrollX.value, inputRange, [0.85, 1.2, 0.85], Extrapolation.CLAMP);
    const opacity = interpolate(scrollX.value, inputRange, [0.5, 1, 0.5], Extrapolation.CLAMP);
    const isActive = activeIndex.value === index;

    return {
      opacity,
      transform: [{ scale }],
      zIndex: isActive ? 1 : 0,
    };
  }, [index, width]);

  return <Animated.View style={[styles.paginationDot, animatedStyle]} />;
};

const clamp = (value: number, min: number, max: number) => {
  'worklet';
  return Math.min(Math.max(value, min), max);
};

const ProductDetailScreen = ({
  route,
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'ProductDetail'>) => {
  const { product, originLayout } = route.params;
  const { width } = useWindowDimensions();
  const dispatch = useAppDispatch();
  const { cartLayout, triggerCartBounce } = useCartLayout();
  const destinationRef = useRef<View>(null);

  const [destinationLayout, setDestinationLayout] = useState<LayoutRect | null>(null);

  const {
    cloneX,
    cloneY,
    cloneWidth,
    cloneHeight,
    cloneOpacity,
    contentOpacity,
    cloneBorderRadius
  } = useHeroTransition(originLayout, destinationLayout);

  const scrollX = useSharedValue(width);
  const panStart = useSharedValue(0);
  const androidOffset = Platform.OS === 'android'
    ? StatusBar.currentHeight ?? 0
    : 0;

  const loopedImages = useMemo(() => {
    if (product.images.length === 0) return [];
    const first = product.images[0];
    const last = product.images[product.images.length - 1];
    return [last, ...product.images, first];
  }, [product.images]);

  const lastRealIndex = product.images.length;

  const maxOffset = useMemo(
    () => Math.max(loopedImages.length - 1, 0) * width,
    [loopedImages.length, width]
  );

  const imageWidth = width * 0.85;
  const imageHeight = 380 * 0.8;
  const imageLeft = (width - imageWidth) / 2;
  const imageTop = (380 - imageHeight) / 2;

  const onDestinationLayout = useCallback(() => {
    requestAnimationFrame(() => {
      destinationRef.current?.measureInWindow((x, y, width, height) => {
        setDestinationLayout({ x, y, width, height });
      });
    });
  }, []);

  const cloneStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    width: cloneWidth.value,
    height: cloneHeight.value,
    opacity: cloneOpacity.value,
    transform: [
      { translateX: cloneX.value },
      { translateY: cloneY.value + androidOffset },
    ],
    overflow: 'hidden', 
    borderRadius: cloneBorderRadius.value,
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));

  const { flyX, flyY, flyScale, flyOpacity, handleAddToCart } =
    useAddToCartAnimation(
      cartLayout,
      destinationLayout,
      product,
      dispatch,
      triggerCartBounce
    );

  const trackStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -scrollX.value }],
  }));

  const activeIndex = useDerivedValue(() => {
    if (product.images.length === 0 || width === 0) return 0;

    const total = product.images.length;
    const rawIndex = Math.round(scrollX.value / width) - 1;
      return ((rawIndex % total) + total) % total;
    });

  useEffect(() => {
    scrollX.value = width;
    panStart.value = width;
  }, [scrollX, panStart, width, loopedImages.length]);

  const flyStyle = useAnimatedStyle(() => ({
    opacity: flyOpacity.value,
    transform: [
      { translateX: flyX.value },
      { translateY: flyY.value },
      { scale: flyScale.value },
    ],
  }));

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .onStart(() => {
          panStart.value = scrollX.value;
        })
        .onUpdate((event) => {
          const next = panStart.value - event.translationX;
          scrollX.value = clamp(next, 0, maxOffset);
        })
        .onEnd((event) => {
          const velocity = event.velocityX;
          const currentIndex = scrollX.value / width;

          let nextIndex;

          if (Math.abs(velocity) > 500) {
            nextIndex =
              velocity > 0
                ? Math.floor(currentIndex)
                : Math.ceil(currentIndex);
          } else {
            nextIndex = Math.round(currentIndex);
          }

        scrollX.value = withTiming(
          nextIndex * width,
          {
            duration: 260,
            easing: Easing.out(Easing.cubic),
          },
          (finished) => {
            if (!finished) return;
            if (nextIndex === 0) {
              scrollX.value = lastRealIndex * width;
            } else if (nextIndex === lastRealIndex + 1) {
              scrollX.value = width;
            }
          }
        );


        }),
    [maxOffset, width]
  );

  return (
    <View style={styles.container}>
      <AppHeader title="Details" onBackPress={navigation.goBack} />
      <View style={styles.content}>
        <Animated.View style={[styles.carouselContainer, contentStyle]}>
          <GestureDetector gesture={panGesture}>
            <Animated.View style={[styles.carouselTrack, trackStyle]}>
              {loopedImages.map((uri, index) => (
                <CarouselItem
                  key={`${product.id}-${index}`}
                  uri={uri}
                  index={index}
                  width={width}
                  scrollX={scrollX}
                />
              ))}
            </Animated.View>
          </GestureDetector>
        </Animated.View>

        {product.images.length > 1 && (
          <View style={styles.pagination}>
            {product.images.map((_, index) => (
              <PaginationDot
                key={`${product.id}-dot-${index}`}
                index={index}
                width={width}
                scrollX={scrollX}
                activeIndex={activeIndex}
              />
            ))}
          </View>
        )}

        <Animated.View
          ref={destinationRef}
          onLayout={onDestinationLayout}
          pointerEvents="none"
          style={[
            styles.destinationAnchor,
            {
              width: imageWidth,
              height: imageHeight,
              left: imageLeft,
              top: imageTop,
            },
          ]}
        />

        <Animated.View style={[styles.detailContent, contentStyle]}>
          <Text style={styles.category}>{product.category}</Text>
          <Text style={styles.title}>{product.name}</Text>
          <Text style={styles.price}>
            ${product.price.toFixed(0)}
          </Text>
          <Text style={styles.description}>
            Thoughtful materials and balanced silhouette make
            this a versatile pick for everyday carry.
          </Text>
          <Pressable onPress={handleAddToCart} style={styles.addButton}>
            <Text style={styles.addButtonText}>Add to Cart</Text>
          </Pressable>
        </Animated.View>
      </View>

      <Animated.View
        pointerEvents="none"
        style={[styles.cloneImage, cloneStyle]}
      >
        <Animated.Image
          source={{ uri: product.images[0] }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[styles.flyImage, flyStyle]}
      >
        <Animated.Image
          source={{ uri: product.images[0] }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
};

export default ProductDetailScreen;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundLight,
  },
  content: {
    flex: 1,
  },
  carouselContainer: {
    height: 380,
    overflow: 'hidden',
  },
  carouselTrack: {
    flexDirection: 'row',
  },
  carouselItem: {
    height: 380,
    alignItems: 'center',
    justifyContent: 'center',
  },
  carouselImage: {
    width: '82%',
    height: '80%',
    borderRadius: 22,
    backgroundColor: Colors.neutral,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.ink,
  },
  destinationAnchor: {
    position: 'absolute',
  },
  detailContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  category: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    color: Colors.textSubtle,
    letterSpacing: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.ink,
    marginTop: 8,
  },
  price: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textBody,
    marginTop: 10,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textMuted,
    marginTop: 14,
  },
  addButton: {
    marginTop: 20,
    backgroundColor: Colors.ink,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  addButtonText: {
    color: Colors.surface,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  cloneImage: {
    position: 'absolute',
    backgroundColor: Colors.neutral,
  },
  flyImage: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 10,
  },
});
