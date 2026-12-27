import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text as RNText,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Path,
  Pattern,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { PressableBase } from '../internal/pressable-base';
import { useScreenInsets } from '../theme/inset-provider';
import { useTheme } from '../theme/theme-provider';
import { contrastRatio } from '../utils/color';
import { makeStyles } from '../utils/styles';
import { BottomBar, type TemplateAction } from './parts';

export type KitTabKey = 'color' | 'logo' | 'font' | 'mood' | 'depth' | 'space';

export type KitPage = {
  key: KitTabKey;
  label: string;
  render: (size: { width: number; height: number }) => ReactNode;
};

export type KitTemplateProps = {
  pages: readonly KitPage[];
  tint: string;
  primaryAction?: TemplateAction;
  bottomInset?: number;
};

const GRAIN_TILE = 24;
const GRAIN: readonly (readonly [number, number])[] = [
  [2, 3],
  [9, 1],
  [17, 5],
  [22, 2],
  [5, 10],
  [13, 8],
  [20, 12],
  [1, 17],
  [8, 15],
  [15, 19],
  [23, 21],
  [4, 22],
  [11, 23],
  [18, 16],
];
const PIN_STEP = 4;
const VIEW = 24;
const PEN = 'M15.5 4.5l4 4L9 19l-5 1 1-5z';
const MOON = 'M15.5 4.5A8 8 0 1 0 19.5 15a6.5 6.5 0 0 1-4-10.5z';
const ARROW = 'M8.5 12h7M10 10.5L8.5 12l1.5 1.5M14 10.5l1.5 1.5-1.5 1.5';
const DASH = '1.6 1.6';

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  band: {
    overflow: 'hidden',
    boxShadow: `inset 0px -${t.lineWidth.hairline}px 0px ${t.colors.line}`,
  },
  row: {
    gap: t.space[3],
    paddingHorizontal: t.layout.screenX,
    paddingTop: t.space[3],
    paddingBottom: t.space[3],
  },
  item: { width: t.controlSize.lg, alignItems: 'center', gap: t.space[2] },
  circle: {
    width: t.controlSize.lg,
    height: t.controlSize.lg,
    borderRadius: t.radius.full,
    boxShadow: t.shadow.kit,
  },
  icon: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clip: {
    ...StyleSheet.absoluteFill,
    borderRadius: t.radius.full,
    overflow: 'hidden',
  },
  label: { ...t.typography.caption, textAlign: 'center' },
  body: { flex: 1 },
  page: {
    paddingHorizontal: t.layout.screenX,
    paddingTop: t.space[3],
    paddingBottom: t.space[3],
  },
}));

function Texture({ id, round }: { id: string; round?: boolean }) {
  const t = useTheme();
  const shape = round ? (
    <Circle cx="50%" cy="50%" r="50%" fill={`url(#${id}g)`} />
  ) : (
    <Rect width="100%" height="100%" fill={`url(#${id}g)`} />
  );
  return (
    <Svg
      width="100%"
      height="100%"
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <Defs>
        <Pattern
          id={`${id}g`}
          width={GRAIN_TILE}
          height={GRAIN_TILE}
          patternUnits="userSpaceOnUse"
        >
          {GRAIN.map(([x, y]) => (
            <Rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill={t.colors.kitGrain}
            />
          ))}
        </Pattern>
        <Pattern
          id={`${id}p`}
          width={PIN_STEP}
          height={PIN_STEP}
          patternUnits="userSpaceOnUse"
        >
          <Path
            d={`M0 0.5H${PIN_STEP}`}
            stroke={t.colors.kitPin}
            strokeWidth={t.lineWidth.hairline}
          />
        </Pattern>
      </Defs>
      {shape}
      {round ? (
        <Circle cx="50%" cy="50%" r="50%" fill={`url(#${id}p)`} />
      ) : (
        <Rect width="100%" height="100%" fill={`url(#${id}p)`} />
      )}
    </Svg>
  );
}

function Glyph({
  kind,
  fill,
  color,
}: {
  kind: KitTabKey;
  fill: boolean;
  color: string;
}) {
  const t = useTheme();
  const size = t.iconSize.lg;
  const w = t.iconStroke.md;
  const line = { stroke: color, strokeWidth: w, fill: 'none' } as const;
  const body = fill ? { stroke: color, strokeWidth: w, fill: color } : line;
  const shape = (() => {
    switch (kind) {
      case 'color':
        return (
          <>
            <Path d={PEN} {...body} />
            {fill ? null : <Path d="M13 7l4 4" {...line} />}
          </>
        );
      case 'logo':
        return fill ? (
          <>
            <Circle cx={12} cy={12} r={7} fill={color} />
            <Circle
              cx={12}
              cy={12}
              r={4.2}
              stroke={t.colors.kitBand}
              strokeWidth={t.lineWidth.hairline}
              strokeDasharray={DASH}
              fill="none"
            />
          </>
        ) : (
          <Circle cx={12} cy={12} r={7} {...line} strokeDasharray={DASH} />
        );
      case 'font':
        return (
          <SvgText
            x={12}
            y={17.4}
            textAnchor="middle"
            fontFamily={t.fontFamily}
            fontSize={t.typography.label.fontSize}
            fill={fill ? color : 'none'}
            stroke={color}
            strokeWidth={fill ? 0 : t.lineWidth.hairline}
          >
            Aa
          </SvgText>
        );
      case 'mood':
        return <Path d={MOON} {...body} />;
      case 'depth':
        return (
          <>
            <Rect x={4} y={4} width={13} height={13} rx={2} {...body} />
            <Path d="M20 8v10a2 2 0 0 1-2 2H8" {...line} />
          </>
        );
      case 'space':
        return (
          <>
            {fill ? (
              <>
                <Rect x={4} y={4} width={2.4} height={16} rx={1} fill={color} />
                <Rect
                  x={17.6}
                  y={4}
                  width={2.4}
                  height={16}
                  rx={1}
                  fill={color}
                />
              </>
            ) : (
              <Path d="M5 4v16M19 4v16" {...line} />
            )}
            <Path d={ARROW} {...line} />
          </>
        );
    }
  })();
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEW} ${VIEW}`}>
      <G strokeLinecap="round" strokeLinejoin="round">
        {shape}
      </G>
    </Svg>
  );
}

function Tab({
  page,
  on,
  ink,
  label,
  onPress,
  onLayout,
}: {
  page: KitPage;
  on: boolean;
  ink: string;
  label: string;
  onPress: () => void;
  onLayout: (e: LayoutChangeEvent) => void;
}) {
  const t = useTheme();
  const s = useStyles();
  const id = `kit${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const fade = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(fade, {
      toValue: on ? 1 : 0,
      duration: t.motion.duration.base,
      useNativeDriver: true,
    }).start();
  }, [fade, on, t.motion.duration.base]);
  return (
    <PressableBase
      feedback="none"
      accessibilityRole="tab"
      accessibilityLabel={page.label}
      accessibilityState={{ selected: on }}
      onPress={onPress}
      onLayout={onLayout}
      style={s.item}
    >
      <View style={[s.circle, { backgroundColor: t.colors.kitBand }]}>
        <View style={s.clip}>
          <Texture id={id} round />
        </View>
        <Animated.View
          style={[s.icon, { opacity: Animated.subtract(1, fade) }]}
        >
          <Glyph kind={page.key} fill={false} color={ink} />
        </Animated.View>
        <Animated.View style={[s.icon, { opacity: fade }]}>
          <Glyph kind={page.key} fill color={ink} />
        </Animated.View>
      </View>
      <RNText
        maxFontSizeMultiplier={t.maxFontScale}
        numberOfLines={1}
        style={[s.label, { fontFamily: t.fontFamily, color: label }]}
      >
        {page.label}
      </RNText>
    </PressableBase>
  );
}

export function KitTemplate({
  pages,
  tint,
  primaryAction,
  bottomInset: givenBottom,
}: KitTemplateProps) {
  const { bottom: bottomInset } = useScreenInsets({ bottom: givenBottom });
  const t = useTheme();
  const s = useStyles();
  const bandId = `kit${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const tabs = useRef<ComponentRef<typeof ScrollView>>(null);
  const body = useRef<ComponentRef<typeof ScrollView>>(null);
  const spots = useRef<{ x: number; width: number }[]>([]);
  const lock = useRef(0);
  const [rowWidth, setRowWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [index, setIndex] = useState(0);
  const ink =
    contrastRatio(tint, t.colors.kitBand) >= 3 ? tint : t.colors.title;

  useEffect(() => {
    const spot = spots.current[index];
    if (!spot || rowWidth === 0) return;
    const end = Math.max(0, contentWidth - rowWidth);
    const x = Math.min(
      end,
      Math.max(0, spot.x + spot.width / 2 - rowWidth / 2)
    );
    tabs.current?.scrollTo({ x, animated: true });
  }, [index, rowWidth, contentWidth]);

  const go = (next: number) => {
    setIndex(next);
    lock.current = Date.now() + t.motion.duration.xlong;
    body.current?.scrollTo({ x: next * size.width, animated: true });
  };

  const follow = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (Date.now() < lock.current || size.width === 0) return;
    const next = Math.round(e.nativeEvent.contentOffset.x / size.width);
    if (next !== index && next >= 0 && next < pages.length) setIndex(next);
  };

  return (
    <View style={s.root}>
      <View style={[s.band, { backgroundColor: t.colors.kitBand }]}>
        <Texture id={bandId} />
        <ScrollView
          ref={tabs}
          horizontal
          showsHorizontalScrollIndicator={false}
          onLayout={(e) => setRowWidth(e.nativeEvent.layout.width)}
          onContentSizeChange={(w) => setContentWidth(w)}
          contentContainerStyle={s.row}
          accessibilityRole="tablist"
        >
          {pages.map((page, i) => (
            <Tab
              key={page.key}
              page={page}
              on={i === index}
              ink={ink}
              label={i === index ? ink : t.colors.faint}
              onPress={() => go(i)}
              onLayout={(e) => {
                const { x, width } = e.nativeEvent.layout;
                spots.current[i] = { x, width };
              }}
            />
          ))}
        </ScrollView>
      </View>
      <View
        style={s.body}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setSize({ width, height });
        }}
      >
        {size.width > 0 ? (
          <ScrollView
            ref={body}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={follow}
            onMomentumScrollEnd={(e) => {
              lock.current = 0;
              follow(e);
            }}
          >
            {pages.map((page) => (
              <View
                key={page.key}
                style={[s.page, { width: size.width, height: size.height }]}
              >
                {page.render({
                  width: size.width - t.layout.screenX * 2,
                  height: size.height - t.space[3] * 2,
                })}
              </View>
            ))}
          </ScrollView>
        ) : null}
      </View>
      {primaryAction ? (
        <BottomBar primaryAction={primaryAction} bottomInset={bottomInset} />
      ) : null}
    </View>
  );
}
