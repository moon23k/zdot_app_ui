import { Image, ScrollView, View } from 'react-native';
import { Text } from '../../components/text/text';
import { ImagesGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { makeStyles } from '../../utils/styles';

export type SuggestRailItem = {
  key: string;
  tag: string;
  label: string;
  uri?: string | null;
  selected?: boolean;
  onPress: () => void;
};

export type SuggestRailProps = {
  items: readonly SuggestRailItem[];
};

const TAG_FILL = 0.62;

const useStyles = makeStyles((t) => ({
  row: {
    gap: t.space[3],
    paddingHorizontal: t.space[4],
    paddingVertical: t.space[1],
  },
  cell: { width: t.space[16] + t.space[10], gap: t.space[2] },
  card: {
    width: t.space[16] + t.space[10],
    height: t.space[16] + t.space[10],
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.muted,
    boxShadow: t.shadow.sm,
  },
  on: {
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.primary,
  },
  photo: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  tag: {
    position: 'absolute',
    top: t.space[2],
    left: t.space[2],
    paddingHorizontal: t.space[2],
    borderRadius: t.radius.sm,
    backgroundColor: withAlpha(t.colors.title, TAG_FILL),
  },
}));

export function SuggestRail({ items }: SuggestRailProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={s.row}
    >
      {items.map((item) => (
        <PressableBase
          key={item.key}
          onPress={item.onPress}
          feedback="small"
          accessibilityRole="button"
          accessibilityLabel={`${item.tag}, ${item.label}`}
          accessibilityState={{ selected: !!item.selected }}
          style={s.cell}
        >
          <View style={[s.card, item.selected && s.on]}>
            {item.uri ? (
              <Image
                source={{ uri: item.uri }}
                resizeMode="cover"
                style={s.photo}
              />
            ) : (
              <ImagesGlyph color={t.icon.default} size={t.iconSize.lg} />
            )}
            <View style={s.tag}>
              <Text variant="caption" tone="onPrimary" numberOfLines={1}>
                {item.tag}
              </Text>
            </View>
          </View>
          <Text variant="label" tone="title" numberOfLines={2}>
            {item.label}
          </Text>
        </PressableBase>
      ))}
    </ScrollView>
  );
}
