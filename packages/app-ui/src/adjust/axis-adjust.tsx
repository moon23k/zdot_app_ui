import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import { AXIS_MID, AxisRuler } from './axis-ruler';
import { AxisTabs, type AxisGlyph } from './axis-tabs';

export type AxisLevels = Readonly<Record<string, number>>;

export type AxisAdjustItem = {
  key: string;
  label: string;
  glyph?: AxisGlyph;
};

export type AxisAdjustProps = {
  items: readonly AxisAdjustItem[];
  levels: AxisLevels;
  onChange: (key: string, value: number) => void;
  renderPreview: (
    key: string,
    levels: AxisLevels,
    size: { width: number; height: number }
  ) => ReactNode;
  style?: StyleProp<ViewStyle>;
};

const PEEK = 38;
const LOCK = 700;

const useStyles = makeStyles((t) => ({
  root: { flex: 1, marginHorizontal: -t.layout.screenX },
  rail: { flex: 1, minHeight: 0 },
  pager: { flexGrow: 0 },
  card: {
    overflow: 'hidden',
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.liftSm,
  },
  ruler: { marginTop: t.space[6] - t.space[1] },
  tabs: { marginTop: t.space[3], marginBottom: t.space[2] },
}));

const snap = (
  Platform.OS === 'web'
    ? { scrollSnapType: 'x mandatory', scrollPaddingLeft: 20 }
    : null
) as ViewStyle | null;

const snapped = (
  Platform.OS === 'web' ? { scrollSnapAlign: 'start' } : null
) as ViewStyle | null;

export function AxisAdjust({
  items,
  levels,
  onChange,
  renderPreview,
  style,
}: AxisAdjustProps) {
  const t = useTheme();
  const s = useStyles();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const lock = useRef(0);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [selected, setSelected] = useState(items[0]?.key ?? '');
  const [plain, setPlain] = useState(false);
  const item = items.find((i) => i.key === selected) ?? items[0];
  if (!item) return null;
  const gap = t.space[3];
  const card = Math.max(0, size.width - t.layout.screenX - gap - PEEK - 8);
  const step = card + gap;
  const neutral = Object.fromEntries(
    items.map((i) => [i.key, AXIS_MID])
  ) as AxisLevels;

  const select = (key: string) => {
    const index = items.findIndex((i) => i.key === key);
    setSelected(key);
    lock.current = Date.now() + LOCK;
    scroll.current?.scrollTo({ x: index * step, animated: true });
  };
  const follow = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!step || Date.now() < lock.current) return;
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    const last =
      contentOffset.x + layoutMeasurement.width >= contentSize.width - 4;
    const index = last
      ? items.length - 1
      : Math.min(items.length - 1, Math.round(contentOffset.x / step));
    const key = items[index]?.key;
    if (key !== undefined) setSelected(key);
  };

  return (
    <View style={[s.root, style]}>
      <View
        style={s.rail}
        onLayout={(e: LayoutChangeEvent) => {
          const { width, height } = e.nativeEvent.layout;
          setSize({ width, height });
        }}
      >
        {card > 0 && size.height > 0 ? (
          <ScrollView
            ref={scroll}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={step}
            decelerationRate="fast"
            scrollEventThrottle={16}
            onScroll={follow}
            contentContainerStyle={{
              gap,
              paddingHorizontal: t.layout.screenX,
            }}
            style={[s.pager, { height: size.height }, snap]}
          >
            {items.map(({ key, label }) => (
              <Pressable
                key={key}
                onLongPress={() => setPlain(true)}
                onPressOut={() => setPlain(false)}
                accessibilityLabel={label}
                style={[
                  s.card,
                  { width: card, height: size.height - t.space[1] },
                  snapped,
                ]}
              >
                {renderPreview(key, plain ? neutral : levels, {
                  width: card,
                  height: size.height - t.space[1],
                })}
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
      </View>
      <AxisRuler
        value={levels[item.key] ?? AXIS_MID}
        onChange={(value) => onChange(item.key, value)}
        accessibilityLabel={item.label}
        style={s.ruler}
      />
      <AxisTabs
        items={items}
        selected={item.key}
        onSelect={select}
        style={s.tabs}
      />
    </View>
  );
}
