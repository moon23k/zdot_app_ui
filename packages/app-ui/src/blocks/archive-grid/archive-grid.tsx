import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import {
  EmptyState,
  type EmptyStateProps,
} from '../../components/empty-state/empty-state';
import { Photo } from '../../components/photo/photo';
import { ProgressRing } from '../../components/progress-circle/progress-ring';
import { Skeleton } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { CheckDisc } from '../../internal/check-disc';
import { ImageGlyph, SparklesGlyph, WandGlyph } from '../../internal/glyphs';
import { haptic } from '../../internal/haptics';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useLeadInset } from '../../internal/surface';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { makeStyles } from '../../utils/styles';

export type ArchiveGridMark = 'generate' | 'edit';

export type ArchiveGridItem = {
  key: string;
  uri: string | null;
  ratio?: number | null;
  mark?: ArchiveGridMark;
  logo?: boolean;
  locked?: boolean;
  label?: string;
  progress?: number | null;
};

export type ArchiveGridLead = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: IconSlot;
  slots?: number;
};

type Slot = { slot: number };

export type ArchiveGridProps = {
  items: readonly ArchiveGridItem[];
  onPress: (key: string) => void;
  onLongPress?: (key: string) => void;
  selecting?: boolean;
  selected?: readonly string[];
  ordered?: boolean;
  lead?: ArchiveGridLead;
  empty?: Pick<EmptyStateProps, 'title'>;
  style?: StyleProp<ViewStyle>;
};

export type ArchiveGridLoadingProps = {
  loading: true;
  count?: number;
  style?: StyleProp<ViewStyle>;
};

const COLUMNS = 2;
const RING = 24;
const SHADE = 0.45;
const LOADING = [1.33, 0.75, 1, 0.8, 1.25, 0.67];
const LOGO = '60%';
const BLUR = { from: 14, to: 4 } as const;
const LEAD = 4 / 3;
const LEAD_KEY = '__lead';
const TALLEST = 0.6;
const WIDEST = 1.6;

const useStyles = makeStyles((t) => ({
  grid: {
    flexDirection: 'row',
    gap: t.space[2],
    paddingHorizontal: t.space[3],
    paddingTop: t.space[2],
    paddingBottom: t.space[3],
  },
  column: { flex: 1, gap: t.space[2] },
  cell: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.muted,
  },
  on: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: t.radius.lg,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.primary,
  },
  fill: { width: '100%', height: '100%' },
  making: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  awake: { opacity: 1 },
  logoMark: { width: LOGO, height: LOGO },
  logo: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.background,
  },
  mark: {
    position: 'absolute',
    right: t.space[2],
    bottom: t.space[2],
    width: t.space[6],
    height: t.space[6],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: withAlpha(t.colors.title, SHADE),
  },
  pick: { position: 'absolute', top: t.space[2], right: t.space[2] },
  ring: {
    width: RING,
    height: RING,
    borderRadius: RING / 2,
    borderWidth: t.lineWidth.focus,
    borderColor: t.colors.surface,
    boxShadow: t.shadow.sm,
  },
  locked: { opacity: t.opacity.disabled },
  order: {
    width: RING,
    height: RING,
    borderRadius: RING / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.primary,
  },
  lead: {
    width: '100%',
    aspectRatio: LEAD,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[1],
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.recess,
  },
  slot: {
    width: '100%',
    aspectRatio: LEAD,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[2],
    paddingHorizontal: t.space[2],
    borderRadius: t.radius.lg,
    borderWidth: t.lineWidth.focus,
    borderStyle: 'dashed',
    borderColor: t.colors.input,
  },
}));

function isLoading(
  props: ArchiveGridProps | ArchiveGridLoadingProps
): props is ArchiveGridLoadingProps {
  return 'loading' in props && props.loading === true;
}

function shapeOf(item: ArchiveGridItem): number {
  if (item.logo || !item.ratio) return 1;
  return Math.min(WIDEST, Math.max(TALLEST, item.ratio));
}

export function stackColumns<T>(
  items: readonly T[],
  shape: (item: T) => number
): T[][] {
  const columns: T[][] = Array.from({ length: COLUMNS }, () => []);
  const depth = Array.from({ length: COLUMNS }, () => 0);
  for (const item of items) {
    const low = depth.indexOf(Math.min(...depth));
    columns[low]!.push(item);
    depth[low]! += 1 / shape(item);
  }
  return columns;
}

export function ArchiveGrid(props: ArchiveGridProps | ArchiveGridLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  const empty = isLoading(props) ? undefined : props.empty;
  useLeadInset(t.space[2], !empty);

  if (isLoading(props)) {
    const shapes = LOADING.slice(0, props.count ?? LOADING.length);
    return (
      <View style={[s.grid, props.style]}>
        {stackColumns(shapes, (r) => r).map((column, c) => (
          <View key={c} style={s.column}>
            {column.map((r, i) => (
              <Skeleton
                key={i}
                width="100%"
                aspectRatio={r}
                radius={t.radius.lg}
              />
            ))}
          </View>
        ))}
      </View>
    );
  }

  const {
    items,
    onPress,
    onLongPress,
    selecting = false,
    selected = [],
    ordered = false,
    lead,
    style,
  } = props;
  const vacant = !!lead && lead.slots !== undefined && !items.length;

  const tile = (item: ArchiveGridItem) => {
    const on = selected.includes(item.key);
    const blocked = selecting && !!item.locked;
    const making = item.progress !== undefined;
    const pending = typeof item.progress === 'number';
    const box = { aspectRatio: shapeOf(item) };
    return (
      <PressableBase
        key={item.key}
        onPress={() => {
          if (selecting) haptic('select');
          onPress(item.key);
        }}
        onLongPress={
          onLongPress && !item.locked ? () => onLongPress(item.key) : undefined
        }
        feedback="small"
        disabled={blocked || making}
        disabledStyle={blocked ? s.locked : making ? s.awake : undefined}
        onDisabledPress={blocked ? () => haptic('error') : undefined}
        accessibilityRole={selecting ? 'checkbox' : 'button'}
        accessibilityState={
          selecting ? { checked: on, disabled: blocked } : undefined
        }
        accessibilityLabel={
          item.label ?? (item.logo ? '로고' : item.mark ? 'AI 이미지' : '사진')
        }
        style={[s.cell, box, item.logo && s.logo]}
      >
        {item.uri && pending ? (
          <Image
            source={{ uri: item.uri }}
            resizeMode="cover"
            blurRadius={Math.round(
              BLUR.from - (BLUR.from - BLUR.to) * (item.progress ?? 0)
            )}
            style={s.fill}
          />
        ) : item.uri ? (
          <Photo
            source={{ uri: item.uri }}
            seed={item.key}
            radius={0}
            resizeMode={item.logo ? 'contain' : 'cover'}
            aspectRatio={item.logo ? 1 : shapeOf(item)}
            style={item.logo ? s.logoMark : s.fill}
          />
        ) : making ? (
          <Skeleton width="100%" height="100%" radius={0} sheen />
        ) : null}
        {pending ? (
          <View pointerEvents="none" style={s.making}>
            <ProgressRing
              value={item.progress ?? 0}
              size="lg"
              accessibilityLabel={item.label}
            />
          </View>
        ) : null}
        {item.mark && !making ? (
          <View pointerEvents="none" style={s.mark}>
            {item.mark === 'edit' ? (
              <WandGlyph color={t.icon.onAccent} size={t.iconSize.sm} />
            ) : (
              <SparklesGlyph color={t.icon.onAccent} size={t.iconSize.sm} />
            )}
          </View>
        ) : null}
        {selecting && on ? <View pointerEvents="none" style={s.on} /> : null}
        {selecting && !item.locked && !making ? (
          <View pointerEvents="none" style={s.pick}>
            {on && ordered ? (
              <View style={s.order}>
                <Text variant="caption" tone="onPrimary" weight="medium">
                  {selected.indexOf(item.key) + 1}
                </Text>
              </View>
            ) : on ? (
              <CheckDisc size={RING} />
            ) : (
              <View style={s.ring} />
            )}
          </View>
        ) : null}
      </PressableBase>
    );
  };

  const leadTile = (entry: ArchiveGridLead) => (
    <PressableBase
      key={LEAD_KEY}
      onPress={entry.onPress}
      disabled={entry.disabled}
      disabledStyle={s.locked}
      feedback="small"
      accessibilityRole="button"
      accessibilityLabel={entry.label}
      style={vacant ? s.slot : s.lead}
    >
      {vacant ? (
        <>
          {renderIcon(entry.icon ?? ImageGlyph, {
            color: t.icon.muted,
            size: t.iconSize.md,
          })}
          <Text variant="body" numberOfLines={1}>
            {entry.label}
          </Text>
        </>
      ) : (
        <ImageGlyph color={t.icon.default} size={t.iconSize.md} />
      )}
    </PressableBase>
  );
  const slotTile = (cell: Slot) => (
    <View
      key={`__slot${cell.slot}`}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={s.slot}
    />
  );

  const cells: (ArchiveGridItem | ArchiveGridLead | Slot)[] = lead
    ? [
        lead,
        ...Array.from({ length: vacant ? (lead.slots ?? 0) : 0 }, (_, i) => ({
          slot: i,
        })),
        ...items,
      ]
    : [...items];
  const isLead = (
    cell: ArchiveGridItem | ArchiveGridLead | Slot
  ): cell is ArchiveGridLead => cell === lead;
  const isSlot = (
    cell: ArchiveGridItem | ArchiveGridLead | Slot
  ): cell is Slot => 'slot' in cell;

  const title =
    empty && !vacant ? (
      <EmptyState variant="section" title={empty.title} />
    ) : null;
  if (title && !lead) return <View style={style}>{title}</View>;

  const grid = (
    <View testID="archive-grid" style={[s.grid, title ? null : style]}>
      {stackColumns(cells, (cell) =>
        isLead(cell) || isSlot(cell) ? LEAD : shapeOf(cell)
      ).map((column, c) => (
        <View key={c} style={s.column}>
          {column.map((cell) =>
            isLead(cell)
              ? leadTile(cell)
              : isSlot(cell)
                ? slotTile(cell)
                : tile(cell)
          )}
        </View>
      ))}
    </View>
  );

  return title ? (
    <View style={style}>
      {title}
      {grid}
    </View>
  ) : (
    grid
  );
}
