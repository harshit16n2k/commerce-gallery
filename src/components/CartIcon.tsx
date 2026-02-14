import React, { useCallback } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedRef,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useAppSelector } from '../store/hooks';
import { useCartLayout } from './CartLayoutProvider';
import { Colors } from '../theme/colors';

const CartIcon = () => {
  const count = useAppSelector(state => state.cart.items.length);
  const { setCartLayout, cartScale } = useCartLayout();
  const iconRef = useAnimatedRef<View>();

const onLayout = useCallback(() => {
  requestAnimationFrame(() => {
    iconRef.current?.measureInWindow((x, y, width, height) => {
      setCartLayout({ x, y, width, height });
    });
  });
}, [setCartLayout]);


  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cartScale.value }],
  }));

  return (
    <View style={styles.container}>
      <Animated.View ref={iconRef} onLayout={onLayout} style={[styles.icon, animatedStyle]}>
        <Text style={styles.label}>Cart</Text>
      </Animated.View>
      {count > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingRight: 6,
    paddingTop: 2,
  },
  icon: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.ink,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: Colors.surfaceAlt,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.ink,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: 0,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: Colors.surface,
    fontSize: 10,
    fontWeight: '700',
  },
});

export default CartIcon;
