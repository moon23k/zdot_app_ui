import { View, useWindowDimensions } from 'react-native';
import { Photo } from '../../components/photo/photo';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { PlusGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type PhotoGridItem = {
  key: string;
  title: string;
  caption?: string;
  image?: string | null;
};

export type PhotoGridProps = {
  items: readonly PhotoGridItem[];
  addLabel: string;
  onAdd: () => void;
  onPress: (key: string) => void;
  loading?: false;
};

export type PhotoGridLoadingProps = {
  loading: true;
  count?: number;
  caption?: boolean;
  addLabel: string;
  onAdd: () => void;
};

const COUNT = 3;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: t.layout.itemGap,
    marginTop: t.layout.groupGap,
    paddingHorizontal: t.layout.screenX,
  },
  cell: {
    overflow: 'hidden',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.surface,
  },
  add: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[1],
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: t.colors.input,
  },
  photo: { width: '100%' },
  body: { padding: t.space[3], gap: t.space[1] },
  fit: { maxWidth: '100%' },
}));

function useCell() {
  const t = useTheme();
  const { width } = useWindowDimensions();
  return { width: (width - t.layout.screenX * 2 - t.layout.itemGap) / 2 };
}

function AddCell({
  label,
  onAdd,
  cell,
}: {
  label: string;
  onAdd: () => void;
  cell: { width: number };
}) {
  const t = useTheme();
  const s = useStyles();
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onAdd}
      feedback="small"
      style={[s.cell, cell, s.add]}
    >
      <PlusGlyph color={t.icon.accent} size={t.iconSize.md} />
      <Text variant="label" weight="medium" tone="point">
        {label}
      </Text>
    </PressableBase>
  );
}

export function PhotoGrid(props: PhotoGridProps | PhotoGridLoadingProps) {
  if (props.loading) return <PhotoGridLoading {...props} />;
  return <PhotoGridView {...props} />;
}

function PhotoGridLoading({
  count = COUNT,
  caption = true,
  addLabel,
  onAdd,
}: PhotoGridLoadingProps) {
  const s = useStyles();
  const cell = useCell();
  return (
    <View style={s.root}>
      <AddCell label={addLabel} onAdd={onAdd} cell={cell} />
      {Array.from({ length: Math.max(0, count) }, (_, i) => (
        <View key={i} style={[s.cell, cell]}>
          <Skeleton shape="media" />
          <View style={s.body}>
            <SkeletonText variant="label" span="long" style={s.fit} />
            {caption ? (
              <SkeletonText variant="caption" span="mid" style={s.fit} />
            ) : null}
          </View>
        </View>
      ))}
    </View>
  );
}

function PhotoGridView({ items, addLabel, onAdd, onPress }: PhotoGridProps) {
  const s = useStyles();
  const cell = useCell();
  return (
    <View style={s.root}>
      <AddCell label={addLabel} onAdd={onAdd} cell={cell} />
      {items.map((item) => (
        <PressableBase
          key={item.key}
          accessibilityRole="button"
          accessibilityLabel={item.title}
          onPress={() => onPress(item.key)}
          feedback="small"
          style={[s.cell, cell]}
        >
          <Photo
            source={{ uri: item.image ?? '' }}
            seed={item.title}
            style={s.photo}
          />
          <View style={s.body}>
            <Text variant="label" weight="medium" numberOfLines={1}>
              {item.title}
            </Text>
            {item.caption ? (
              <Text variant="caption" tone="muted" numberOfLines={1}>
                {item.caption}
              </Text>
            ) : null}
          </View>
        </PressableBase>
      ))}
    </View>
  );
}
