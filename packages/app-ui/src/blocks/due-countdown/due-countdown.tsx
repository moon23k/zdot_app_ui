import { View, type StyleProp, type ViewStyle } from 'react-native';
import {
  DueBar,
  DueText,
  dueInfo,
  msOf,
  useMinuteClock,
  type DueInput,
} from '../../components/due-text/due-text';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { CheckGlyph } from '../../internal/glyphs';
import { kstClock, kstDayIndex, kstParts } from '../../internal/kst';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type DueReminder = {
  label: string;
  at: DueInput;
  sent: boolean;
};

export type DueCountdownProps = {
  due: DueInput;
  from: DueInput;
  reminders?: readonly DueReminder[];
  now?: DueInput;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type DueCountdownLoadingProps = {
  loading: true;
  reminders?: number;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[4] },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: t.space[3],
  },
  until: { flexShrink: 1, textAlign: 'right' },
  list: { gap: t.space[1] },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: t.listRow.oneLine,
  },
  mark: { width: t.iconSize.md, height: t.iconSize.md },
  label: { flex: 1 },
  fit: { maxWidth: '100%' },
}));

function dayPrefix(ms: number, now: number) {
  const gap = kstDayIndex(ms) - kstDayIndex(now);
  if (gap === 0) return '오늘';
  if (gap === 1) return '내일';
  const at = kstParts(ms);
  return `${at.month}월 ${at.day}일`;
}

export function dueUntilText(due: DueInput, now: DueInput) {
  const end = msOf(due);
  return `${dayPrefix(end, msOf(now))} ${kstClock(end)}까지`;
}

export function reminderTimeText(at: DueInput, now: DueInput) {
  const ms = msOf(at);
  if (kstDayIndex(ms) === kstDayIndex(msOf(now))) return kstClock(ms);
  const day = kstParts(ms);
  return `${day.month}.${day.day} ${kstClock(ms)}`;
}

export function DueCountdown(
  props: DueCountdownProps | DueCountdownLoadingProps
) {
  if (props.loading) return <DueCountdownLoading {...props} />;
  return <DueCountdownView {...props} />;
}

function DueCountdownLoading({
  reminders = 2,
  style,
}: DueCountdownLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <View style={s.head}>
        <SkeletonText variant="display" span="mid" style={s.fit} />
        <SkeletonText variant="body" span="mid" />
      </View>
      <Skeleton
        shape="media"
        width="100%"
        height={t.space[1]}
        radius={t.radius.full}
      />
      {reminders > 0 ? (
        <View style={s.list}>
          {Array.from({ length: reminders }, (_, i) => (
            <View key={i} style={s.row}>
              <Skeleton
                shape="media"
                width={t.iconSize.md}
                radius={t.radius.sm}
              />
              <View style={s.label}>
                <SkeletonText variant="body" span="mid" style={s.fit} />
              </View>
              <SkeletonText variant="body" span="short" />
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function DueCountdownView({
  due,
  from,
  reminders,
  now,
  style,
}: DueCountdownProps) {
  const t = useTheme();
  const s = useStyles();
  const clock = useMinuteClock(now === undefined);
  const at = now ?? clock;
  const until = dueUntilText(due, at);
  return (
    <View style={[s.root, style]}>
      <View
        accessible
        accessibilityLabel={`${dueInfo(due, at).text}, ${until}`}
        style={s.head}
      >
        <DueText size="lg" due={due} now={at} />
        <Text variant="body" tone="muted" numberOfLines={1} style={s.until}>
          {until}
        </Text>
      </View>
      <DueBar size="md" due={due} from={from} now={at} />
      {reminders?.length ? (
        <View style={s.list}>
          {reminders.map((item) => {
            const time = reminderTimeText(item.at, at);
            return (
              <View
                key={item.label}
                testID="due-reminder"
                accessible
                accessibilityLabel={`${item.label}, ${time}${item.sent ? ', 발송 완료' : ''}`}
                style={s.row}
              >
                {item.sent ? (
                  <CheckGlyph color={t.icon.default} size={t.iconSize.md} />
                ) : (
                  <View style={s.mark} />
                )}
                <Text
                  variant="body"
                  tone={item.sent ? 'foreground' : 'muted'}
                  numberOfLines={1}
                  style={s.label}
                >
                  {item.label}
                </Text>
                <Text variant="body" tone="muted">
                  {time}
                </Text>
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
