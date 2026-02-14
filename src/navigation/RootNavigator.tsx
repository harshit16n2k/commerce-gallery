import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { enableScreens } from 'react-native-screens';
import ProductGalleryScreen from '../features/product/screens/ProductGalleryScreen';
import ProductDetailScreen from '../features/product/screens/ProductDetailScreen';
import { LayoutRect } from '../utils/layout';
import { Product } from '../features/product/types';

export type RootStackParamList = {
  ProductGallery: undefined;
  ProductDetail: {
    product: Product;
    originLayout: LayoutRect;
  };
};

enableScreens();

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="ProductGallery"
        component={ProductGalleryScreen}
      />
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
      />
    </Stack.Navigator>
  );
};

export default RootNavigator;
