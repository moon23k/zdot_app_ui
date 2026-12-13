import { useEffect, useState, type ReactNode } from 'react';
import { Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { CheckGlyph } from '../../internal/glyphs';
import { haptic } from '../../internal/haptics';
import { timing } from '../../internal/motion';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { pickForeground } from '../../utils/color';
import { makeStyles } from '../../utils/styles';

export type ColorCard = {
  key: string;
  color: string;
  name: string;
  caption: string;
  code?: string;
};

export type ColorDeckProps = {
  items: readonly ColorCard[];
  value: string | null;
  onValueChange: (key: string) => void;
  head?: ReactNode;
  inset?: boolean;
};

export type DeckLayout = {
  card: number;
  peek: number;
  lifted: number;
  pile: number;
  view: number;
  side: number;
};

const CARD_RATIO = 1.586;
const LIFT = 1.3;
const PEEK = 64;
const PILE_PEEK = 14;
const PILE_SHOWN = 4;
const PILE_ROOM = 72;
const PINNED_SCALE = 0.04;
const PINNED_SHOWN = 3;
const PILED_SCALE = 0.9;
const CHECK = 24;

export function deckHeight(
  count: number,
  layout: Pick<DeckLayout, 'card' | 'peek'>
) {
  return count > 0 ? (count - 1) * layout.peek + layout.card : 0;
}

export function stackedY(index: number, scroll: number, peek: number) {
  'worklet';
  return Math.max(index * peek, scroll);
}

export function pinnedDepth(index: number, scroll: number, peek: number) {
  'worklet';
  return Math.min(Math.max((scroll - index * peek) / peek, 0), PINNED_SHOWN);
}

export function openY(
  index: number,
  open: number,
  scroll: number,
  layout: Pick<DeckLayout, 'view' | 'pile'>
) {
  'worklet';
  if (index === open) return scroll;
  const rank = index < open ? index : index - 1;
  return (
    scroll + layout.view - layout.pile + Math.min(rank, PILE_SHOWN) * PILE_PEEK
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, gap: t.space[4] },
  inset: { paddingHorizontal: t.space[4] },
  deck: { flex: 1 },
  card: {
    position: 'absolute',
    borderRadius: t.radius['2xl'],
    boxShadow: t.shadow.float,
  },
  face: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: t.space[5],
    paddingVertical: t.space[4],
  },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: t.space[3],
  },
  names: { flexShrink: 1, minWidth: 0 },
  name: {
    ...t.typography.bodyLg,
    fontFamily: t.fontFamily,
    fontWeight: t.weight.medium,
  },
  caption: { ...t.typography.caption, fontFamily: t.fontFamily },
  code: { ...t.typography.title, fontFamily: t.fontFamily },
  check: {
    width: CHECK,
    height: CHECK,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surface,
  },
}));

type CardProps = {
  item: ColorCard;
  index: number;
  selected: boolean;
  scroll: SharedValue<number>;
  open: SharedValue<number>;
  progress: SharedValue<number>;
  layout: DeckLayout;
  onPress: (index: number) => void;
};

function DeckCard({
  item,
  index,
  selected,
  scroll,
  open,
  progress,
  layout,
  onPress,
}: CardProps) {
  const t = useTheme();
  const s = useStyles();
  const ink = pickForeground(item.color, t.colors.foreground, t.colors.surface);
  const moved = useAnimatedStyle(() => {
    const lifted = open.value === index;
    const depth = pinnedDepth(index, scroll.value, layout.peek);
    const rest = stackedY(index, scroll.value, layout.peek);
    const target =
      open.value < 0 ? rest : openY(index, open.value, scroll.value, layout);
    const y = interpolate(progress.value, [0, 1], [rest, target]);
    const restScale = 1 - depth * PINNED_SCALE;
    const scale = lifted
      ? interpolate(progress.value, [0, 1], [restScale, 1])
      : interpolate(
          progress.value,
          [0, 1],
          [restScale, open.value < 0 ? restScale : PILED_SCALE]
        );
    const height = lifted
      ? interpolate(progress.value, [0, 1], [layout.card, layout.lifted])
      : layout.card;
    return {
      height,
      zIndex: lifted && progress.value > 0 ? 1000 : index,
      transform: [{ translateY: y }, { scale }],
    };
  });
  const big = useAnimatedStyle(() => ({
    opacity: open.value === index ? progress.value : 0,
  }));
  return (
    <Animated.View
      style={[
        s.card,
        { left: layout.side, right: layout.side, backgroundColor: item.color },
        moved,
      ]}
    >
      <PressableBase
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={`${item.name}, ${item.caption}`}
        feedback="small"
        onPress={() => onPress(index)}
        style={s.face}
      >
        <View style={s.head}>
          <View style={s.names}>
            <Text
              maxFontSizeMultiplier={t.maxFontScale}
              numberOfLines={1}
              style={[s.name, { color: ink }]}
            >
              {item.name}
            </Text>
            <Text
              maxFontSizeMultiplier={t.maxFontScale}
              numberOfLines={1}
              style={[s.caption, { color: ink }]}
            >
              {item.caption}
            </Text>
          </View>
          {selected ? (
            <View style={s.check}>
              <CheckGlyph color={item.color} size={t.iconSize.sm} />
            </View>
          ) : null}
        </View>
        {item.code ? (
          <Animated.View style={big}>
            <Text
              maxFontSizeMultiplier={t.maxFontScale}
              numberOfLines={1}
              style={[s.code, { color: ink }]}
            >
              {item.code}
            </Text>
          </Animated.View>
        ) : null}
      </PressableBase>
    </Animated.View>
  );
}

export function ColorDeck({
  items,
  value,
  onValueChange,
  head,
  inset = false,
}: ColorDeckProps) {
  const t = useTheme();
  const s = useStyles();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [lifted, setLifted] = useState(-1);
  const scroll = useSharedValue(0);
  const open = useSharedValue(-1);
  const progress = useSharedValue(0);
  const side = inset ? t.space[4] : 0;
  const card = (size.width - side * 2) / CARD_RATIO;
  const layout: DeckLayout = {
    card,
    peek: Math.min(PEEK, card / 2),
    lifted: Math.max(
      card,
      Math.min(size.height - PILE_ROOM - t.space[4], card * LIFT)
    ),
    pile: PILE_ROOM,
    view: size.height,
    side,
  };

  const onScroll = useAnimatedScrollHandler((e) => {
    scroll.value = e.contentOffset.y;
  });

  const lift = (index: number) => {
    haptic('select');
    setLifted(index);
    open.value = index;
    progress.value = withTiming(1, timing(t, 'spring', 'decelerate'));
  };

  const putBack = () => {
    setLifted(-1);
    progress.value = withTiming(0, timing(t, 'move'), (done) => {
      if (done) open.value = -1;
    });
  };

  useEffect(() => {
    setLifted(-1);
    open.value = -1;
    progress.value = 0;
  }, [items, open, progress]);

  const press = (index: number) => {
    const item = items[index];
    if (!item) return;
    if (lifted === index) {
      putBack();
      return;
    }
    if (lifted >= 0) {
      putBack();
      return;
    }
    onValueChange(item.key);
    lift(index);
  };

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize({ width, height });
  };

  return (
    <View style={s.root}>
      {head ? <View style={inset && s.inset}>{head}</View> : null}
      <View
        testID="color-deck"
        accessibilityRole="radiogroup"
        style={s.deck}
        onLayout={onLayout}
      >
        {size.width > 0 ? (
          <Animated.ScrollView
            onScroll={onScroll}
            scrollEventThrottle={16}
            scrollEnabled={lifted < 0}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              height: deckHeight(items.length, layout) + PILE_ROOM,
            }}
          >
            {items.map((item, index) => (
              <DeckCard
                key={item.key}
                item={item}
                index={index}
                selected={item.key === value}
                scroll={scroll}
                open={open}
                progress={progress}
                layout={layout}
                onPress={press}
              />
            ))}
          </Animated.ScrollView>
        ) : null}
      </View>
    </View>
  );
}
