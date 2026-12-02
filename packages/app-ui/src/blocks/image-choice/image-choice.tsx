import {
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Photo } from '../../components/photo/photo';
import { Text } from '../../components/text/text';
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
    borderWidth: t.lineWidth.selected,
    borderColor: 'transparent',
    borderRadius: t.radius.lg + RING * 2,
  },
  ringOn: { borderColor: t.colors.primary },
  label: { textAlign: 'center' },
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
              variant="label"
              tone={item.disabled ? 'disabled' : on ? 'primary' : 'muted'}
              numberOfLines={1}
              style={s.label}
            >
              {item.label}
            </Text>
          </PressableBase>
        );
      })}
    </View>
  );
}
