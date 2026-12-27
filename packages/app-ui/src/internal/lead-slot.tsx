import type { ReactNode } from 'react';
import {
  StyleSheet,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/theme-provider';
import type { TypographyKey } from '../types';

export type LeadSlotProps = {
  variant?: TypographyKey;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

const styles = StyleSheet.create({
  slot: { alignSelf: 'flex-start', justifyContent: 'center' },
});

export function LeadSlot({
  variant = 'body',
  testID = 'lead-slot',
  style,
  children,
}: LeadSlotProps) {
  const t = useTheme();
  const { fontScale } = useWindowDimensions();
  const minHeight =
    t.typography[variant].lineHeight * Math.min(fontScale || 1, t.maxFontScale);
  return (
    <View testID={testID} style={[styles.slot, { minHeight }, style]}>
      {children}
    </View>
  );
}
