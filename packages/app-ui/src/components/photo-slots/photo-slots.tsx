import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { CameraGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { PhotoTag } from '../dot-label/dot-label';
import { Text } from '../text/text';

export type PhotoSlotsProps = {
  photos: readonly string[];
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
      return (
        <PressableBase
          key={key}
          accessibilityRole="imagebutton"
          accessibilityLabel={
            slot.index === 0 ? `${coverLabel} 사진` : `사진 ${slot.index + 1}`
          }
          feedback="small"
          onPress={onPressPhoto ? () => onPressPhoto(slot.index) : undefined}
          style={big ? s.cover : s.cell}
        >
          <View style={[s.frame, s.blank]}>
            <Image
              source={{ uri: slot.uri }}
              resizeMode="cover"
              style={s.fill}
            />
          </View>
          {big ? (
            <PhotoTag tone="default" style={s.tag}>
              {coverLabel}
            </PhotoTag>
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
