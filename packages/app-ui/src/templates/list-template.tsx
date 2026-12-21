import {
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  ActivityIndicator,
  FlatList,
  View,
  type LayoutChangeEvent,
  type ListRenderItem,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { EmptyState } from '../components/empty-state/empty-state';
import { Skeleton } from '../components/skeleton/skeleton';
import { Text } from '../components/text/text';
import { PlusGlyph } from '../internal/glyphs';
import { renderIcon, type IconSlot } from '../internal/icon';
import { PressableBase } from '../internal/pressable-base';
import { useTemplateRefresh } from '../internal/refresh';
import { revealIn, SkeletonSlot, useLoadGate } from '../internal/settle';
import { LeadRoot, SectionRoot, SurfaceScope } from '../internal/surface';
import { useReducedMotion } from '../internal/use-reduced-motion';
import { touch } from '../theme/base';
import type { LoadStatus } from '../theme/contract';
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
  filters?: ReactNode;
  pinned?: ReactNode;
  empty?: { title: string; action?: Pick<TemplateAction, 'label' | 'onPress'> };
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
  surface: { backgroundColor: t.colors.surface },
  group: {
    marginHorizontal: t.layout.screenX,
    backgroundColor: t.colors.surface,
  },
  groupFirst: {
    paddingTop: t.space[2],
    borderTopLeftRadius: t.radius.xl,
    borderTopRightRadius: t.radius.xl,
  },
  groupBelow: { marginTop: t.layout.groupGap },
  belowTop: { paddingTop: t.space[2] },
  lead: { paddingTop: t.layout.screenTop },
  groupLast: {
    paddingBottom: t.space[2],
    borderBottomLeftRadius: t.radius.xl,
    borderBottomRightRadius: t.radius.xl,
  },
  filters: {
    gap: t.layout.groupGap,
    paddingBottom: t.space[2],
    paddingHorizontal: t.layout.screenX,
  },
  loading: {
    gap: t.space[4],
    paddingHorizontal: t.layout.screenX,
  },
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    height: touch.android,
    paddingHorizontal: t.space[5],
    borderRadius: touch.android / 2,
    backgroundColor: t.colors.primary,
    boxShadow: t.shadow.md,
  },
  wide: {
    left: t.space[4],
    right: t.space[4],
    justifyContent: 'center',
    height: t.controlSize.lg,
    borderRadius: t.radius.lg + t.space[1] / 2,
    boxShadow: t.shadow.lift,
  },
  hidden: { opacity: 0 },
  spinner: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));

export function ListTemplate<T>({
  data,
  renderItem,
  keyExtractor,
  status = 'ready',
  renderSkeleton,
  header,
  tabs,
  filters,
  pinned,
  empty,
  error,
  refreshing = false,
  onRefresh,
  onEndReached,
  selectionBar,
  columns = 1,
  floatingAction,
  bottomInset = 0,
  fill = 'surface',
}: ListTemplateProps<T>) {
  const t = useTheme();
  const s = useStyles();
  const below = !!tabs || !!header;
  const lead = !below && columns === 1;
  const head = filters ? (
    <View style={[s.filters, below && s.belowTop]}>{filters}</View>
  ) : null;
  const plain = fill === 'surface';
  const grouped = fill === 'card' && columns === 1;
  const refresh = useTemplateRefresh(refreshing, onRefresh);

  const loading = status === 'loading';
  const failed = status === 'error' && !!error;
  const gate = useLoadGate(loading);
  const waiting = gate.phase !== 'content';
  const rows = waiting || failed ? [] : data;
  const reduced = useReducedMotion();
  const [viewport, setViewport] = useState(0);
  const faded = useRef(false);
  useEffect(() => {
    faded.current = gate.fresh;
  }, [gate]);
  const fading = gate.fresh && !faded.current && !reduced;
  const cell: ListRenderItem<T> = (info) => (
    <Animated.View
      entering={fading ? revealIn(t) : undefined}
      style={
        grouped
          ? [
              s.group,
              info.index === 0 && s.groupFirst,
              info.index === 0 && below && s.groupBelow,
              info.index === rows.length - 1 && s.groupLast,
            ]
          : columns > 1
            ? s.cell
            : undefined
      }
    >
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
    </Animated.View>
  );

  return refresh.scope(
    <SurfaceScope surface={plain ? 'plain' : 'card'}>
      <View style={[s.root, plain && s.surface]}>
        {header}
        {tabs ? <View testID="list-tabs">{tabs}</View> : null}
        <FlatList
          key={columns}
          numColumns={columns}
          columnWrapperStyle={columns > 1 ? s.columns : undefined}
          data={rows}
          renderItem={cell}
          keyExtractor={keyExtractor}
          accessibilityState={{ busy: loading }}
          onLayout={(event: LayoutChangeEvent) =>
            setViewport(event.nativeEvent.layout.height)
          }
          ListHeaderComponent={
            head || pinned ? (
              plain ? (
                <SectionRoot pull>
                  {head}
                  {pinned}
                </SectionRoot>
              ) : (
                <>
                  {head}
                  {pinned}
                </>
              )
            ) : undefined
          }
          ListEmptyComponent={
            waiting && !failed ? (
              <SkeletonSlot gate={gate}>
                {lead ? (
                  <LeadRoot>
                    <SkeletonRows
                      below={below}
                      viewport={viewport}
                      columns={columns}
                      renderSkeleton={renderSkeleton}
                    />
                  </LeadRoot>
                ) : (
                  <SkeletonRows
                    below={below}
                    viewport={viewport}
                    columns={columns}
                    renderSkeleton={renderSkeleton}
                  />
                )}
              </SkeletonSlot>
            ) : failed && error ? (
              <EmptyState
                variant="error"
                title={error.title}
                action={{ label: '다시 시도', onPress: error.onRetry }}
              />
            ) : empty ? (
              <EmptyState title={empty.title} action={empty.action} />
            ) : undefined
          }
          contentContainerStyle={[
            rows.length === 0 ? s.grow : null,
            below ? null : s.lead,
            selectionBar ? null : { paddingBottom: bottomInset },
            floatingAction
              ? {
                  paddingBottom:
                    bottomInset +
                    (floatingAction.wide ? t.controlSize.lg : touch.android) +
                    t.space[4] * 2,
                }
              : null,
          ]}
          refreshControl={refresh.control}
          onEndReached={onEndReached}
        />
        {floatingAction ? (
          <PressableBase
            feedback="surface"
            onPress={floatingAction.onPress}
            disabled={!!floatingAction.loading}
            disabledStyle={{}}
            accessibilityLabel={floatingAction.label}
            accessibilityState={{ busy: !!floatingAction.loading }}
            style={[
              s.fab,
              floatingAction.wide && s.wide,
              { bottom: t.space[4] + bottomInset },
            ]}
          >
            {floatingAction.wide && !floatingAction.icon ? null : (
              <View style={floatingAction.loading && s.hidden}>
                {renderIcon(floatingAction.icon ?? PlusGlyph, {
                  color: t.icon.onAccent,
                  size: t.iconSize.md,
                })}
              </View>
            )}
            <Text
              weight="strong"
              tone="onPrimary"
              variant={floatingAction.wide ? 'bodyLg' : 'body'}
              style={floatingAction.loading && s.hidden}
            >
              {floatingAction.label}
            </Text>
            {floatingAction.loading ? (
              <View pointerEvents="none" style={s.spinner}>
                <ActivityIndicator
                  size="small"
                  color={t.colors.primaryForeground}
                />
              </View>
            ) : null}
          </PressableBase>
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
  below,
  viewport,
  columns,
  renderSkeleton,
}: {
  below: boolean;
  viewport: number;
  columns: number;
  renderSkeleton?: (index: number) => ReactNode;
}) {
  const t = useTheme();
  const s = useStyles();
  const [row, setRow] = useState(0);
  const bars = !renderSkeleton && columns === 1;
  const step = bars ? row + t.space[4] : row;
  const count =
    viewport > 0 && row > 0 ? Math.max(1, Math.ceil(viewport / step)) : 1;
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
      <Skeleton height={t.listRow.oneLine} />
    );
  return (
    <View style={bars ? [s.loading, below && s.belowTop] : null}>
      {Array.from({ length: count }, (_, r) => (
        <View key={r} onLayout={r === 0 ? measure : undefined}>
          {line(r)}
        </View>
      ))}
    </View>
  );
}
