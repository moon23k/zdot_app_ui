import {
  Text as RNText,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { useEdge } from '../../internal/edge';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';
import { SegmentedPill, type SegmentedPillProps } from './segmented-pill';

export type SegmentedControlItem<T extends string> = {
  value: T;
  label: string;
  icon?: IconSlot;
  weight?: TextStyle['fontWeight'];
  count?: number;
};

export type SegmentedControlProps<T extends string> =
  SegmentedBarProps<T> | SegmentedPillProps<T>;

type SegmentedBarProps<T extends string> = {
  variant?: 'bar';
  items: readonly SegmentedControlItem<T>[];
  value: T;
  onValueChange: (value: T) => void;
  size?: 'md' | 'lg';
  tone?: 'neutral' | 'primary';
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    padding: t.space[1] - 1,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.recess,
    boxShadow: t.shadow.softIn,
  },
  item: {
    flex: 1,
    flexDirection: 'row',
    gap: t.space[1],
    height: t.space[8] + t.space[1],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
  },
  on: { backgroundColor: t.colors.background, boxShadow: t.shadow.softUpSm },
  sample: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    color: t.colors.secondaryForeground,
  },
  sampleLg: t.typography.body,
  sampleOn: { color: t.colors.title },
  samplePrimary: { color: t.colors.primary },
  lgRoot: {
    padding: t.space[1],
    borderRadius: t.radius.full,
  },
  lgItem: {
    height: t.controlSize.sm,
    borderRadius: t.radius.full,
  },
}));

export function SegmentedControl<T extends string>(
  props: SegmentedControlProps<T>
) {
  useEdge(0, 0, 'field');
  if (props.variant === 'pill') {
    return <SegmentedPill {...props} />;
  }
  return <SegmentedBar {...props} />;
}

function SegmentedBar<T extends string>({
  items,
  value,
  onValueChange,
  size = 'md',
  tone = 'neutral',
  style,
}: SegmentedBarProps<T>) {
  const t = useTheme();
  const s = useStyles();
  const lg = size === 'lg';
  const primary = tone === 'primary';
  const onColor = primary ? t.icon.accent : t.icon.strong;
  const height = lg ? t.controlSize.sm : t.space[8] + t.space[1];
  return (
    <View accessibilityRole="tablist" style={[s.root, lg && s.lgRoot, style]}>
      {items.map((item) => {
        const on = item.value === value;
        const count = item.count ? item.count : null;
        return (
          <PressableBase
            key={item.value}
            feedback={on ? 'none' : 'row'}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={
              count === null ? item.label : `${item.label} ${count}`
            }
            touchHeight={height}
            onPress={() => {
              if (!on) onValueChange(item.value);
            }}
            style={[s.item, lg && s.lgItem, on && s.on]}
          >
            {item.icon ? (
              renderIcon(item.icon, {
                color: on ? onColor : t.icon.default,
                size: t.iconSize.md,
              })
            ) : (
              <>
                {item.weight ? (
                  <RNText
                    numberOfLines={1}
                    maxFontSizeMultiplier={t.maxFontScale}
                    style={[
                      s.sample,
                      lg && s.sampleLg,
                      on && s.sampleOn,
                      on && primary && s.samplePrimary,
                      { fontWeight: item.weight },
                    ]}
                  >
                    {item.label}
                  </RNText>
                ) : (
                  <Text
                    numberOfLines={1}
                    variant={lg ? 'body' : 'label'}
                    tone={on ? (primary ? 'primary' : 'title') : 'secondary'}
                    weight="medium"
                  >
                    {item.label}
                  </Text>
                )}
                {count === null ? null : (
                  <Text
                    variant={lg ? 'body' : 'label'}
                    tone={on ? 'muted' : 'secondary'}
                  >
                    {String(count)}
                  </Text>
                )}
              </>
            )}
          </PressableBase>
        );
      })}
    </View>
  );
}
