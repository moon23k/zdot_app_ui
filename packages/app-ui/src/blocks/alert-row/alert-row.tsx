import { useContext } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { FlushRowContext } from '../../internal/flush-row';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { LeadSlot } from '../../internal/lead-slot';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type AlertRowProps = {
  title: string;
  count?: number;
  meta?: string;
  icon?: IconSlot;
  time?: string;
  unread?: boolean;
  onPress?: () => void;
  testID?: string;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type AlertRowLoadingProps = {
  loading: true;
  style?: StyleProp<ViewStyle>;
};

const LEAD = 40;
const DOT = 6;
const META_LINES = 2;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingHorizontal: t.layout.screenX,
    paddingVertical: t.space[3],
  },
  flush: { paddingHorizontal: 0 },
  end: { flexDirection: 'row', alignItems: 'center', gap: t.space[2] },
  lead: {
    width: LEAD,
    height: LEAD,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.tile,
  },
  body: { flex: 1, minWidth: 0, gap: t.space[1] / 2 },
  line: { flexDirection: 'row', alignItems: 'center', gap: t.space[2] },
  grow: { flex: 1, minWidth: 0 },
  fit: { maxWidth: '100%' },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primaryEdge,
  },
}));

export function AlertRow(props: AlertRowProps | AlertRowLoadingProps) {
  if (props.loading) return <AlertRowLoading {...props} />;
  return <AlertRowView {...props} />;
}

function AlertRowLoading({ style }: AlertRowLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  return (
    <View style={[s.root, flush && s.flush, style]}>
      <Skeleton shape="media" width={LEAD} radius={t.radius.lg} />
      <View style={s.body}>
        <View style={s.line}>
          <View style={s.grow}>
            <SkeletonText span="mid" style={s.fit} />
          </View>
          <SkeletonText variant="label" span="short" />
        </View>
        <SkeletonText variant="label" span="long" style={s.fit} />
      </View>
    </View>
  );
}

function AlertRowView({
  title,
  count,
  meta,
  icon,
  time,
  unread = false,
  onPress,
  testID,
  style,
}: AlertRowProps) {
  const t = useTheme();
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  const counted = count !== undefined && count > 0;
  const label = [
    counted ? `${title} ${count}` : title,
    meta,
    time,
    unread ? '읽지 않음' : null,
  ]
    .filter(Boolean)
    .join(', ');
  const content = (
    <>
      <LeadSlot>
        <View style={s.lead}>
          {icon
            ? renderIcon(icon, {
                color: t.colors.secondaryForeground,
                size: t.iconSize.md,
              })
            : null}
        </View>
      </LeadSlot>
      <View style={s.body}>
        <View style={s.line}>
          <Text tone="title" numberOfLines={2} style={s.grow}>
            {title}
            {counted ? ` ${count}` : null}
          </Text>
          {time || unread ? (
            <LeadSlot style={s.end}>
              {time ? (
                <Text variant="label" tone="muted" numberOfLines={1}>
                  {time}
                </Text>
              ) : null}
              {unread ? <View testID="alert-row-unread" style={s.dot} /> : null}
            </LeadSlot>
          ) : null}
        </View>
        {meta ? (
          <Text variant="label" tone="muted" numberOfLines={META_LINES}>
            {meta}
          </Text>
        ) : null}
      </View>
    </>
  );
  const box = [s.root, flush && s.flush, style];
  return onPress ? (
    <PressableBase
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      feedback="row"
      onPress={onPress}
      style={box}
    >
      {content}
    </PressableBase>
  ) : (
    <View testID={testID} accessible accessibilityLabel={label} style={box}>
      {content}
    </View>
  );
}
