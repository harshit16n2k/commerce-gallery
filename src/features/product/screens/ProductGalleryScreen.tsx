import React, { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import ProductCard from '../components/ProductCard';
import { products } from '../data/products';
import { Product } from '../types';
import { LayoutRect } from '../../../utils/layout';
import { RootStackParamList } from '../../../navigation/RootNavigator';
import AppHeader from '../../../components/AppHeader';
import { Colors } from '../../../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductGallery'>;

const ProductGalleryScreen = ({ navigation }: Props) => {
  const handlePress = useCallback(
    (product: Product, layout: LayoutRect) => {
      navigation.navigate('ProductDetail', {
        product,
        originLayout: layout,
      });
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <ProductCard product={item} onPress={handlePress} />
    ),
    [handlePress]
  );

  return (
    <View style={styles.container}>
      <AppHeader title="Gallery" />
      <View style={styles.content}>
        <FlatList
          data={products}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundMuted,
  },
  content: {
    flex: 1,
  },
  listContent: {
    paddingVertical: 12,
  },
  row: {
    paddingHorizontal: 8,
  },
});

export default ProductGalleryScreen;
