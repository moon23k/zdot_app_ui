import {
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { CreditCost } from '../../components/credit/credit';
import { Text } from '../../components/text/text';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { tintShadow } from '../../utils/color';
import { makeStyles } from '../../utils/styles';
import { DeskGlyph, type DeskIcon } from '../logo-desk/desk-icons';
import { DotPattern } from '../logo-desk/dot-surface';

export type MixMore = {
  cost: number;
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export type MixRow = {
  key: string;
  title: string;
  candidates: string[];
  picked: number;
  pinned?: boolean;
  locked?: boolean;
  more?: MixMore;
};

export type MixAction = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export type SectionMixProps = {
  rows: MixRow[];
  renderCard: (row: string, candidate: string, width: number) => ReactNode;
  onPick: (row: string, index: number) => void;
  onPin: (row: string) => void;
  overview: boolean;
  onOverview: (open: boolean) => void;
  onClose: () => void;
  settings?: MixAction;
  shuffle: MixAction;
  again: MixAction & { cost: number };
  primary: MixAction;
  topInset?: number;
  bottomInset?: number;
};

const CARD_SHARE = 0.672;
const OVERVIEW_SHARE = 0.215;
const MAP_W = 40;
const MAP_PAD = 4;
const FALLBACK_TALL = 1.3;
const PEEK = 0.7;
const FADED = 0.5;
const TOP_BUTTON = 40;
const PIN = 28;
const DOCK = 54;
const AGAIN_W = 64;
const MORE_RING = 56;
const HEAD = 30;
const TOP_FADE = 112;
const DOCK_FADE = 132;
const TOP_SPACE = 100;

const useStyles = makeStyles((t) => ({
  fill: { flex: 1 },
  topBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: t.space[3],
    zIndex: 6,
  },
  topGroup: { flexDirection: 'row', gap: t.space[2] },
  round: {
    width: TOP_BUTTON,
    height: TOP_BUTTON,
    borderRadius: TOP_BUTTON / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.deskSheet,
    boxShadow: t.shadow.float,
  },
  fade: { position: 'absolute', left: 0, right: 0, zIndex: 5 },
  head: {
    height: HEAD,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  card: {
    position: 'absolute',
    top: 0,
    overflow: 'hidden',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.deskSheet,
  },
  pin: {
    position: 'absolute',
    top: t.space[2] + 2,
    width: PIN,
    height: PIN,
    borderRadius: PIN / 2,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: t.shadow.float,
    zIndex: 3,
  },
  more: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[3],
  },
  moreRing: {
    width: MORE_RING,
    height: MORE_RING,
    borderRadius: MORE_RING / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.desk,
  },
  map: {
    position: 'absolute',
    right: t.space[2],
    width: MAP_W + MAP_PAD * 2,
    padding: MAP_PAD,
    borderRadius: t.radius.md,
    backgroundColor: t.colors.deskSheet,
    boxShadow: t.shadow.float,
    zIndex: 4,
  },
  mapView: {
    position: 'absolute',
    left: MAP_PAD / 2,
    width: MAP_W + MAP_PAD,
    borderRadius: t.radius.sm,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.primary,
  },
  dock: {
    position: 'absolute',
    left: t.space[5],
    right: t.space[5],
    flexDirection: 'row',
    gap: t.space[3] - 2,
    zIndex: 6,
  },
  dockButton: {
    height: DOCK,
    borderRadius: t.radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.deskSheet,
    boxShadow: t.shadow.float,
  },
  again: { width: AGAIN_W, gap: t.space[1] / 2 },
  primary: {
    flex: 1,
    height: DOCK,
    borderRadius: t.radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.primary,
  },
  spine: {
    position: 'absolute',
    borderWidth: t.lineWidth.selected,
    borderRadius: t.radius.md,
    borderColor: t.colors.primary,
  },
}));

type Tall = (row: string, candidate: string | undefined) => number;

function Fade({ edge, height }: { edge: 'top' | 'bottom'; height: number }) {
  const t = useTheme();
  const s = useStyles();
  const id = `mixfade${edge}`;
  const stops =
    edge === 'top'
      ? [
          [0, 1],
          [0.52, 1],
          [1, 0],
        ]
      : [
          [0, 0],
          [0.42, 1],
          [1, 1],
        ];
  return (
    <View
      pointerEvents="none"
      style={[s.fade, { height }, edge === 'top' ? { top: 0 } : { bottom: 0 }]}
    >
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            {stops.map(([offset, opacity]) => (
              <Stop
                key={offset}
                offset={String(offset)}
                stopColor={t.colors.desk}
                stopOpacity={opacity}
              />
            ))}
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

function RoundButton({ icon, action }: { icon: DeskIcon; action: MixAction }) {
  const t = useTheme();
  const s = useStyles();
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={action.label}
      disabled={action.disabled}
      feedback="small"
      onPress={action.onPress}
      style={s.round}
    >
      <DeskGlyph icon={icon} color={t.icon.strong} size={t.iconSize.md} />
    </PressableBase>
  );
}

function MoreTile({ more }: { more: MixMore }) {
  const t = useTheme();
  const s = useStyles();
  const off = more.disabled || more.loading;
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={more.label}
      accessibilityState={{ disabled: !!off, busy: !!more.loading }}
      disabled={off}
      feedback="small"
      onPress={more.onPress}
      style={s.more}
    >
      <View style={s.moreRing}>
        {more.loading ? (
          <ActivityIndicator color={t.colors.primary} />
        ) : (
          <DeskGlyph
            icon="plus"
            color={more.disabled ? t.icon.disabled : t.icon.strong}
            size={t.iconSize.md}
          />
        )}
      </View>
      <CreditCost
        value={more.cost}
        tone={more.disabled ? 'disabled' : 'muted'}
      />
    </PressableBase>
  );
}

function Carousel({
  row,
  width,
  card,
  tall,
  onMeasure,
  renderCard,
  onPick,
  onPin,
}: {
  row: MixRow;
  width: number;
  card: number;
  tall: Tall;
  onMeasure: (row: string, candidate: string, ratio: number) => void;
  renderCard: SectionMixProps['renderCard'];
  onPick: SectionMixProps['onPick'];
  onPin: SectionMixProps['onPin'];
}) {
  const t = useTheme();
  const s = useStyles();
  const gap = t.space[3];
  const step = card + gap;
  const side = (width - card) / 2;
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const [at, setAt] = useState(row.picked);
  const total = row.candidates.length + (row.more ? 1 : 0);
  const swipe = !row.locked && total > 1;

  useEffect(() => {
    setAt(row.picked);
    ref.current?.scrollTo({ x: row.picked * step, animated: true });
  }, [row.picked, step]);

  const shown = row.candidates[Math.min(at, row.candidates.length - 1)];
  const height = tall(row.key, shown) * card;
  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.max(
      0,
      Math.min(total - 1, Math.round(e.nativeEvent.contentOffset.x / step))
    );
    setAt(next);
    if (next < row.candidates.length && next !== row.picked) {
      onPick(row.key, next);
    }
  };
  const onCard = at < row.candidates.length;

  const cards: ReactNode[] = row.candidates.map((candidate, index) => (
    <View
      key={candidate}
      style={[
        s.card,
        {
          left: index * step,
          width: card,
          opacity: index === at ? 1 : PEEK,
          boxShadow: index === at ? t.shadow.float : undefined,
        },
      ]}
    >
      <View
        onLayout={(e: LayoutChangeEvent) =>
          onMeasure(row.key, candidate, e.nativeEvent.layout.height / card)
        }
      >
        {renderCard(row.key, candidate, card)}
      </View>
    </View>
  ));
  if (row.more) {
    cards.push(
      <View
        key="more"
        style={[
          s.card,
          {
            left: row.candidates.length * step,
            width: card,
            height,
            opacity: at === row.candidates.length ? 1 : PEEK,
            boxShadow: t.shadow.float,
          },
        ]}
      >
        <MoreTile more={row.more} />
      </View>
    );
  }

  return (
    <View>
      <View style={[s.head, { marginHorizontal: side }]}>
        <Text variant="eyebrow" tone="title">
          {row.title}
        </Text>
        {swipe && onCard ? (
          <Text variant="eyebrow" tone="muted">
            {`${at + 1} / ${row.candidates.length}`}
          </Text>
        ) : null}
      </View>
      <View style={{ height: height + t.space[4], overflow: 'hidden' }}>
        <ScrollView
          ref={ref}
          horizontal
          scrollEnabled={swipe}
          showsHorizontalScrollIndicator={false}
          snapToInterval={step}
          decelerationRate="fast"
          contentOffset={{ x: row.picked * step, y: 0 }}
          onMomentumScrollEnd={settle}
          contentContainerStyle={{
            width: side * 2 + total * step - gap,
            height: height + t.space[4],
          }}
        >
          <View style={{ marginLeft: side, height }}>{cards}</View>
        </ScrollView>
        {swipe && onCard ? (
          <PressableBase
            accessibilityRole="button"
            accessibilityLabel={`${row.title} 고정`}
            accessibilityState={{ selected: !!row.pinned }}
            feedback="small"
            onPress={() => onPin(row.key)}
            style={[
              s.pin,
              {
                left: side + card - PIN - t.space[2] - 2,
                backgroundColor: row.pinned
                  ? t.colors.primary
                  : t.colors.deskSheet,
              },
            ]}
          >
            <DeskGlyph
              icon="pin"
              color={row.pinned ? t.icon.onAccent : t.icon.strong}
              size={t.iconSize.sm}
            />
          </PressableBase>
        ) : null}
      </View>
    </View>
  );
}

function MiniMap({
  rows,
  tall,
  top,
  view,
  renderCard,
  onJump,
}: {
  rows: MixRow[];
  tall: Tall;
  top: number;
  view: { y: number; height: number; content: number };
  renderCard: SectionMixProps['renderCard'];
  onJump: (share: number) => void;
}) {
  const s = useStyles();
  const heights = rows.map(
    (row) => tall(row.key, row.candidates[row.picked]) * MAP_W
  );
  const total = heights.reduce((a, b) => a + b, 0);
  const content = Math.max(view.content, 1);
  const boxTop = (view.y / content) * total;
  const boxHeight = Math.min(total - boxTop, (view.height / content) * total);
  return (
    <PressableBase
      accessibilityRole="adjustable"
      accessibilityLabel="조합 미리보기"
      feedback="none"
      onPress={(e) => onJump(e.nativeEvent.locationY / Math.max(total, 1))}
      style={[StyleSheet.flatten(s.map), { top }]}
    >
      <View pointerEvents="none" style={{ overflow: 'hidden', height: total }}>
        {rows.map((row, index) => (
          <View
            key={row.key}
            style={{ height: heights[index], overflow: 'hidden' }}
          >
            {renderCard(row.key, row.candidates[row.picked]!, MAP_W)}
          </View>
        ))}
      </View>
      <View
        pointerEvents="none"
        style={[
          s.mapView,
          {
            top: MAP_PAD + boxTop - 2,
            height: Math.max(boxHeight, 6) + 4,
          },
        ]}
      />
    </PressableBase>
  );
}

function Overview({
  rows,
  width,
  tall,
  top,
  bottom,
  renderCard,
  onPick,
}: {
  rows: MixRow[];
  width: number;
  tall: Tall;
  top: number;
  bottom: number;
  renderCard: SectionMixProps['renderCard'];
  onPick: SectionMixProps['onPick'];
}) {
  const t = useTheme();
  const s = useStyles();
  const card = Math.round(width * OVERVIEW_SHARE);
  const gap = t.space[3] - 2;
  const center = (width - card) / 2;
  const lift = tintShadow(t.shadow.tint, t.colors.foreground);
  const heights = rows.map(
    (row) => tall(row.key, row.candidates[row.picked]) * card
  );
  const total = heights.reduce((a, b) => a + b, 0);
  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: top, paddingBottom: bottom }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ height: total }}>
        {rows.map((row, index) => (
          <View
            key={row.key}
            style={{ height: heights[index], width, overflow: 'visible' }}
          >
            {row.candidates.map((candidate, i) => {
              const chosen = i === row.picked;
              const x = center + (i - row.picked) * (card + gap);
              const own = tall(row.key, candidate) * card;
              return (
                <PressableBase
                  key={candidate}
                  accessibilityRole="button"
                  accessibilityLabel={`${row.title} ${i + 1}`}
                  accessibilityState={{ selected: chosen }}
                  feedback="small"
                  onPress={() => {
                    if (!chosen) onPick(row.key, i);
                  }}
                  style={{
                    position: 'absolute',
                    left: x,
                    top: 0,
                    width: card,
                    height: chosen
                      ? heights[index]
                      : Math.min(own, heights[index]! - t.space[1]),
                    overflow: 'hidden',
                    borderRadius: chosen ? 0 : t.radius.sm,
                    opacity: chosen ? 1 : FADED,
                    boxShadow: chosen
                      ? `${t.shadow.float}, ${lift}`
                      : t.shadow.float,
                    zIndex: chosen ? 2 : 1,
                  }}
                >
                  <View pointerEvents="none">
                    {renderCard(row.key, candidate, card)}
                  </View>
                </PressableBase>
              );
            })}
          </View>
        ))}
        <View
          pointerEvents="none"
          style={[
            s.spine,
            {
              left: center - t.space[1],
              top: -t.space[1] - 2,
              width: card + t.space[2],
              height: total + t.space[2] + 4,
              zIndex: 3,
            },
          ]}
        />
      </View>
    </ScrollView>
  );
}

export function SectionMix({
  rows,
  renderCard,
  onPick,
  onPin,
  overview,
  onOverview,
  onClose,
  settings,
  shuffle,
  again,
  primary,
  topInset = 0,
  bottomInset = 0,
}: SectionMixProps) {
  const t = useTheme();
  const s = useStyles();
  const width = useWindowDimensions().width;
  const card = Math.round(width * CARD_SHARE);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [view, setView] = useState({ y: 0, height: 1, content: 1 });

  const tall: Tall = (row, candidate) =>
    (candidate ? ratios[`${row}:${candidate}`] : undefined) ?? FALLBACK_TALL;
  const measure = (row: string, candidate: string, ratio: number) => {
    const key = `${row}:${candidate}`;
    setRatios((now) =>
      ratio > 0 && Math.abs((now[key] ?? 0) - ratio) > 0.001
        ? { ...now, [key]: ratio }
        : now
    );
  };
  const top = topInset + TOP_SPACE;
  const bottom = bottomInset + DOCK_FADE;
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    setView({
      y: Math.max(0, contentOffset.y),
      height: layoutMeasurement.height,
      content: contentSize.height,
    });
  };
  const jump = (share: number) => {
    const y = Math.max(0, share * view.content - view.height / 2);
    scroll.current?.scrollTo({ y, animated: true });
  };

  return (
    <View style={s.fill}>
      <DotPattern />
      {overview ? (
        <Overview
          rows={rows}
          width={width}
          tall={tall}
          top={top + t.space[4]}
          bottom={bottom}
          renderCard={renderCard}
          onPick={onPick}
        />
      ) : (
        <ScrollView
          ref={scroll}
          onScroll={onScroll}
          scrollEventThrottle={32}
          onContentSizeChange={(_, h) =>
            setView((now) => ({ ...now, content: h }))
          }
          onLayout={(e) => {
            const h = e.nativeEvent.layout.height;
            setView((now) => ({ ...now, height: h }));
          }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: top,
            paddingBottom: bottom,
            gap: t.space[2],
          }}
        >
          {rows.map((row) => (
            <Carousel
              key={row.key}
              row={row}
              width={width}
              card={card}
              tall={tall}
              onMeasure={measure}
              renderCard={renderCard}
              onPick={onPick}
              onPin={onPin}
            />
          ))}
        </ScrollView>
      )}
      {overview ? null : (
        <MiniMap
          rows={rows}
          tall={tall}
          top={top}
          view={view}
          renderCard={renderCard}
          onJump={jump}
        />
      )}
      <Fade edge="top" height={topInset + TOP_FADE} />
      <View style={[s.topBar, { top: topInset + t.space[3] - 2 }]}>
        <RoundButton
          icon="close"
          action={{ label: '닫기', onPress: onClose }}
        />
        <View style={s.topGroup}>
          {settings ? <RoundButton icon="sliders" action={settings} /> : null}
          <RoundButton
            icon={overview ? 'shrink' : 'expand'}
            action={{
              label: overview ? '크게 보기' : '전체 보기',
              onPress: () => onOverview(!overview),
            }}
          />
        </View>
      </View>
      <Fade edge="bottom" height={bottomInset + DOCK_FADE} />
      <View style={[s.dock, { bottom: bottomInset + t.space[6] }]}>
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={shuffle.label}
          disabled={shuffle.disabled}
          feedback="small"
          onPress={shuffle.onPress}
          style={[s.dockButton, { width: DOCK }]}
        >
          <DeskGlyph
            icon="shuffle"
            color={shuffle.disabled ? t.icon.disabled : t.icon.strong}
            size={t.iconSize.md}
          />
        </PressableBase>
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={again.label}
          accessibilityState={{ busy: !!again.loading }}
          disabled={again.disabled || again.loading}
          feedback="small"
          onPress={again.onPress}
          style={[s.dockButton, s.again]}
        >
          {again.loading ? (
            <ActivityIndicator color={t.colors.primary} />
          ) : (
            <>
              <DeskGlyph
                icon="again"
                color={t.icon.strong}
                size={t.iconSize.sm}
              />
              <CreditCost value={again.cost} />
            </>
          )}
        </PressableBase>
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={primary.label}
          accessibilityState={{ busy: !!primary.loading }}
          disabled={primary.disabled || primary.loading}
          feedback="small"
          onPress={primary.onPress}
          style={s.primary}
        >
          {primary.loading ? (
            <ActivityIndicator color={t.colors.primaryForeground} />
          ) : (
            <Text variant="bodyLg" tone="onPrimary" weight="medium">
              {primary.label}
            </Text>
          )}
        </PressableBase>
      </View>
    </View>
  );
}
