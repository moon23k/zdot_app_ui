import { Image, View } from 'react-native';
import { CloseGlyph, PlusGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type ThumbRowItem = {
  key: string;
  accessibilityLabel: string;
  uri?: string | null;
  icon?: IconSlot;
  onRemove?: () => void;
};

export type ThumbRowProps = {
  items: readonly ThumbRowItem[];
  size?: number;
  onPress?: () => void;
  accessibilityLabel?: string;
  onAdd?: () => void;
  addLabel?: string;
  addDisabled?: boolean;
};

const REMOVE = 20;

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space[2] },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.md,
    backgroundColor: t.colors.muted,
  },
  add: { backgroundColor: t.colors.background },
  photo: { width: '100%', height: '100%', borderRadius: t.radius.md },
  remove: {
    position: 'absolute',
    top: t.space[1],
    right: t.space[1],
    width: REMOVE,
    height: REMOVE,
    borderRadius: REMOVE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.sm,
  },
}));

export function ThumbRow({
  items,
  size,
  onPress,
  accessibilityLabel,
  onAdd,
  addLabel = '추가',
  addDisabled,
}: ThumbRowProps) {
  const t = useTheme();
  const s = useStyles();
  const side = size ?? t.space[10];
  const box = { width: side, height: side };
  const tiles = (
    <>
      {items.map((item) => (
        <View
          key={item.key}
          accessible={!item.onRemove}
          accessibilityLabel={
            item.onRemove ? undefined : item.accessibilityLabel
          }
          style={[s.tile, box]}
        >
          {item.uri ? (
            <Image
              source={{ uri: item.uri }}
              resizeMode="cover"
              style={s.photo}
            />
          ) : item.icon ? (
            renderIcon(item.icon, {
              color: t.icon.default,
              size: t.iconSize.md,
            })
          ) : null}
          {item.onRemove ? (
            <PressableBase
              onPress={item.onRemove}
              hitSlop={(t.minTouchSize - REMOVE) / 2}
              accessibilityRole="button"
              accessibilityLabel={`${item.accessibilityLabel} 삭제`}
              style={s.remove}
            >
              <CloseGlyph color={t.icon.default} size={t.iconSize.sm} />
            </PressableBase>
          ) : null}
        </View>
      ))}
      {onAdd ? (
        <PressableBase
          onPress={onAdd}
          disabled={addDisabled}
          feedback="small"
          accessibilityLabel={addLabel}
          style={[s.tile, s.add, box]}
        >
          <PlusGlyph
            color={
              addDisabled
                ? t.colors.disabledForeground
                : t.colors.mutedForeground
            }
            size={t.iconSize.md}
          />
        </PressableBase>
      ) : null}
    </>
  );
  if (onPress) {
    return (
      <PressableBase
        onPress={onPress}
        feedback="small"
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={s.row}
      >
        {tiles}
      </PressableBase>
    );
  }
  return <View style={s.row}>{tiles}</View>;
}
