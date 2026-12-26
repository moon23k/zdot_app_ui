import { ScrollView } from 'react-native';
import { PreviewTile } from '../../components/preview-tile/preview-tile';
import { makeStyles } from '../../utils/styles';

export type BackgroundRailItem =
  | { kind: 'auto'; key: string; label: string }
  | { kind: 'image'; key: string; label: string; uri: string | null };

export type BackgroundRailProps = {
  items: readonly BackgroundRailItem[];
  value: string | null;
  onValueChange: (key: string) => void;
  cutout?: string | null;
  onAdd?: () => void;
  addLabel?: string;
};

const useStyles = makeStyles((t) => ({
  row: {
    gap: t.space[1],
    paddingHorizontal: t.space[3],
    paddingVertical: t.space[1],
  },
}));

export function BackgroundRail({
  items,
  value,
  onValueChange,
  cutout,
  onAdd,
  addLabel = '보관함',
}: BackgroundRailProps) {
  const s = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      contentContainerStyle={s.row}
    >
      {items.map((item) => (
        <PreviewTile
          key={item.key}
          kind={item.kind}
          label={item.label}
          uri={item.kind === 'image' ? item.uri : null}
          cutout={cutout}
          on={item.key === value}
          onPress={() => onValueChange(item.key)}
        />
      ))}
      {onAdd ? (
        <PreviewTile
          kind="add"
          label={addLabel}
          showLabel={false}
          role="button"
          onPress={onAdd}
        />
      ) : null}
    </ScrollView>
  );
}
