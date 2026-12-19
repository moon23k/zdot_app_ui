import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import {
  Image,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { CheckGlyph } from '../internal/glyphs';
import { PressableBase } from '../internal/pressable-base';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import { hslToHex } from './hsl';

export type SwatchStripItem =
  | { key: string; kind: 'color'; color: string; label: string }
  | {
      key: string;
      kind: 'gradient';
      colors: readonly [string, string];
      label: string;
    }
  | { key: string; kind: 'image'; uri: string; label: string }
  | { key: string; kind: 'spectrum'; label: string }
  | { key: string; kind: 'tool'; icon: ReactNode; label: string };

export type SwatchStripProps = {
  items: readonly SwatchStripItem[];
  selected?: string | null;
  onPress: (key: string) => void;
  style?: StyleProp<ViewStyle>;
};

const SIZE = 36;
const RING = 2;
const GAP = 2;
const OUTER = SIZE + (RING + GAP) * 2;

const useStyles = makeStyles((t) => ({
  row: {
    gap: t.space[2],
    paddingHorizontal: t.layout.screenX,
    alignItems: 'center',
  },
  cell: {
    width: OUTER,
    height: OUTER,
    borderRadius: OUTER / 2,
    borderWidth: RING,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  on: { borderColor: t.colors.primary },
  dot: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tool: {
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.background,
  },
  square: { borderRadius: t.radius.sm },
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  check: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));

const HUES = Array.from({ length: 7 }, (_, i) => hslToHex(i * 60, 80, 55));

function Face({ item }: { item: SwatchStripItem }) {
  const s = useStyles();
  if (item.kind === 'color') {
    return <View style={[s.fill, { backgroundColor: item.color }]} />;
  }
  if (item.kind === 'image') {
    return (
      <Image source={{ uri: item.uri }} style={s.fill} resizeMode="cover" />
    );
  }
  if (item.kind === 'tool') {
    return item.icon;
  }
  const id = `sw-${item.key}`;
  const stops = item.kind === 'spectrum' ? HUES : item.colors;
  return (
    <Svg width={SIZE} height={SIZE} style={s.fill}>
      <Defs>
        <LinearGradient
          id={id}
          x1="0"
          y1="0"
          x2={item.kind === 'spectrum' ? '1' : '0.4'}
          y2="1"
        >
          {stops.map((c, i) => (
            <Stop key={i} offset={i / (stops.length - 1)} stopColor={c} />
          ))}
        </LinearGradient>
      </Defs>
      <Circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 2} fill={`url(#${id})`} />
    </Svg>
  );
}

export function SwatchStrip({
  items,
  selected,
  onPress,
  style,
}: SwatchStripProps) {
  const s = useStyles();
  const t = useTheme();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const width = useRef(0);
  const spots = useRef(new Map<string, { x: number; w: number }>());
  const reveal = (key: string | null | undefined, animated: boolean) => {
    const spot = key ? spots.current.get(key) : undefined;
    if (!spot || !width.current) return;
    scroller.current?.scrollTo({
      x: Math.max(0, spot.x + spot.w / 2 - width.current / 2),
      animated,
    });
  };
  useEffect(() => {
    reveal(selected, true);
  }, [selected]);
  return (
    <ScrollView
      ref={scroller}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.row}
      onLayout={(e) => {
        width.current = e.nativeEvent.layout.width;
        reveal(selected, false);
      }}
      style={style}
    >
      {items.map((item) => {
        const on = item.key === selected;
        return (
          <PressableBase
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: on }}
            onPress={() => onPress(item.key)}
            onLayout={(e) => {
              const { x, width: w } = e.nativeEvent.layout;
              spots.current.set(item.key, { x, w });
              if (on) reveal(item.key, false);
            }}
            style={[s.cell, on && s.on]}
          >
            <View
              style={[
                s.dot,
                item.kind === 'tool' && s.tool,
                item.kind === 'image' && s.square,
              ]}
            >
              <Face item={item} />
              {on && item.kind !== 'tool' && item.kind !== 'spectrum' ? (
                <View style={s.check}>
                  <CheckGlyph
                    color={t.colors.primaryForeground}
                    size={t.iconSize.sm}
                  />
                </View>
              ) : null}
            </View>
          </PressableBase>
        );
      })}
    </ScrollView>
  );
}
