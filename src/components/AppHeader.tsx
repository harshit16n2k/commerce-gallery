import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CartIcon from './CartIcon';
import { Colors } from '../theme/colors';

type AppHeaderProps = {
  title: string;
  onBackPress?: () => void;
};

export const APP_HEADER_BASE_HEIGHT = 56;

export const useHeaderHeight = () => {
  const { top } = useSafeAreaInsets();
  return top + APP_HEADER_BASE_HEIGHT;
};

const AppHeader = ({ title, onBackPress }: AppHeaderProps) => {
  const { top } = useSafeAreaInsets();
   const headerHeight = useHeaderHeight();

  return (
    <View style={[styles.container, { height: headerHeight, paddingTop: top }]}>
      <View style={styles.left}>
        {onBackPress ? (
          <Pressable
            onPress={onBackPress}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <View style={styles.backIcon} />
          </Pressable>
        ) : (
          <View style={styles.leftSpacer} />
        )}
      </View>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.right}>
        <CartIcon />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 12,
    backgroundColor: Colors.surface,
  },
  left: {
    width: 64,
    alignItems: 'flex-start',
  },
  leftSpacer: {
    height: 24,
  },
  backButton: {
    paddingVertical: 4,
    paddingRight: 8,
  },
  backIcon: {
    width: 10,
    height: 10,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: Colors.ink,
    transform: [{ rotate: '45deg' }],
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    color: Colors.ink,
    textAlign: 'center',
  },
  right: {
    width: 64,
    alignItems: 'flex-end',
  },
});

export default AppHeader;
