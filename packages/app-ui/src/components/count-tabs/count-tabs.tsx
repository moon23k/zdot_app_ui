import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { SteadyText } from '../../internal/steady-text';
import { useSlide } from '../../internal/use-slide';
import { makeStyles } from '../../utils/styles';

export type CountTabsItem<T extends string> = {
  value: T;
  label: string;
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

const useStyles = makeStyles((t) => ({
  root: { borderBottomWidth: 1, borderBottomColor: t.colors.line },
  content: { gap: GAP, paddingHorizontal: t.layout.screenX },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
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

export function CountTabs<T extends string>({
  items,
  value,
  onValueChange,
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
          const dot = !!item.dot;
          return (
            <PressableBase
              key={item.value}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={dot ? `${item.label}, 새 알림` : item.label}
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
              {dot ? <View testID="count-tabs-dot" style={s.dot} /> : null}
            </PressableBase>
          );
        })}
        <Animated.View pointerEvents="none" style={[s.line, slide.bar]} />
      </ScrollView>
    </View>
  );
}
