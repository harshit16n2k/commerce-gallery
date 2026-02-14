import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { SharedValue, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { LayoutRect } from '../utils/layout';

type CartLayoutContextValue = {
  cartLayout: LayoutRect | null;
  setCartLayout: (layout: LayoutRect) => void;
  cartScale: SharedValue<number>;
  triggerCartBounce: () => void;
};

const CartLayoutContext = createContext<CartLayoutContextValue | null>(null);

export const CartLayoutProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [cartLayout, setCartLayout] = useState<LayoutRect | null>(null);
  const cartScale = useSharedValue(1);

  const triggerCartBounce = useCallback(() => {
    cartScale.value = withSequence(
      withTiming(1.15, { duration: 120 }),
      withTiming(1, { duration: 160 })
    );
  }, [cartScale]);

  const value = useMemo(
    () => ({ cartLayout, setCartLayout, cartScale, triggerCartBounce }),
    [cartLayout, triggerCartBounce, cartScale]
  );

  return (
    <CartLayoutContext.Provider value={value}>
      {children}
    </CartLayoutContext.Provider>
  );
};

export const useCartLayout = () => {
  const context = useContext(CartLayoutContext);
  if (!context) {
    throw new Error('useCartLayout must be used within CartLayoutProvider');
  }
  return context;
};
