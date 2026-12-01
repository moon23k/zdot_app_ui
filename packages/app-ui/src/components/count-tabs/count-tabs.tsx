import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { useSlide } from '../../internal/use-slide';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type CountTabsItem<T extends string> = {
  value: T;
  label: string;
  count?: number;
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
const COUNT_GAP = 3;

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
  label: { ...t.typography.body, color: t.colors.mutedForeground },
  on: { fontWeight: '600', color: t.colors.title },
  count: {
    ...t.typography.body,
    fontWeight: '600',
    color: t.colors.mutedForeground,
  },
  onCount: { color: t.colors.primary },
  line: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    height: LINE,
    borderRadius: LINE,
    backgroundColor: t.colors.primary,
  },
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
          const count = item.count ? item.count : null;
          return (
            <PressableBase
              key={item.value}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={
                count === null ? item.label : `${item.label} ${count}건`
              }
              feedback="none"
              onPress={() => {
                if (selected) return;
                haptic('select');
                onValueChange(item.value);
              }}
              onLayout={slide.measure(item.value)}
              style={s.tab}
            >
              <Text style={[s.label, selected && s.on]}>{item.label}</Text>
              {count === null ? null : (
                <Text style={[s.count, selected && s.onCount]}>
                  {String(count)}
                </Text>
              )}
            </PressableBase>
          );
        })}
        <Animated.View pointerEvents="none" style={[s.line, slide.bar]} />
      </ScrollView>
    </View>
  );
}
