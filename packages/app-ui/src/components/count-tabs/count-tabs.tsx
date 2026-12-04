import {
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { SteadyText } from '../../internal/steady-text';
import { useSlide } from '../../internal/use-slide';
import { makeStyles } from '../../utils/styles';
import { Skeleton } from '../skeleton/skeleton';
import { Text } from '../text/text';

export type CountTabsItem<T extends string> = {
  value: T;
  label: string;
  count?: number;
  dot?: boolean;
};

export type CountTabsProps<T extends string> = {
  items: readonly CountTabsItem<T>[];
  value: T;
  onValueChange: (value: T) => void;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

const GAP = 22;
const TAB_TOP = 10;
const TAB_BOTTOM = 11;
const LINE = 2;
const COUNT_GAP = 3;
const DOT = 6;
const DOT_SHIFT = -4;

const useStyles = makeStyles((t) => ({
  root: { borderBottomWidth: 1, borderBottomColor: t.colors.line },
  content: { gap: GAP, paddingHorizontal: t.layout.screenX },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: COUNT_GAP,
    paddingTop: TAB_TOP,
    paddingBottom: TAB_BOTTOM,
  },
  line: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    height: LINE,
    borderRadius: LINE,
    backgroundColor: t.colors.primary,
  },
  ghost: { opacity: 0 },
  dot: {
    position: 'absolute',
    top: TAB_TOP,
    right: DOT_SHIFT,
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primaryEdge,
  },
  label: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.body.fontSize,
    letterSpacing: t.typography.body.letterSpacing,
    lineHeight: t.typography.body.lineHeight,
    fontWeight: t.weight.regular,
    color: t.colors.mutedForeground,
  },
  labelOn: { color: t.colors.title },
  strong: { fontWeight: t.weight.medium },
}));

function CountBlank() {
  const s = useStyles();
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <Text weight="medium" style={s.ghost}>
        0
      </Text>
      <Skeleton text="body" style={StyleSheet.absoluteFill} />
    </View>
  );
}

export function CountTabs<T extends string>({
  items,
  value,
  onValueChange,
  loading = false,
  style,
}: CountTabsProps<T>) {
  const s = useStyles();
  const slide = useSlide(value);
  return (
    <View style={[s.root, style]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="tablist"
        contentContainerStyle={s.content}
      >
        {items.map((item) => {
          const selected = item.value === value;
          const count = !loading && item.count ? item.count : null;
          const dot = !loading && count === null && !!item.dot;
          return (
            <PressableBase
              key={item.value}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={
                count !== null
                  ? `${item.label} ${count}건`
                  : dot
                    ? `${item.label}, 새 알림`
                    : item.label
              }
              feedback={selected ? 'none' : 'row'}
              onPress={() => {
                if (selected) return;
                haptic('select');
                onValueChange(item.value);
              }}
              onLayout={slide.measure(item.value)}
              style={s.tab}
            >
              <SteadyText
                selected={selected}
                style={[s.label, selected && s.labelOn]}
                strongStyle={s.strong}
              >
                {item.label}
              </SteadyText>
              {loading ? (
                <CountBlank />
              ) : count === null ? null : (
                <Text
                  weight={selected ? 'medium' : 'regular'}
                  tone={selected ? 'primary' : 'muted'}
                >
                  {String(count)}
                </Text>
              )}
              {dot ? <View testID="count-tabs-dot" style={s.dot} /> : null}
            </PressableBase>
          );
        })}
        <Animated.View pointerEvents="none" style={[s.line, slide.bar]} />
      </ScrollView>
    </View>
  );
}
