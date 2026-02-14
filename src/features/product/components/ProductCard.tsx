import React, { memo, useCallback } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { measure, useAnimatedRef } from 'react-native-reanimated';
import { scheduleOnUI, scheduleOnRN } from 'react-native-worklets';

import { Product } from '../types';
import { LayoutRect, toLayoutRect } from '../../../utils/layout';
import { Colors } from '../../../theme/colors';

type ProductCardProps = {
  product: Product;
  onPress: (product: Product, layout: LayoutRect) => void;
};

const ProductCard = ({ product, onPress }: ProductCardProps) => {
  const imageRef = useAnimatedRef<Image>();

  const handlePress = useCallback(() => {
  scheduleOnUI(() => {
    'worklet';

    const layout = measure(imageRef);

    if (!layout) return;
    scheduleOnRN(onPress, product, toLayoutRect(layout));
  
  });
}, [imageRef, onPress, product]);


  return (
    <Pressable onPress={handlePress} style={styles.card}>
      <Animated.Image
        ref={imageRef}
        source={{ uri: product.images[0] }}
        style={styles.image}
      />
      <View style={styles.meta}>
        <Text numberOfLines={1} style={styles.name}>
          {product.name}
        </Text>
        <Text style={styles.price}>${product.price.toFixed(0)}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 8,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: Colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },
  image: {
    height: 150,
    width: '100%',
  },
  meta: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textStrong,
  },
  price: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
});

export default memo(ProductCard);
