import {
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Photo } from '../../components/photo/photo';
import { Skeleton } from '../../components/skeleton/skeleton';
import { CheckDisc } from '../../internal/check-disc';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type ImageTileItem = {
  key: string;
  label: string;
  uri?: string | null;
  source?: ImageSourcePropType;
  pending?: boolean;
};

export type ImageTileGridProps = {
  items: readonly ImageTileItem[];
  value?: string | null;
  onValueChange?: (key: string) => void;
  onPress?: (key: string) => void;
  columns?: number;
  aspectRatio?: number;
  loading?: boolean;
  placeholderCount?: number;
  loadingLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const PICK = 2;

type Cell =
  { kind: 'item'; item: ImageTileItem } | { kind: 'wait'; key: string };

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[2] },
  row: { flexDirection: 'row', gap: t.space[2] },
  slot: { flex: 1 },
  tile: { overflow: 'hidden', borderRadius: t.radius.lg },
  pick: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: PICK,
    borderColor: t.colors.primary,
    borderRadius: t.radius.lg,
  },
  check: { position: 'absolute', top: t.space[2], right: t.space[2] },
}));

export function imageSource(item: {
  uri?: string | null;
  source?: ImageSourcePropType;
}): ImageSourcePropType {
  return item.source ?? { uri: item.uri ?? '' };
}

export function ImageTileGrid({
  items,
  value,
  onValueChange,
  onPress,
  columns = 2,
  aspectRatio = 1,
  loading = false,
  placeholderCount = 6,
  loadingLabel = '불러오는 중',
  style,
}: ImageTileGridProps) {
  const t = useTheme();
  const s = useStyles();
  const picking = !!onValueChange;
  const span = Math.max(1, Math.round(columns));
  const cells: Cell[] = loading
    ? Array.from({ length: placeholderCount }, (_, i) => ({
        kind: 'wait' as const,
        key: `__wait${i}`,
      }))
    : items.map((item) => ({ kind: 'item' as const, item }));
  const rows: Cell[][] = [];
  cells.forEach((cell, i) => {
    if (i % span === 0) rows.push([cell]);
    else rows[rows.length - 1]!.push(cell);
  });

  const press = (key: string) => {
    if (picking) {
      if (key !== value) haptic('select');
      onValueChange(key);
    }
    onPress?.(key);
  };

  const render = (cell: Cell) => {
    if (cell.kind === 'wait' || cell.item.pending) {
      const key = cell.kind === 'wait' ? cell.key : cell.item.key;
      return (
        <View key={key} style={[s.slot, { aspectRatio }]}>
          <Skeleton height="100%" radius={t.radius.lg} sheen />
        </View>
      );
    }
    const { item } = cell;
    const on = picking && item.key === value;
    const face = (
      <>
        <Photo
          source={imageSource(item)}
          aspectRatio={aspectRatio}
          radius={t.radius.lg}
          seed={item.key}
        />
        {on ? (
          <>
            <View pointerEvents="none" style={s.pick} />
            <CheckDisc size={t.space[6]} style={s.check} />
          </>
        ) : null}
      </>
    );
    if (!picking && !onPress) {
      return (
        <View
          key={item.key}
          accessible
          accessibilityRole="image"
          accessibilityLabel={item.label}
          style={[s.slot, s.tile]}
        >
          {face}
        </View>
      );
    }
    return (
      <PressableBase
        key={item.key}
        accessibilityRole={picking ? 'radio' : 'button'}
        accessibilityLabel={item.label}
        accessibilityState={picking ? { checked: on } : undefined}
        feedback="small"
        onPress={() => press(item.key)}
        style={[s.slot, s.tile]}
      >
        {face}
      </PressableBase>
    );
  };

  return (
    <View
      accessibilityRole={picking ? 'radiogroup' : undefined}
      accessibilityLabel={loading ? loadingLabel : undefined}
      accessibilityState={loading ? { busy: true } : undefined}
      style={[s.root, style]}
    >
      {rows.map((row, r) => (
        <View key={r} style={s.row}>
          {row.map(render)}
          {Array.from({ length: span - row.length }, (_, i) => (
            <View key={`__gap${i}`} style={s.slot} />
          ))}
        </View>
      ))}
    </View>
  );
}
