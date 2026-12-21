import {
  ActivityIndicator,
  Image,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { CameraGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { RetryGlyph } from '../../internal/retry-glyph';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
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

const CELL = 76;

const useStyles = makeStyles((t) => ({
  row: { gap: t.space[2] },
  cell: { width: CELL, height: CELL },
  frame: {
    flex: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[1],
    borderRadius: t.radius.lg,
  },
  add: { backgroundColor: t.colors.recess },
  blank: { backgroundColor: t.colors.recess },
  fill: { width: '100%', height: '100%' },
  count: { fontVariant: ['tabular-nums'] },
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
  rep: {
    position: 'absolute',
    left: t.space[1],
    bottom: t.space[1],
    paddingHorizontal: t.space[2],
    paddingVertical: t.space[1],
    borderRadius: t.radius.sm,
    backgroundColor: t.colors.scrim,
  },
}));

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
  const open = !!onAdd && photos.length < max;
  const count = `${photos.length} / ${max}`;
  const tileBody = (
    <View style={[s.frame, s.add]}>
      <CameraGlyph size={t.iconSize.md} color={t.icon.muted} />
      <Text variant="caption" tone="muted" style={s.count}>
        {count}
      </Text>
    </View>
  );

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={style}
      contentContainerStyle={s.row}
    >
      {open ? (
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={addLabel}
          feedback="small"
          onPress={onAdd}
          style={s.cell}
        >
          {tileBody}
        </PressableBase>
      ) : (
        <View style={s.cell}>{tileBody}</View>
      )}
      {photos.map((uri, index) => {
        const state = status?.[index] ?? null;
        const name = index === 0 ? `${coverLabel} 사진` : `사진 ${index + 1}`;
        const press =
          state === 'failed'
            ? onRetry
              ? () => onRetry(index)
              : undefined
            : state === 'uploading'
              ? undefined
              : onPressPhoto
                ? () => onPressPhoto(index)
                : undefined;
        return (
          <PressableBase
            key={`${index}-${uri}`}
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
            style={s.cell}
          >
            <View style={[s.frame, s.blank]}>
              <Image source={{ uri }} resizeMode="cover" style={s.fill} />
            </View>
            {index === 0 && !state ? (
              <View pointerEvents="none" style={s.rep}>
                <Text variant="caption" weight="medium" tone="inverse">
                  {coverLabel}
                </Text>
              </View>
            ) : null}
            {state === 'uploading' ? (
              <View style={[s.veil, s.dim]}>
                <ActivityIndicator color={t.colors.foreground} />
              </View>
            ) : null}
            {state === 'failed' ? (
              <View style={[s.veil, s.light]}>
                <RetryGlyph color={t.icon.danger} size={t.iconSize.md} />
                <Text variant="caption" weight="medium" tone="danger">
                  실패
                </Text>
              </View>
            ) : null}
          </PressableBase>
        );
      })}
    </ScrollView>
  );
}
