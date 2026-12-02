import {
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useSwitch } from '../../internal/motion';
import { PressableBase } from '../../internal/pressable-base';
import { RollText } from '../../internal/roll-text';
import { SteadyText } from '../../internal/steady-text';
import { useSlide } from '../../internal/use-slide';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { haptic } from '../../internal/haptics';
import { Skeleton } from '../skeleton/skeleton';

export type SegmentedTabsItem<T extends string> = {
  value: T;
  label: string;
  count?: number;
};

export type SegmentedTabsProps<T extends string> = {
  items: readonly SegmentedTabsItem<T>[];
  value: T;
  onValueChange: (value: T) => void;
  loading?: boolean;
  bleed?: boolean;
  style?: StyleProp<ViewStyle>;
};

const BAR = 2;

const useStyles = makeStyles((t) => ({
  root: {
    backgroundColor: t.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: t.colors.border,
  },
  bleed: { marginHorizontal: -t.layout.screenX },
  track: {
    flexDirection: 'row',
    gap: t.space[5],
    paddingHorizontal: t.layout.screenX,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: t.space[1],
    paddingVertical: t.space[3],
  },
  label: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.body.fontSize,
    letterSpacing: t.typography.body.letterSpacing,
    lineHeight: t.typography.body.lineHeight,
    fontWeight: t.weight.medium,
    color: t.colors.mutedForeground,
  },
  count: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.eyebrow.fontSize,
    letterSpacing: t.typography.eyebrow.letterSpacing,
    lineHeight: t.typography.eyebrow.lineHeight,
    color: t.colors.mutedForeground,
  },
  strong: { fontWeight: t.weight.medium },
  ghost: { opacity: 0 },
  bar: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    height: BAR,
    borderTopLeftRadius: BAR,
    borderTopRightRadius: BAR,
    backgroundColor: t.colors.primary,
  },
}));

function CountBlank() {
  const t = useTheme();
  const s = useStyles();
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <Animated.Text
        maxFontSizeMultiplier={t.maxFontScale}
        style={[s.count, s.ghost]}
      >
        0
      </Animated.Text>
      <Skeleton text="eyebrow" style={StyleSheet.absoluteFill} />
    </View>
  );
}

function Tab({
  label,
  count,
  loading,
  selected,
  onPress,
  onLayout,
}: {
  label: string;
  count?: number;
  loading: boolean;
  selected: boolean;
  onPress: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
}) {
  const t = useTheme();
  const s = useStyles();
  const on = useSwitch(selected, 'base');
  const idle = t.colors.mutedForeground;
  const ink = t.colors.title;
  const tone = useAnimatedStyle(() => ({
    color: interpolateColor(on.value, [0, 1], [idle, ink]),
  }));
  return (
    <PressableBase
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={
        loading || count === undefined ? label : `${label} ${count}`
      }
      feedback="row"
      onPress={onPress}
      onLayout={onLayout}
      style={s.tab}
    >
      <SteadyText
        selected={selected}
        style={s.label}
        strongStyle={s.strong}
        animatedStyle={tone}
      >
        {label}
      </SteadyText>
      {loading ? (
        <CountBlank />
      ) : count === undefined ? null : (
        <RollText style={s.count} animatedStyle={tone}>
          {count}
        </RollText>
      )}
    </PressableBase>
  );
}

export function SegmentedTabs<T extends string>({
  items,
  value,
  onValueChange,
  loading = false,
  bleed = false,
  style,
}: SegmentedTabsProps<T>) {
  const s = useStyles();
  const slide = useSlide(value);
  return (
    <View style={[s.root, bleed && s.bleed, style]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.track}
        accessibilityRole="tablist"
      >
        {items.map((item) => {
          const selected = item.value === value;
          return (
            <Tab
              key={item.value}
              label={item.label}
              count={item.count}
              loading={loading}
              selected={selected}
              onPress={() => {
                if (selected) return;
                haptic('select');
                onValueChange(item.value);
              }}
              onLayout={slide.measure(item.value)}
            />
          );
        })}
        <Animated.View pointerEvents="none" style={[s.bar, slide.bar]} />
      </ScrollView>
    </View>
  );
}
