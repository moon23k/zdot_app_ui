import {
  Text,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Photo } from '../../components/photo/photo';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { imageSource } from '../image-tile-grid/image-tile-grid';

export type ImageChoiceItem<T extends string> = {
  value: T;
  label: string;
  uri?: string | null;
  source?: ImageSourcePropType;
  disabled?: boolean;
};

export type ImageChoiceProps<T extends string> = {
  items: readonly ImageChoiceItem<T>[];
  value: T | null;
  onValueChange: (value: T) => void;
  aspectRatio?: number;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const RING = 2;

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', gap: t.space[2] },
  slot: { flex: 1, alignItems: 'center', gap: t.space[2] },
  ring: {
    alignSelf: 'stretch',
    padding: RING,
    borderWidth: RING,
    borderColor: 'transparent',
    borderRadius: t.radius.lg + RING * 2,
  },
  ringOn: { borderColor: t.colors.primary },
  label: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.label.fontSize,
    letterSpacing: t.typography.label.letterSpacing,
    lineHeight: t.typography.label.lineHeight,
    fontWeight: '400',
    color: t.colors.mutedForeground,
    textAlign: 'center',
  },
  labelOn: { fontWeight: '500', color: t.colors.primary },
  off: { color: t.colors.disabledForeground },
}));

export function ImageChoice<T extends string>({
  items,
  value,
  onValueChange,
  aspectRatio = 4 / 3,
  accessibilityLabel,
  style,
}: ImageChoiceProps<T>) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[s.row, style]}
    >
      {items.map((item) => {
        const on = item.value === value;
        return (
          <PressableBase
            key={item.value}
            accessibilityRole="radio"
            accessibilityLabel={item.label}
            accessibilityState={{ checked: on, disabled: !!item.disabled }}
            disabled={item.disabled}
            feedback="small"
            onPress={() => {
              if (on) return;
              haptic('select');
              onValueChange(item.value);
            }}
            style={s.slot}
          >
            <View style={[s.ring, on && s.ringOn]}>
              <Photo
                source={imageSource(item)}
                aspectRatio={aspectRatio}
                radius={t.radius.lg}
                seed={item.value}
              />
            </View>
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={t.maxFontScale}
              style={[s.label, on && s.labelOn, item.disabled && s.off]}
            >
              {item.label}
            </Text>
          </PressableBase>
        );
      })}
    </View>
  );
}
