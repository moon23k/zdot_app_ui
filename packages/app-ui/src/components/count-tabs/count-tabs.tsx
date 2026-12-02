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
import { useSlide } from '../../internal/use-slide';
import { makeStyles } from '../../utils/styles';
import { Skeleton } from '../skeleton/skeleton';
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
  loading?: boolean;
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
  line: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    height: LINE,
    borderRadius: LINE,
    backgroundColor: t.colors.primary,
  },
  ghost: { opacity: 0 },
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
              <Text weight="medium" tone={selected ? 'title' : 'muted'}>
                {item.label}
              </Text>
              {loading ? (
                <CountBlank />
              ) : count === null ? null : (
                <Text weight="medium" tone={selected ? 'primary' : 'muted'}>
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
