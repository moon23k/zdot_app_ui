import { Fragment, useContext } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Avatar } from '../../components/avatar/avatar';
import { Button } from '../../components/button/button';
import { DueText, type DueInput } from '../../components/due-text/due-text';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { FlushRowContext } from '../../internal/flush-row';
import { CheckGlyph, SparklesGlyph, StoreGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type AlertRowAction = {
  label: string;
  onPress: () => void;
  primary?: boolean;
  loading?: boolean;
  disabled?: boolean;
};

export type AlertRowStep = {
  label: string;
  state: 'done' | 'next';
};

export type AlertRowProps = {
  title: string;
  titleTail?: string;
  count?: number;
  meta?: string;
  icon?: IconSlot;
  logo?: string | null;
  time?: string;
  due?: DueInput | null;
  now?: DueInput;
  unread?: boolean;
  done?: string;
  draft?: string;
  steps?: readonly AlertRowStep[];
  actions?: readonly AlertRowAction[];
  onPress?: () => void;
  testID?: string;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type AlertRowLoadingProps = {
  loading: true;
  meta?: boolean;
  logo?: boolean;
  actions?: number;
  steps?: number;
  style?: StyleProp<ViewStyle>;
};

const LEAD = 40;
const DOT = 8;
const MAX_ACTIONS = 2;
const DRAFT_LINES = 3;
const STEP_DOT = 10;

const useStyles = makeStyles((t) => ({
  root: {
    paddingHorizontal: t.layout.screenX,
    paddingVertical: t.space[3],
    gap: t.space[3],
  },
  flush: { paddingHorizontal: 0 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: t.space[3] },
  lead: {
    width: LEAD,
    height: LEAD,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.tile,
  },
  dim: { opacity: t.opacity.disabled },
  body: { flex: 1, minWidth: 0, gap: t.space[1] / 2 },
  line: { flexDirection: 'row', alignItems: 'center', gap: t.space[2] },
  grow: { flex: 1, minWidth: 0 },
  end: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primaryEdge,
  },
  draft: {
    flexDirection: 'row',
    gap: t.space[2],
    marginTop: t.space[2],
    paddingLeft: t.space[3],
    borderLeftWidth: t.lineWidth.selected,
    borderLeftColor: t.colors.border,
  },
  draftText: { flex: 1 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: t.space[2],
    marginLeft: LEAD + t.space[3],
  },
  action: {
    minWidth: t.space[16],
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  fit: { maxWidth: '100%' },
  steps: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginLeft: LEAD + t.space[3],
  },
  step: { alignItems: 'center', gap: t.space[2] },
  stepDot: {
    width: STEP_DOT,
    height: STEP_DOT,
    borderRadius: t.radius.full,
    backgroundColor: t.icon.default,
  },
  stepNext: {
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.primaryEdge,
    backgroundColor: t.colors.surface,
  },
  link: {
    flex: 1,
    height: t.lineWidth.selected,
    marginTop: (STEP_DOT - t.lineWidth.selected) / 2,
    marginHorizontal: t.space[2],
    borderRadius: t.radius.full,
    backgroundColor: t.colors.line,
  },
}));

function StepTrack({ steps }: { steps: readonly AlertRowStep[] }) {
  const s = useStyles();
  return (
    <View
      testID="alert-row-steps"
      accessible
      accessibilityLabel={steps
        .map(
          (step) => `${step.label} ${step.state === 'next' ? '예정' : '완료'}`
        )
        .join(', ')}
      style={s.steps}
    >
      {steps.map((step, i) => {
        const next = step.state === 'next';
        return (
          <Fragment key={`${i}-${step.label}`}>
            {i ? <View style={s.link} /> : null}
            <View style={s.step}>
              <View
                testID={next ? 'alert-row-step-next' : 'alert-row-step-done'}
                style={[s.stepDot, next && s.stepNext]}
              />
              <Text
                variant="label"
                tone={next ? 'primary' : 'muted'}
                weight={next ? 'medium' : undefined}
                numberOfLines={1}
              >
                {step.label}
              </Text>
            </View>
          </Fragment>
        );
      })}
    </View>
  );
}

function StepTrackLoading({ count }: { count: number }) {
  const s = useStyles();
  return (
    <View style={s.steps}>
      {Array.from({ length: count }, (_, i) => (
        <Fragment key={i}>
          {i ? <View style={s.link} /> : null}
          <View style={s.step}>
            <Skeleton shape="circle" width={STEP_DOT} />
            <SkeletonText variant="label" span="short" />
          </View>
        </Fragment>
      ))}
    </View>
  );
}

export function AlertRow(props: AlertRowProps | AlertRowLoadingProps) {
  if (props.loading) return <AlertRowLoading {...props} />;
  return <AlertRowView {...props} />;
}

function AlertRowLoading({
  meta = true,
  logo = false,
  actions = 0,
  steps = 0,
  style,
}: AlertRowLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  const shown = Math.min(actions, MAX_ACTIONS);
  return (
    <View style={[s.root, flush && s.flush, style]}>
      <View style={s.row}>
        {logo ? (
          <Skeleton shape="circle" width={LEAD} />
        ) : (
          <Skeleton shape="media" width={LEAD} radius={t.radius.lg} />
        )}
        <View style={s.body}>
          <View style={s.line}>
            <View style={s.grow}>
              <SkeletonText span="mid" style={s.fit} />
            </View>
            <SkeletonText variant="label" span="short" />
          </View>
          {meta ? (
            <SkeletonText variant="label" span="long" style={s.fit} />
          ) : null}
        </View>
      </View>
      {steps > 0 ? <StepTrackLoading count={steps} /> : null}
      {shown ? (
        <View style={s.actions}>
          {Array.from({ length: shown }, (_, i) => (
            <Skeleton
              key={i}
              shape="media"
              width={t.space[16]}
              height={t.space[8] + t.space[1]}
              radius={t.radius.md}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Lead({
  icon,
  logo,
  dim,
}: {
  icon?: IconSlot;
  logo?: string | null;
  dim: boolean;
}) {
  const t = useTheme();
  const s = useStyles();
  if (logo !== undefined) {
    return (
      <Avatar
        uri={logo}
        size={LEAD}
        fallback={StoreGlyph}
        style={dim ? s.dim : undefined}
      />
    );
  }
  return (
    <View style={[s.lead, dim && s.dim]}>
      {icon
        ? renderIcon(icon, {
            color: t.colors.secondaryForeground,
            size: t.iconSize.md,
          })
        : null}
    </View>
  );
}

function AlertRowView({
  title,
  titleTail,
  count,
  meta,
  icon,
  logo,
  time,
  due,
  now,
  unread = false,
  done,
  draft,
  steps,
  actions,
  onPress,
  testID,
  style,
}: AlertRowProps) {
  const t = useTheme();
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  const finished = !!done;
  const counted = count !== undefined && count > 0;
  const shown = finished ? [] : (actions ?? []).slice(0, MAX_ACTIONS);
  const label = [
    counted ? `${title} ${count}` : title,
    titleTail,
    meta,
    done ?? time,
    unread ? '읽지 않음' : null,
  ]
    .filter(Boolean)
    .join(', ');
  const end = finished ? (
    <View style={s.end}>
      <CheckGlyph color={t.icon.muted} size={t.iconSize.sm} />
      <Text variant="label" tone="muted" numberOfLines={1}>
        {done}
      </Text>
    </View>
  ) : due ? (
    <DueText due={due} now={now} />
  ) : time ? (
    <Text variant="label" tone="muted" numberOfLines={1}>
      {time}
    </Text>
  ) : null;
  const content = (
    <>
      <Lead icon={icon} logo={logo} dim={finished} />
      <View style={s.body}>
        <View style={s.line}>
          <Text
            tone={finished ? 'muted' : 'title'}
            numberOfLines={1}
            style={s.grow}
          >
            {title}
            {counted ? (
              <Text
                tone={finished ? 'muted' : unread ? 'primary' : 'title'}
                weight={unread && !finished ? 'medium' : undefined}
              >
                {` ${count}`}
              </Text>
            ) : null}
            {titleTail ? ` · ${titleTail}` : null}
          </Text>
          {end}
        </View>
        {meta || (unread && !finished) ? (
          <View style={s.line}>
            <Text variant="label" tone="muted" numberOfLines={1} style={s.grow}>
              {meta ?? ''}
            </Text>
            {unread && !finished ? (
              <View testID="alert-row-unread" style={s.dot} />
            ) : null}
          </View>
        ) : null}
        {draft && !finished ? (
          <View testID="alert-row-draft" style={s.draft}>
            <SparklesGlyph color={t.icon.default} size={t.iconSize.md} />
            <Text
              variant="label"
              tone="foreground"
              numberOfLines={DRAFT_LINES}
              style={s.draftText}
            >
              {draft}
            </Text>
          </View>
        ) : null}
      </View>
    </>
  );
  return (
    <View testID={testID} style={[s.root, flush && s.flush, style]}>
      {onPress ? (
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={label}
          feedback="row"
          onPress={onPress}
          style={s.row}
        >
          {content}
        </PressableBase>
      ) : (
        <View accessible accessibilityLabel={label} style={s.row}>
          {content}
        </View>
      )}
      {steps?.length && !finished ? <StepTrack steps={steps} /> : null}
      {shown.length ? (
        <View style={s.actions}>
          {shown.map((action) => (
            <Button
              key={action.label}
              variant="ghost"
              size="sm"
              loading={action.loading}
              disabled={action.disabled}
              accessibilityLabel={action.label}
              onPress={action.onPress}
              style={s.action}
            >
              <ActionLabel label={action.label} primary={!!action.primary} />
            </Button>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function ActionLabel({ label, primary }: { label: string; primary: boolean }) {
  return (
    <Text
      variant="label"
      tone={primary ? 'primary' : 'title'}
      weight="medium"
      numberOfLines={1}
    >
      {label}
    </Text>
  );
}
