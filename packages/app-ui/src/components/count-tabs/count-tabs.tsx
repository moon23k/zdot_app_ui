import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { SteadyText } from '../../internal/steady-text';
import { useSlide } from '../../internal/use-slide';
import { useTheme } from '../../theme/theme-provider';
import type { Theme } from '../../types';
import { makeStyles } from '../../utils/styles';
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
  style?: StyleProp<ViewStyle>;
};

const GAP = 22;
const TAB_TOP = 10;
const TAB_BOTTOM = 11;
const LINE = 2;
const DOT = 6;
const DOT_SHIFT = -4;

const tabHeight = (t: Theme) =>
  TAB_TOP + t.typography.body.lineHeight + TAB_BOTTOM;
const touchReach = (t: Theme) =>
  Math.max(0, Math.ceil((t.minTouchSize - tabHeight(t)) / 2));

const useStyles = makeStyles((t) => ({
  root: { borderBottomWidth: 1, borderBottomColor: t.colors.line },
  scroll: { marginVertical: -touchReach(t) },
  content: {
    gap: GAP,
    paddingHorizontal: t.layout.screenX,
    paddingVertical: touchReach(t),
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: TAB_TOP,
    paddingBottom: TAB_BOTTOM,
  },
  line: {
    position: 'absolute',
    left: 0,
    bottom: touchReach(t),
    height: LINE,
    borderRadius: LINE,
    backgroundColor: t.colors.primary,
  },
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
  count: { marginLeft: t.space[1] },
}));

export function CountTabs<T extends string>({
  items,
  value,
  onValueChange,
  style,
}: CountTabsProps<T>) {
  const t = useTheme();
  const s = useStyles();
  const slide = useSlide(value);
  return (
    <View style={[s.root, style]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="tablist"
        style={s.scroll}
        contentContainerStyle={s.content}
      >
        {items.map((item) => {
          const selected = item.value === value;
          const dot = !!item.dot;
          const count = item.count ?? 0;
          const name = count > 0 ? `${item.label} ${count}건` : item.label;
          return (
            <PressableBase
              key={item.value}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={dot ? `${name}, 새 알림` : name}
              feedback={selected ? 'none' : 'row'}
              touchHeight={tabHeight(t)}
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
              {count > 0 ? (
                <Text
                  testID="count-tabs-count"
                  numberOfLines={1}
                  variant="label"
                  tone="muted"
                  style={s.count}
                >
                  {String(count)}
                </Text>
              ) : null}
              {dot ? <View testID="count-tabs-dot" style={s.dot} /> : null}
            </PressableBase>
          );
        })}
        <Animated.View pointerEvents="none" style={[s.line, slide.bar]} />
      </ScrollView>
    </View>
  );
}
