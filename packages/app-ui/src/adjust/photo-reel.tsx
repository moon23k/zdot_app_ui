import {
  Image,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Text } from '../components/text/text';
import { PlusGlyph } from '../internal/glyphs';
import { PressableBase } from '../internal/pressable-base';
import { SortableGrid } from '../sortable/sortable-grid';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';

export type PhotoReelItem = { key: string; uri: string; label: string };

export type PhotoReelProps = {
  items: readonly PhotoReelItem[];
  selected?: string | null;
  onSelect: (key: string) => void;
  onMove: (items: PhotoReelItem[]) => void;
  onRemove: (key: string) => void;
  onAdd?: () => void;
  addLabel: string;
  style?: StyleProp<ViewStyle>;
};

const CELL = 56;
const RING = 2;

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    paddingHorizontal: t.layout.screenX,
  },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: t.radius.md,
    overflow: 'hidden',
    borderWidth: RING,
    borderColor: 'transparent',
  },
  on: { borderColor: t.colors.primary },
  image: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    left: t.space[1],
    top: t.space[1],
    minWidth: t.space[4],
    height: t.space[4],
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.scrim,
  },
  add: {
    width: CELL,
    height: CELL,
    borderRadius: t.radius.md,
    borderWidth: 1,
    borderColor: t.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.background,
  },
}));

export function PhotoReel({
  items,
  selected,
  onSelect,
  onMove,
  onRemove,
  onAdd,
  addLabel,
  style,
}: PhotoReelProps) {
  const t = useTheme();
  const s = useStyles();
  const gap = t.space[2];
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.row}
      style={style}
    >
      {items.length ? (
        <View style={{ width: items.length * CELL + (items.length - 1) * gap }}>
          <SortableGrid
            data={items}
            keyExtractor={(item) => item.key}
            columns={items.length}
            gap={gap}
            itemLabel={(item) => item.label}
            onDataChange={(next) => onMove(next)}
            onDropOut={(item) => onRemove(item.key)}
            renderItem={({ item, index }) => (
              <PressableBase
                accessibilityRole="button"
                accessibilityLabel={item.label}
                accessibilityState={{ selected: item.key === selected }}
                onPress={() => onSelect(item.key)}
                style={[s.cell, item.key === selected && s.on]}
              >
                <Image source={{ uri: item.uri }} style={s.image} />
                <View style={s.badge}>
                  <Text variant="caption" tone="onPrimary">
                    {index + 1}
                  </Text>
                </View>
              </PressableBase>
            )}
          />
        </View>
      ) : null}
      {onAdd ? (
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={addLabel}
          onPress={onAdd}
          style={s.add}
        >
          <PlusGlyph color={t.icon.default} size={t.iconSize.md} />
        </PressableBase>
      ) : null}
    </ScrollView>
  );
}
