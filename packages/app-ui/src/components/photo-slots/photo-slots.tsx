import {
  ActivityIndicator,
  Image,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { CameraGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { RetryGlyph } from '../../internal/retry-glyph';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { PhotoTag } from '../dot-label/dot-label';
import { Text } from '../text/text';

export type PhotoSlotStatus = 'uploading' | 'failed';

export type PhotoSlotsProps = {
  photos: readonly string[];
  status?: readonly (PhotoSlotStatus | null | undefined)[];
  onRetry?: (index: number) => void;
  max?: number;
  coverLabel?: string;
  addLabel?: string;
  onAdd?: () => void;
  onPressPhoto?: (index: number) => void;
  style?: StyleProp<ViewStyle>;
};

type Slot =
  | { kind: 'photo'; index: number; uri: string }
  | { kind: 'add' }
  | { kind: 'count' }
  | { kind: 'empty' };

const CELL = 76;
const ICON = 22;
const TAG_INSET = 8;

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[2] },
  row: { flexDirection: 'row', gap: t.space[2] },
  cover: { flex: 2, height: CELL * 2 + t.space[2] },
  side: { flex: 2, gap: t.space[2] },
  cell: { flex: 1, height: CELL },
  frame: {
    flex: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
  },
  add: { backgroundColor: t.colors.background },
  blank: { backgroundColor: t.colors.recess },
  fill: { width: '100%', height: '100%' },
  tag: { position: 'absolute', top: TAG_INSET, left: TAG_INSET },
  veil: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[1],
    borderRadius: t.radius.lg,
  },
  dim: { backgroundColor: `${t.colors.background}B3` },
  light: { backgroundColor: `${t.colors.background}D9` },
  count: {
    ...t.typography.eyebrow,
    fontWeight: '400',
    color: t.colors.faint,
  },
}));

function chunk<T>(list: readonly T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < list.length; i += size) {
    rows.push(list.slice(i, i + size));
  }
  return rows;
}

function pad(list: Slot[], size: number): Slot[] {
  const rest = list.length % size;
  if (rest === 0) return list;
  return [
    ...list,
    ...Array.from({ length: size - rest }, () => ({ kind: 'empty' }) as Slot),
  ];
}

export function PhotoSlots({
  photos,
  status,
  onRetry,
  max = 10,
  coverLabel = '대표',
  addLabel = '사진 추가',
  onAdd,
  onPressPhoto,
  style,
}: PhotoSlotsProps) {
  const t = useTheme();
  const s = useStyles();
  const full = photos.length >= max;
  const [first, ...others] = photos;
  const small: Slot[] = [
    ...others.map((uri, i) => ({ kind: 'photo' as const, index: i + 1, uri })),
    ...(first !== undefined && !full ? [{ kind: 'add' as const }] : []),
    { kind: 'count' as const },
  ];
  const head = pad(small.slice(0, 4), 4);
  const tail = chunk(pad(small.slice(4), 4), 4);

  const render = (slot: Slot, key: string, big = false) => {
    if (slot.kind === 'photo') {
      const state = status?.[slot.index] ?? null;
      const name =
        slot.index === 0 ? `${coverLabel} 사진` : `사진 ${slot.index + 1}`;
      const press =
        state === 'failed'
          ? onRetry
            ? () => onRetry(slot.index)
            : undefined
          : state === 'uploading'
            ? undefined
            : onPressPhoto
              ? () => onPressPhoto(slot.index)
              : undefined;
      return (
        <PressableBase
          key={key}
          accessibilityRole="imagebutton"
          accessibilityLabel={
            state === 'uploading'
              ? `${name}, 업로드 중`
              : state === 'failed'
                ? `${name}, 업로드 실패, 다시 시도`
                : name
          }
          accessibilityState={{ busy: state === 'uploading' }}
          feedback="small"
          onPress={press}
          style={big ? s.cover : s.cell}
        >
          <View style={[s.frame, s.blank]}>
            <Image
              source={{ uri: slot.uri }}
              resizeMode="cover"
              style={s.fill}
            />
          </View>
          {big && !state ? (
            <PhotoTag tone="default" style={s.tag}>
              {coverLabel}
            </PhotoTag>
          ) : null}
          {state === 'uploading' ? (
            <View style={[s.veil, s.dim]}>
              <ActivityIndicator color={t.colors.foreground} />
            </View>
          ) : null}
          {state === 'failed' ? (
            <View style={[s.veil, s.light]}>
              <RetryGlyph color={t.colors.danger} size={t.iconSize.md} />
              <Text variant="caption" weight="semibold" tone="danger">
                실패
              </Text>
            </View>
          ) : null}
        </PressableBase>
      );
    }
    if (slot.kind === 'add') {
      return (
        <PressableBase
          key={key}
          accessibilityRole="button"
          accessibilityLabel={addLabel}
          feedback="small"
          onPress={onAdd}
          style={big ? s.cover : s.cell}
        >
          <View style={[s.frame, s.add]}>
            <CameraGlyph size={ICON} color={t.colors.faint} />
          </View>
        </PressableBase>
      );
    }
    if (slot.kind === 'count') {
      return (
        <View key={key} style={[s.cell, s.frame]}>
          <Text style={s.count}>{`${photos.length} / ${max}`}</Text>
        </View>
      );
    }
    return <View key={key} style={s.cell} />;
  };

  const cover: Slot =
    first === undefined
      ? { kind: 'add' }
      : { kind: 'photo', index: 0, uri: first };

  return (
    <View style={[s.root, style]}>
      <View style={s.row}>
        {render(cover, 'cover', true)}
        <View style={s.side}>
          {chunk(head, 2).map((pair, r) => (
            <View key={`h${r}`} style={s.row}>
              {pair.map((slot, c) => render(slot, `h${r}-${c}`))}
            </View>
          ))}
        </View>
      </View>
      {tail.map((row, r) => (
        <View key={`t${r}`} style={s.row}>
          {row.map((slot, c) => render(slot, `t${r}-${c}`))}
        </View>
      ))}
    </View>
  );
}
