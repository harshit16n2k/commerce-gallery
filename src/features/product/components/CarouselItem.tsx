import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { Colors } from '../../../theme/colors';

type CarouselItemProps = {
  uri: string;
  index: number;
  width: number;
  scrollX: SharedValue<number>;
};

const CarouselItem = memo(({ uri, index, width, scrollX }: CarouselItemProps) => {
  const animatedStyle = useAnimatedStyle(() => {
    const position = index * width;

    const translateX = interpolate(
      scrollX.value,
      [position - width, position, position + width],
      [width * 0.05, 0, -width * 0.05],
      Extrapolation.CLAMP
    );

    const scale = interpolate(
      scrollX.value,
      [position - width, position, position + width],
      [0.8, 1.1, 0.8],
      Extrapolation.CLAMP
    );

    const opacity = interpolate(
      scrollX.value,
      [position - width, position, position + width],
      [0.6, 1, 0.6],
      Extrapolation.CLAMP
    );

    return {
      opacity,
      transform: [{ translateX }, { scale }],
    };
  }, [index, width]);

  return (
    <View style={[styles.carouselItem, { width }]}>
      <Animated.Image source={{ uri }} style={[styles.carouselImage, animatedStyle]} />
    </View>
  );
});

export default CarouselItem;

const styles = StyleSheet.create({
  carouselItem: {
    height: 380,
    alignItems: 'center',
    justifyContent: 'center',
  },
  carouselImage: {
    width: '85%',
    height: '80%',
    borderRadius: 22,
    backgroundColor: Colors.neutral,
  },
});
