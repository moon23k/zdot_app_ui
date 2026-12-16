import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  Platform,
  ScrollView,
  Text as RNText,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type PointerEvent,
  type ViewStyle,
} from 'react-native';
import { Photo } from '../components/photo/photo';
import { Text } from '../components/text/text';
import { PressableBase } from '../internal/pressable-base';
import {
  BackdropScope,
  useBackdropColor,
  type Backdrop,
} from '../internal/backdrop';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import { BottomBar, type TemplateAction } from './parts';

export type DeckCard = {
  key: string;
  title: string;
  art: (size: { width: number; height: number }) => ReactNode;
  overlay?: ReactNode;
};

export type DeckBrand = {
  name: string;
  logo?: string | null;
  color: string;
  onColor: string;
};

export type DeckTemplateProps = {
  brand: DeckBrand;
  cards: readonly DeckCard[];
  primaryAction: TemplateAction;
  bottomInset?: number;
  backdrop?: Backdrop;
};

const MARK = 28;
const BAND = 80;
const MOVE = 4;
const SWIPE = 40;
const FLICK = 0.4;
const LOCK = 450;
const DOT_SLOP = { top: 12, bottom: 12, left: 4, right: 4 };

const web = Platform.OS === 'web';

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    paddingTop: t.space[3],
    paddingHorizontal: t.layout.screenX,
  },
  mark: {
    width: MARK,
    height: MARK,
    borderRadius: t.radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: MARK, height: MARK },
  name: { flexShrink: 1 },
  initial: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    fontWeight: t.weight.medium,
  },
  rail: { flex: 1, minHeight: 0 },
  pager: { flexGrow: 0 },
  card: {
    overflow: 'hidden',
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.panel,
  },
  art: { overflow: 'hidden', backgroundColor: t.colors.muted },
  overlay: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  band: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: t.space[5],
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: t.space[2],
    paddingBottom: t.space[3],
  },
  dot: {
    width: t.space[2],
    height: t.space[2],
    borderRadius: t.radius.full,
    backgroundColor: t.colors.input,
  },
  dotOn: { width: t.space[5], backgroundColor: t.colors.primary },
}));

const snapOn = (
  web
    ? { scrollSnapType: 'x mandatory', cursor: 'grab', userSelect: 'none' }
    : null
) as ViewStyle | null;
const snapOff = (
  web
    ? { scrollSnapType: 'none', cursor: 'grabbing', userSelect: 'none' }
    : null
) as ViewStyle | null;
const snapStart = (
  web ? { scrollSnapAlign: 'start' } : null
) as ViewStyle | null;
const snapEnd = (web ? { scrollSnapAlign: 'end' } : null) as ViewStyle | null;

type Drag = {
  x: number;
  from: number;
  start: number;
  at: number;
  moved: boolean;
};

export function DeckTemplate({
  brand,
  cards,
  primaryAction,
  bottomInset = 0,
  backdrop = 'plain',
}: DeckTemplateProps) {
  const t = useTheme();
  const s = useStyles();
  const bg = useBackdropColor(backdrop);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const lock = useRef(0);
  const drag = useRef<Drag | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [index, setIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const gap = t.space[3];
  const top = t.space[5];
  const bottom = t.space[4];
  const page = Math.max(0, size.width - t.layout.screenX * 2 - t.space[6]);
  const height = Math.max(0, size.height - top - bottom);
  const art = { width: page, height: Math.max(0, height - BAND) };
  const step = page + gap;
  const end = Math.max(
    0,
    t.layout.screenX * 2 + cards.length * step - gap - size.width
  );
  const offsets = cards.map((_, i) => Math.min(i * step, end));
  const scrollPad = (
    web
      ? {
          scrollPaddingLeft: t.layout.screenX,
          scrollPaddingRight: t.layout.screenX,
        }
      : null
  ) as ViewStyle | null;

  const nearest = (x: number) =>
    offsets.reduce(
      (best, at, i) =>
        Math.abs(at - x) < Math.abs((offsets[best] ?? 0) - x) ? i : best,
      0
    );

  const go = (target: number) => {
    const next = Math.max(0, Math.min(cards.length - 1, target));
    setIndex(next);
    lock.current = Date.now() + LOCK;
    scroll.current?.scrollTo({ x: offsets[next] ?? 0, animated: true });
  };

  const follow = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    offset.current = e.nativeEvent.contentOffset.x;
    if (drag.current || Date.now() < lock.current) return;
    setIndex(nearest(offset.current));
  };

  const down = (e: PointerEvent) => {
    if (!web || e.nativeEvent.pointerType !== 'mouse') return;
    drag.current = {
      x: e.nativeEvent.clientX,
      from: index,
      start: offset.current,
      at: Date.now(),
      moved: false,
    };
  };

  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.nativeEvent.clientX - d.x;
    if (!d.moved && Math.abs(dx) > MOVE) {
      d.moved = true;
      setDragging(true);
    }
    if (d.moved) scroll.current?.scrollTo({ x: d.start - dx, animated: false });
  };

  const up = (e: PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !d.moved) return;
    const dx = e.nativeEvent.clientX - d.x;
    const fast = Math.abs(dx) / Math.max(1, Date.now() - d.at) > FLICK;
    let target = nearest(d.start - dx);
    if ((Math.abs(dx) > SWIPE || fast) && target === d.from) {
      target = d.from + (dx < 0 ? 1 : -1);
    }
    go(target);
    setTimeout(() => setDragging(false), LOCK);
  };

  const press = (i: number) => {
    if (dragging || i === index) return;
    go(i);
  };

  return (
    <View style={[s.root, { backgroundColor: bg }]}>
      <BackdropScope backdrop={backdrop}>
        <View style={s.head}>
          <View
            style={[
              s.mark,
              { backgroundColor: brand.logo ? t.colors.surface : brand.color },
            ]}
          >
            {brand.logo ? (
              <Photo source={{ uri: brand.logo }} radius={0} style={s.logo} />
            ) : (
              <RNText
                maxFontSizeMultiplier={t.maxFontScale}
                style={[s.initial, { color: brand.onColor }]}
              >
                {brand.name.slice(0, 1)}
              </RNText>
            )}
          </View>
          <Text
            variant="bodyLg"
            weight="medium"
            numberOfLines={1}
            style={s.name}
          >
            {brand.name}
          </Text>
        </View>
        <View
          style={s.rail}
          onLayout={(e: LayoutChangeEvent) => {
            const { width: w, height: h } = e.nativeEvent.layout;
            setSize({ width: w, height: h });
          }}
        >
          {page > 0 && height > 0 ? (
            <ScrollView
              ref={scroll}
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToOffsets={offsets}
              decelerationRate="fast"
              scrollEventThrottle={16}
              onScroll={follow}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onPointerLeave={up}
              contentContainerStyle={{
                gap,
                paddingTop: top,
                paddingBottom: bottom,
                paddingHorizontal: t.layout.screenX,
              }}
              style={[
                s.pager,
                { height: size.height },
                dragging ? snapOff : snapOn,
                scrollPad,
              ]}
            >
              {cards.map((card, i) => (
                <PressableBase
                  key={card.key}
                  feedback="none"
                  accessibilityLabel={card.title}
                  onPress={() => press(i)}
                  style={[
                    s.card,
                    { width: page, height },
                    i === cards.length - 1 && i > 0 ? snapEnd : snapStart,
                  ]}
                >
                  <View style={[s.art, art]}>
                    {card.art(art)}
                    {card.overlay ? (
                      <View style={s.overlay}>{card.overlay}</View>
                    ) : null}
                  </View>
                  <View style={s.band}>
                    <Text
                      variant="title"
                      accessibilityRole="header"
                      numberOfLines={1}
                    >
                      {card.title}
                    </Text>
                  </View>
                </PressableBase>
              ))}
            </ScrollView>
          ) : null}
        </View>
        {cards.length > 1 ? (
          <View style={s.dots}>
            {cards.map((card, i) => (
              <PressableBase
                key={card.key}
                feedback="none"
                hitSlop={DOT_SLOP}
                accessibilityRole="button"
                accessibilityLabel={`${i + 1}`}
                accessibilityState={{ selected: i === index }}
                onPress={() => go(i)}
                style={[s.dot, i === index && s.dotOn]}
              />
            ))}
          </View>
        ) : null}
        <BottomBar primaryAction={primaryAction} bottomInset={bottomInset} />
      </BackdropScope>
    </View>
  );
}
