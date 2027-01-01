import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import {
  FlatList,
  View,
  type LayoutChangeEvent,
  type ListRenderItem,
  type ScrollView,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedRef,
  useAnimatedStyle,
  useScrollOffset,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { Button } from '../components/button/button';
import { EmptyState } from '../components/empty-state/empty-state';
import { ListRow } from '../components/list-row/list-row';
import { EmptyBody, type EmptyAdd } from '../components/query-state/empty-body';
import { Skeleton } from '../components/skeleton/skeleton';
import { Text } from '../components/text/text';
import { PlusGlyph } from '../internal/glyphs';
import { renderIcon, type IconSlot } from '../internal/icon';
import { timing } from '../internal/motion';
import {
  ScrolledFill,
  useScrollEdge,
  useScrollKey,
  useScrollReport,
} from '../internal/scroll-signal';
import { useTemplateRefresh } from '../internal/refresh';
import { revealIn, SkeletonSlot, useLoadGate } from '../internal/settle';
import {
  LeadContext,
  LeadRoot,
  LiftContext,
  SectionRoot,
  SurfaceScope,
  useLeadMark,
} from '../internal/surface';
import { ListItemEdge } from '../internal/edge';
import { belowHeader } from '../theme/rhythm';
import { useReducedMotion } from '../internal/use-reduced-motion';
import type { LoadStatus } from '../theme/contract';
import { useScreenInsets } from '../theme/inset-provider';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import type { TemplateAction } from './parts';

export type ListTemplateStatus = LoadStatus;

export type ListTemplateProps<T> = {
  data: readonly T[];
  renderItem: ListRenderItem<T>;
  keyExtractor: (item: T) => string;
  status?: LoadStatus;
  renderSkeleton?: (index: number) => ReactNode;
  header?: ReactNode;
  tabs?: ReactNode;
  paged?: boolean;
  intro?: ReactNode;
  filters?: ReactNode;
  pinned?: ReactNode;
  empty?: {
    title?: string;
    icon?: IconSlot;
    action?: Pick<TemplateAction, 'label' | 'onPress'>;
    add?: EmptyAdd;
  };
  renderEmpty?: () => ReactNode;
  error?: { title: string; onRetry: () => void };
  refreshing?: boolean;
  onRefresh?: () => void;
  onEndReached?: () => void;
  selectionBar?: ReactElement | null;
  columns?: number;
  floatingAction?: {
    label: string;
    icon?: IconSlot;
    wide?: boolean;
    loading?: boolean;
    onPress: () => void;
  };
  bottomInset?: number;
  fill?: 'background' | 'surface' | 'card';
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  surface: { backgroundColor: t.colors.background },
  row: { zIndex: 1, backgroundColor: t.colors.background },
  over: { zIndex: 2 },
  belowTop: { paddingTop: t.space[2] },
  lead: { paddingTop: belowHeader(t) },
  filters: {
    gap: t.layout.groupGap,
    paddingBottom: t.space[2],
    paddingHorizontal: t.layout.screenX,
  },
  intro: { paddingBottom: 0 },
  afterIntro: { paddingTop: t.layout.groupGap },
  firstRow: { paddingTop: t.layout.visible.row / 2 },
  grow: { flexGrow: 1 },
  cell: { flex: 1 },
  gridRow: { flexDirection: 'row' },
  columns: {
    gap: t.space[3],
    paddingHorizontal: t.layout.screenX,
    paddingBottom: t.space[5],
  },
  fab: {
    position: 'absolute',
    right: t.layout.screenX,
    boxShadow: t.shadow.md,
  },
  wide: {
    left: t.space[4],
    right: t.space[4],
    boxShadow: t.shadow.lift,
  },
}));

function ReturningRow({
  offset,
  afterIntro,
  style,
  children,
}: {
  offset: SharedValue<number>;
  afterIntro: boolean;
  style: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const t = useTheme();
  const s = useStyles();
  const { atTop, down } = useScrollEdge();
  const back = !atTop && !down;
  const shown = useSharedValue(back ? 1 : 0);
  const top = useSharedValue(0);
  const height = useSharedValue(0);
  const [inset, mark] = useLeadMark();
  const spare = afterIntro ? t.layout.groupGap + inset - t.space[2] : 0;
  useEffect(() => {
    shown.value = withTiming(
      back ? 1 : 0,
      back ? timing(t, 'long', 'decelerate') : timing(t, 'base', 'accelerate')
    );
  }, [back, shown, t]);
  const place = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: Math.max(
          0,
          offset.value -
            top.value -
            spare -
            (height.value - spare) * (1 - shown.value)
        ),
      },
    ],
  }));
  return (
    <Animated.View
      testID="list-row"
      onLayout={(event: LayoutChangeEvent) => {
        top.value = event.nativeEvent.layout.y;
        height.value = event.nativeEvent.layout.height;
      }}
      style={[s.row, style, place]}
    >
      <LeadContext.Provider value={mark}>{children}</LeadContext.Provider>
    </Animated.View>
  );
}

type Port = ComponentRef<typeof ScrollView>;

function assign(ref: Ref<Port | null> | undefined, port: Port | null) {
  if (typeof ref === 'function') ref(port);
  else if (ref) ref.current = port;
}

function RowScroll({
  ref,
  onPort,
  intro,
  row,
  leadStyle,
  rowStyle,
  children,
  ...rest
}: ScrollViewProps & {
  ref?: Ref<Port | null>;
  onPort: (port: Port) => void;
  intro: ReactNode;
  row: ReactNode;
  leadStyle: StyleProp<ViewStyle>;
  rowStyle: StyleProp<ViewStyle>;
}) {
  const s = useStyles();
  const view = useAnimatedRef<Port>();
  const offset = useScrollOffset(view);
  const attach = useCallback(
    (port: Port | null) => {
      if (port && port !== view.current) offset.value = 0;
      assign(view as Ref<Port | null>, port);
      assign(ref, port);
      if (port) onPort(port);
    },
    [ref, view, offset, onPort]
  );
  return (
    <Animated.ScrollView
      {...rest}
      ref={attach}
      removeClippedSubviews={row ? false : rest.removeClippedSubviews}
    >
      {intro ? (
        <View testID="list-intro" style={[s.over, leadStyle]}>
          {intro}
        </View>
      ) : null}
      {row ? (
        <ReturningRow
          offset={offset}
          afterIntro={!!intro}
          style={[rowStyle, intro ? null : leadStyle]}
        >
          {row}
        </ReturningRow>
      ) : null}
      {children}
    </Animated.ScrollView>
  );
}

export function ListTemplate<T>({
  data,
  renderItem,
  keyExtractor,
  status = 'ready',
  renderSkeleton,
  header,
  tabs,
  paged = false,
  intro,
  filters,
  pinned,
  empty,
  renderEmpty,
  error,
  refreshing = false,
  onRefresh,
  onEndReached,
  selectionBar,
  columns = 1,
  floatingAction,
  bottomInset: givenBottom,
  fill = 'surface',
}: ListTemplateProps<T>) {
  const { bottom: bottomInset } = useScreenInsets({ bottom: givenBottom });
  const t = useTheme();
  const s = useStyles();
  const below = !!tabs || !!header || paged;
  const lead = !below && columns === 1;
  const plain = fill !== 'background';
  const tracked = !!useScrollKey();
  const returning = tracked && !!filters;
  const split = returning && !!intro;
  const head =
    intro || filters ? (
      <View
        style={[s.filters, split ? s.afterIntro : below ? s.belowTop : null]}
      >
        {split ? null : intro}
        <LiftContext.Provider value={false}>{filters}</LiftContext.Provider>
      </View>
    ) : null;
  const opening = split ? (
    <View style={[s.filters, s.intro, below && s.belowTop]}>{intro}</View>
  ) : null;
  const refresh = useTemplateRefresh(refreshing, onRefresh);

  const loading = status === 'loading';
  const failed = status === 'error' && !!error;
  const gate = useLoadGate(loading);
  const waiting = gate.phase !== 'content';
  const rows = waiting || failed ? [] : data;
  const reduced = useReducedMotion();
  const [viewport, setViewport] = useState(0);
  const list = useRef<FlatList<T>>(null);
  const { scrollProps, restart } = useScrollReport(list, {
    surface: plain ? 'plain' : 'card',
    onLayout: (event) => setViewport(event.nativeEvent.layout.height),
  });
  const lastPort = useRef<Port>(null);
  const restarted = useRef(restart);
  restarted.current = restart;
  const onPort = useCallback((port: Port) => {
    if (lastPort.current && lastPort.current !== port) restarted.current();
    lastPort.current = port;
  }, []);
  const faded = useRef(false);
  useEffect(() => {
    faded.current = gate.fresh;
  }, [gate]);
  const fading = gate.fresh && !faded.current && !reduced;
  const cell: ListRenderItem<T> = (info) => (
    <Animated.View
      entering={fading ? revealIn(t) : undefined}
      style={columns > 1 ? s.cell : undefined}
    >
      <ListItemEdge first={info.index === 0}>
        {info.index === 0 && lead && !head && !pinned ? (
          <LeadRoot>
            {plain ? (
              <SectionRoot pull>{renderItem(info)}</SectionRoot>
            ) : (
              renderItem(info)
            )}
          </LeadRoot>
        ) : plain && info.index === 0 && !head && !pinned ? (
          <SectionRoot pull>{renderItem(info)}</SectionRoot>
        ) : (
          renderItem(info)
        )}
      </ListItemEdge>
    </Animated.View>
  );

  const frame = (
    <SkeletonRows
      viewport={viewport}
      columns={columns}
      renderSkeleton={renderSkeleton}
    />
  );
  const vacant = empty ? (
    <EmptyBody title={empty.title} action={empty.action} add={empty.add} />
  ) : undefined;
  const blank = renderEmpty ? (
    <>{renderEmpty()}</>
  ) : empty?.add && (!lead || head || pinned) ? (
    <View style={s.firstRow}>{vacant}</View>
  ) : (
    vacant
  );

  return refresh.scope(
    <SurfaceScope surface={plain ? 'plain' : 'card'}>
      <View style={[s.root, plain && s.surface]}>
        {tracked && (header || tabs) ? (
          <View>
            <ScrolledFill />
            {header}
            {tabs ? <View testID="list-tabs">{tabs}</View> : null}
          </View>
        ) : (
          <>
            {header}
            {tabs ? <View testID="list-tabs">{tabs}</View> : null}
          </>
        )}
        <FlatList
          ref={list}
          key={columns}
          numColumns={columns}
          columnWrapperStyle={columns > 1 ? s.columns : undefined}
          data={rows}
          renderItem={cell}
          keyExtractor={keyExtractor}
          accessibilityState={{ busy: loading }}
          {...scrollProps}
          renderScrollComponent={
            tracked
              ? (props) => (
                  <RowScroll
                    {...props}
                    onPort={onPort}
                    intro={
                      plain && opening ? (
                        <SectionRoot pull>{opening}</SectionRoot>
                      ) : (
                        opening
                      )
                    }
                    row={
                      !returning ? null : plain ? (
                        <SectionRoot pull={!split}>{head}</SectionRoot>
                      ) : (
                        head
                      )
                    }
                    leadStyle={below ? null : s.lead}
                    rowStyle={plain && s.surface}
                  />
                )
              : undefined
          }
          ListHeaderComponent={
            (head && !returning) || pinned ? (
              plain ? (
                <SectionRoot pull={!returning}>
                  {returning ? null : head}
                  {pinned}
                </SectionRoot>
              ) : (
                <>
                  {returning ? null : head}
                  {pinned}
                </>
              )
            ) : undefined
          }
          ListEmptyComponent={
            waiting && !failed ? (
              <SkeletonSlot gate={gate}>
                {lead ? <LeadRoot>{frame}</LeadRoot> : frame}
              </SkeletonSlot>
            ) : failed && error ? (
              <EmptyState
                variant="error"
                title={error.title}
                action={{ label: '다시 시도', onPress: error.onRetry }}
              />
            ) : lead ? (
              <LeadRoot grow>{blank}</LeadRoot>
            ) : (
              blank
            )
          }
          contentContainerStyle={[
            rows.length === 0 ? s.grow : null,
            below || returning ? null : s.lead,
            selectionBar ? null : { paddingBottom: bottomInset },
            floatingAction
              ? {
                  paddingBottom: bottomInset + t.buttonSize.lg + t.space[4] * 2,
                }
              : null,
          ]}
          refreshControl={refresh.control}
          onEndReached={onEndReached}
        />
        {floatingAction ? (
          <Button
            size="lg"
            onPress={floatingAction.onPress}
            loading={floatingAction.loading}
            accessibilityLabel={floatingAction.label}
            style={[
              s.fab,
              floatingAction.wide && s.wide,
              { bottom: t.space[4] + bottomInset },
            ]}
          >
            {floatingAction.wide && !floatingAction.icon ? (
              floatingAction.label
            ) : (
              <>
                {renderIcon(floatingAction.icon ?? PlusGlyph, {
                  color: t.icon.onAccent,
                  size: t.iconSize.md,
                })}
                <Text variant="bodyLg" weight="strong" tone="onPrimary">
                  {floatingAction.label}
                </Text>
              </>
            )}
          </Button>
        ) : null}
        {selectionBar ? (
          <View testID="list-selection" style={{ paddingBottom: bottomInset }}>
            {selectionBar}
          </View>
        ) : null}
      </View>
    </SurfaceScope>
  );
}

function SkeletonRows({
  viewport,
  columns,
  renderSkeleton,
}: {
  viewport: number;
  columns: number;
  renderSkeleton?: (index: number) => ReactNode;
}) {
  const t = useTheme();
  const s = useStyles();
  const [row, setRow] = useState(0);
  const count =
    viewport > 0 && row > 0 ? Math.max(1, Math.ceil(viewport / row)) : 1;
  const measure = (event: LayoutChangeEvent) =>
    setRow(event.nativeEvent.layout.height);
  const line = (r: number) =>
    columns > 1 ? (
      <View testID="list-skeleton-row" style={[s.columns, s.gridRow]}>
        {Array.from({ length: columns }, (_, c) => (
          <View key={c} style={s.cell}>
            {renderSkeleton ? (
              renderSkeleton(r * columns + c)
            ) : (
              <Skeleton height={t.listRow.oneLine} />
            )}
          </View>
        ))}
      </View>
    ) : renderSkeleton ? (
      renderSkeleton(r)
    ) : (
      <ListRow loading description value />
    );
  return (
    <View>
      {Array.from({ length: count }, (_, r) => (
        <View key={r} onLayout={r === 0 ? measure : undefined}>
          {line(r)}
        </View>
      ))}
    </View>
  );
}
