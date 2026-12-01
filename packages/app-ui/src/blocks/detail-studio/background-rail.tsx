import { Image, ScrollView, View } from 'react-native';
import { PlusGlyph, WandGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type BackgroundRailItem =
  | { kind: 'auto'; key: string; label: string }
  | { kind: 'image'; key: string; label: string; uri: string | null };

export type BackgroundRailProps = {
  items: readonly BackgroundRailItem[];
  value: string | null;
  onValueChange: (key: string) => void;
  onAdd?: () => void;
  addLabel?: string;
  size?: number;
};

const RING = 2;

const useStyles = makeStyles((t) => ({
  row: {
    gap: t.space[2],
    paddingHorizontal: t.space[4],
    paddingVertical: t.space[2],
  },
  tile: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.muted,
  },
  auto: { backgroundColor: t.colors.muted },
  autoOn: { backgroundColor: t.colors.primaryTint },
  add: { backgroundColor: t.colors.background },
  photo: { width: '100%', height: '100%' },
  ring: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: RING,
    borderColor: t.colors.primary,
    borderRadius: t.radius.lg,
  },
}));

export function BackgroundRail({
  items,
  value,
  onValueChange,
  onAdd,
  addLabel = '보관함',
  size,
}: BackgroundRailProps) {
  const t = useTheme();
  const s = useStyles();
  const side = size ?? t.space[16] + t.space[2];
  const box = { width: side, height: side };
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      contentContainerStyle={s.row}
    >
      {items.map((item) => {
        const on = item.key === value;
        return (
          <PressableBase
            key={item.key}
            onPress={() => onValueChange(item.key)}
            feedback="small"
            accessibilityRole="radio"
            accessibilityLabel={item.label}
            accessibilityState={{ checked: on }}
            style={[
              s.tile,
              box,
              item.kind === 'auto' && (on ? s.autoOn : s.auto),
            ]}
          >
            {item.kind === 'auto' ? (
              <WandGlyph
                color={on ? t.colors.primary : t.colors.mutedForeground}
                size={t.iconSize.md}
              />
            ) : item.uri ? (
              <Image
                source={{ uri: item.uri }}
                resizeMode="cover"
                style={s.photo}
              />
            ) : null}
            {on ? <View pointerEvents="none" style={s.ring} /> : null}
          </PressableBase>
        );
      })}
      {onAdd ? (
        <PressableBase
          onPress={onAdd}
          feedback="small"
          accessibilityLabel={addLabel}
          style={[s.tile, s.add, box]}
        >
          <PlusGlyph color={t.colors.mutedForeground} size={t.iconSize.md} />
        </PressableBase>
      ) : null}
    </ScrollView>
  );
}
