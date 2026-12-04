import { useContext } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import {
  DueText,
  dueInfo,
  useMinuteClock,
  type DueInput,
} from '../../components/due-text/due-text';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { FlushRowContext } from '../../internal/flush-row';
import { ChevronGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type TodoBlockItem = {
  key: string;
  label: string;
  icon?: IconSlot;
  count: number;
  due?: DueInput | null;
  time?: string;
  onPress?: () => void;
};

export type TodoBlockBucket = {
  key: string;
  label: string;
  overdue?: boolean;
  items: readonly TodoBlockItem[];
};

export type TodoBlockProps = {
  buckets: readonly TodoBlockBucket[];
  now?: DueInput;
  unit?: string;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type TodoBlockLoadingProps = {
  loading: true;
  rows?: number;
  style?: StyleProp<ViewStyle>;
};

const LEAD = 36;
const COUNT = 40;
const LOADING_ROWS = 3;

const useStyles = makeStyles((t) => ({
  root: { paddingHorizontal: t.layout.screenX },
  flush: { paddingHorizontal: 0 },
  head: { paddingTop: t.space[3], paddingBottom: t.space[1] },
  first: { paddingTop: 0 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: t.listRow.oneLine,
    paddingVertical: t.space[2],
  },
  lead: {
    width: LEAD,
    height: LEAD,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.tile,
  },
  label: { flex: 1, minWidth: 0 },
  count: {
    minWidth: COUNT,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'flex-end',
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
  const t = useTheme();
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  return (
    <View style={[s.root, flush && s.flush, style]}>
      <View style={[s.head, s.first]}>
        <SkeletonText variant="label" span="short" />
      </View>
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} style={s.row}>
          <Skeleton shape="media" width={LEAD} radius={t.radius.lg} />
          <View style={s.label}>
            <SkeletonText span="mid" />
          </View>
          <SkeletonText variant="label" span="short" />
        </View>
      ))}
    </View>
  );
}

function Row({
  item,
  now,
  unit,
  overdue,
}: {
  item: TodoBlockItem;
  now: DueInput;
  unit: string;
  overdue: boolean;
}) {
  const t = useTheme();
  const s = useStyles();
  const info = item.due ? dueInfo(item.due, now) : null;
  const strong = overdue || !!info?.overdue;
  const label = [item.label, info?.text ?? item.time, `${item.count}${unit}`]
    .filter(Boolean)
    .join(', ');
  const body = (
    <>
      <View style={s.lead}>
        {item.icon
          ? renderIcon(item.icon, {
              color: t.colors.secondaryForeground,
              size: t.iconSize.md,
            })
          : null}
      </View>
      <Text tone="title" numberOfLines={1} style={s.label}>
        {item.label}
      </Text>
      {item.due ? (
        <DueText due={item.due} now={now} />
      ) : item.time ? (
        <Text variant="label" tone="muted" numberOfLines={1}>
          {item.time}
        </Text>
      ) : null}
      <View style={s.count}>
        <Text
          tone={strong ? 'primary' : 'title'}
          weight="medium"
          numberOfLines={1}
        >
          {item.count}
        </Text>
        <Text variant="label" tone={strong ? 'primary' : 'secondary'}>
          {unit}
        </Text>
      </View>
      {item.onPress ? (
        <View style={s.chevron}>
          <ChevronGlyph color={t.icon.muted} size={t.iconSize.sm} />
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

function TodoBlockView({ buckets, now, unit = '건', style }: TodoBlockProps) {
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  const clock = useMinuteClock(now === undefined);
  const at = now ?? clock;
  const shown = buckets.filter((bucket) => bucket.items.length > 0);
  return (
    <View style={[s.root, flush && s.flush, style]}>
      {shown.map((bucket, i) => (
        <View key={bucket.key} testID={`todo-bucket-${bucket.key}`}>
          <View style={[s.head, i === 0 && s.first]}>
            <Text
              variant="label"
              tone={bucket.overdue ? 'primary' : 'muted'}
              weight={bucket.overdue ? 'medium' : 'regular'}
              accessibilityRole="header"
            >
              {bucket.label}
            </Text>
          </View>
          {bucket.items.map((item) => (
            <Row
              key={item.key}
              item={item}
              now={at}
              unit={unit}
              overdue={!!bucket.overdue}
            />
          ))}
        </View>
      ))}
    </View>
  );
}
