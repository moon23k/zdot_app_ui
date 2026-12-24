import { useContext } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { FlushRowContext } from '../../internal/flush-row';
import { ChevronGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type TodoBlockItem = {
  key: string;
  label: string;
  count: number;
  overdue?: boolean;
  onPress?: () => void;
};

export type TodoBlockProps = {
  items: readonly TodoBlockItem[];
  unit?: string;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type TodoBlockLoadingProps = {
  loading: true;
  rows?: number;
  style?: StyleProp<ViewStyle>;
};

const LOADING_ROWS = 3;

const useStyles = makeStyles((t) => ({
  root: { paddingHorizontal: t.layout.screenX },
  flush: { paddingHorizontal: 0 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: t.controlSize.lg,
    paddingVertical: t.space[2],
  },
  label: { flex: 1, minWidth: 0 },
  figure: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: t.space[1] / 2,
  },
  chevron: { marginLeft: -t.space[1], marginRight: -t.space[1] },
}));

export function TodoBlock(props: TodoBlockProps | TodoBlockLoadingProps) {
  if (props.loading) return <TodoBlockLoading {...props} />;
  return <TodoBlockView {...props} />;
}

function TodoBlockLoading({
  rows = LOADING_ROWS,
  style,
}: TodoBlockLoadingProps) {
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  return (
    <View style={[s.root, flush && s.flush, style]}>
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} style={s.row}>
          <View style={s.label}>
            <SkeletonText span="mid" />
          </View>
          <SkeletonText span="short" />
        </View>
      ))}
    </View>
  );
}

function Row({ item, unit }: { item: TodoBlockItem; unit: string }) {
  const t = useTheme();
  const s = useStyles();
  const count = `${item.count}${unit}`;
  const tone = item.overdue
    ? 'danger'
    : item.count === 0
      ? 'disabled'
      : 'title';
  const label = `${item.label}, ${count}`;
  const body = (
    <>
      <Text numberOfLines={1} style={s.label}>
        {item.label}
      </Text>
      <View style={s.figure}>
        <Text variant="bodyLg" weight="regular" tone={tone} numberOfLines={1}>
          {String(item.count)}
        </Text>
        <Text
          variant="caption"
          weight="regular"
          tone={tone === 'title' ? 'muted' : tone}
        >
          {unit}
        </Text>
      </View>
      {item.onPress ? (
        <View style={s.chevron}>
          <ChevronGlyph color={t.icon.muted} size={t.iconFixed.rowEnd} />
        </View>
      ) : null}
    </>
  );
  if (!item.onPress) {
    return (
      <View accessible accessibilityLabel={label} style={s.row}>
        {body}
      </View>
    );
  }
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={label}
      feedback="row"
      onPress={item.onPress}
      style={s.row}
    >
      {body}
    </PressableBase>
  );
}

function TodoBlockView({ items, unit = '건', style }: TodoBlockProps) {
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  return (
    <View style={[s.root, flush && s.flush, style]}>
      {items.map((item) => (
        <Row key={item.key} item={item} unit={unit} />
      ))}
    </View>
  );
}
