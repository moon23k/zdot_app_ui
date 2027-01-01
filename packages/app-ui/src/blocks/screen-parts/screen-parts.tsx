import { useContext, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import {
  Button,
  ButtonGhost,
  type ButtonSize,
  type ButtonVariant,
} from '../../components/button/button';
import type {
  NoticeReason,
  ReasonNotice,
} from '../../components/notice-row/notice-row';
import { Text } from '../../components/text/text';
import { SplitActions } from '../../internal/split-actions';
import { AlertGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { useSwitch } from '../../internal/motion';
import { OverlayShown } from '../../internal/overlay';
import { PressableBase } from '../../internal/pressable-base';
import { useScrollState } from '../../internal/scroll-signal';
import { SectionHead } from '../../internal/section-head';
import { VisibleStack } from '../../internal/edge';
import { apart } from '../../theme/rhythm';
import {
  BleedContext,
  LiftContext,
  ROOT_SECTION,
  SectionContext,
  LeadContext,
  StackGapContext,
  useGroupLead,
  useLeadInset,
  useScreenSurface,
  useSectionSlots,
  useSurface,
} from '../../internal/surface';
import { useTheme } from '../../theme/theme-provider';
import { gradientStyle, makeStyles } from '../../utils/styles';
import { withAlpha } from '../../utils/color';

export type TemplateAction = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  done?: boolean;
  onBlocked?: () => void;
  quiet?: boolean;
  cost?: number | null;
  was?: number | null;
};

export type { NoticeReason };

export type TemplateNotice = ReasonNotice;

const useStyles = makeStyles((t) => ({
  bar: {
    flexDirection: 'row',
    gap: t.layout.itemGap,
    paddingHorizontal: t.layout.screenX,
    paddingTop: t.layout.footerTop,
    backgroundColor: t.colors.background,
  },
  inSheet: { paddingHorizontal: 0 },
  wrap: { flexWrap: 'wrap' },
  summary: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    marginBottom: t.space[1],
  },
  summaryText: { flex: 1, minWidth: 0 },
  veil: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -t.space[6],
    height: t.space[6],
  },
  actions: { flex: 1 },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.space[2],
    marginHorizontal: t.layout.screenX,
    paddingVertical: t.space[3],
  },
  noticeText: { flex: 1 },
  section: { paddingBottom: t.space[2] },
  sectionHead: {
    paddingTop: t.space[4],
    paddingBottom: t.space[2],
    paddingHorizontal: t.layout.screenX,
  },
  plainHead: {
    zIndex: 1,
    paddingBottom: apart(t, t.layout.visible.part, 'label'),
    paddingHorizontal: t.layout.screenX,
  },
  inset: { paddingHorizontal: t.layout.screenX },
  face: {
    position: 'absolute',
    top: -t.layout.screenX,
    bottom: -t.layout.screenX,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.background,
    boxShadow: t.shadow.softUp,
  },
  stackSection: { paddingBottom: t.layout.groupGap },
  stack: { gap: t.layout.groupGap },
  stacked: { gap: 0 },
  card: {
    marginTop: t.space[2],
    paddingBottom: t.space[2],
    overflow: 'hidden',
    backgroundColor: t.colors.background,
  },
  cardHead: {
    paddingHorizontal: t.layout.screenX,
    paddingTop: t.space[5],
    paddingBottom: t.space[1],
  },
  headerIcon: {
    width: t.minTouchSize,
    height: t.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mirror: { transform: [{ scaleX: -1 }] },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: t.space[2],
  },
  dot: {
    width: t.space[2],
    height: t.space[2],
    borderRadius: t.radius.full,
    backgroundColor: t.colors.input,
  },
  dotOn: { width: t.space[5], backgroundColor: t.colors.primary },
}));

export function HeaderIconButton({
  icon,
  label,
  onPress,
  color,
  mirror = false,
}: {
  icon: IconSlot;
  label: string;
  onPress: () => void;
  color?: string;
  mirror?: boolean;
}) {
  const t = useTheme();
  const s = useStyles();
  const glyph = renderIcon(icon, {
    color: color ?? t.icon.strong,
    size: t.iconSize.lg,
  });
  return (
    <PressableBase
      accessibilityLabel={label}
      onPress={onPress}
      style={s.headerIcon}
    >
      {mirror ? <View style={s.mirror}>{glyph}</View> : glyph}
    </PressableBase>
  );
}

export function PageDots({
  keys,
  index,
  style,
}: {
  keys: readonly string[];
  index: number;
  style?: StyleProp<ViewStyle>;
}) {
  const s = useStyles();
  return (
    <View style={[s.dots, style]}>
      {keys.map((key, i) => (
        <View key={key} style={[s.dot, i === index && s.dotOn]} />
      ))}
    </View>
  );
}

export function ActionButton({
  action,
  variant,
  size = 'lg',
  style,
}: {
  action: TemplateAction;
  variant?: ButtonVariant;
  size?: ButtonSize;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Button
      size={size}
      variant={variant ?? (action.quiet ? 'secondary' : 'primary')}
      style={style}
      onPress={action.onPress}
      disabled={action.disabled}
      loading={action.loading}
      done={action.done}
      onBlocked={action.onBlocked}
      cost={action.cost}
      was={action.was}
    >
      {action.label}
    </Button>
  );
}

export function MoreFade({
  always = false,
  style,
}: {
  always?: boolean;
  style: StyleProp<ViewStyle>;
}) {
  const { measured, more } = useScrollState();
  const on = useSwitch(always || !measured || more);
  const fade = useAnimatedStyle(() => ({ opacity: on.value }));
  return (
    <Animated.View
      testID="more-fade"
      pointerEvents="none"
      style={[style, fade]}
    />
  );
}

export type BottomBarSummary = { from: string; to?: string; value?: string };

export type BottomBarProps = {
  primaryAction: TemplateAction;
  secondaryAction?: TemplateAction;
  summary?: BottomBarSummary;
  bottomInset?: number;
};

export function BottomBar({
  primaryAction,
  secondaryAction,
  summary,
  bottomInset = 0,
}: BottomBarProps) {
  const t = useTheme();
  const s = useStyles();
  const sheet = useContext(OverlayShown) !== null;
  const plain = useSurface() === 'plain';
  const fill = t.colors.background;
  return (
    <View
      testID="bottom-bar"
      style={[
        s.bar,
        sheet && s.inSheet,
        summary && s.wrap,
        { paddingBottom: t.layout.footerBottom + bottomInset },
      ]}
    >
      {plain && !sheet ? (
        <MoreFade
          style={[
            s.veil,
            gradientStyle(
              `linear-gradient(180deg, ${withAlpha(fill, 0)}, ${fill})`
            ),
          ]}
        />
      ) : null}
      {summary ? (
        <View style={s.summary}>
          <Text
            variant="body"
            tone="title"
            numberOfLines={1}
            style={s.summaryText}
          >
            {summary.from}
            {summary.to ? (
              <>
                <Text variant="body" tone="muted">
                  {' → '}
                </Text>
                {summary.to}
              </>
            ) : null}
          </Text>
          {summary.value ? (
            <Text variant="label" tone="muted">
              {summary.value}
            </Text>
          ) : null}
        </View>
      ) : null}
      <SplitActions
        ghost={ButtonGhost}
        primaryAction={primaryAction}
        secondaryAction={secondaryAction}
        render={(action, second) => (
          <ActionButton
            action={action}
            variant={second ? 'secondary' : undefined}
          />
        )}
        style={s.actions}
      />
    </View>
  );
}

export function Notice({ notice }: { notice: TemplateNotice }) {
  const t = useTheme();
  const s = useStyles();
  const danger = notice.reason === 'error';
  return (
    <View accessibilityRole={danger ? 'alert' : undefined} style={s.notice}>
      <AlertGlyph
        color={danger ? t.icon.danger : t.icon.default}
        size={t.iconSize.md}
      />
      <Text
        variant="label"
        tone={danger ? 'danger' : 'default'}
        style={s.noticeText}
      >
        {notice.text}
      </Text>
    </View>
  );
}

export function ListSection({
  title,
  count,
  action,
  inset = true,
  card,
  stack,
  children,
}: {
  title?: string;
  count?: number | string;
  action?: ReactNode;
  inset?: boolean;
  card?: boolean;
  stack?: boolean;
  children: ReactNode;
}) {
  const t = useTheme();
  const s = useStyles();
  const bleed = useContext(BleedContext);
  const lift = useContext(LiftContext);
  const plain = useSurface() === 'plain';
  const screen = useScreenSurface();
  const stacking = stack ?? (inset && !plain && screen === 'card');
  const titled = !!title || !!card;
  const { stacked, nodes } = useSectionSlots(titled || plain ? null : children);
  const group = useGroupLead(plain);
  useLeadInset(card ? t.space[2] : t.space[4], !plain && titled);
  const head = title ? (
    <SectionHead
      title={title}
      count={count}
      aside={action}
      style={plain ? s.plainHead : card ? s.cardHead : s.sectionHead}
    />
  ) : null;
  if (plain) {
    const lifted = !!title && lift;
    const side = Math.max(t.layout.screenX - bleed, 0);
    const within = lifted ? 0 : bleed;
    return (
      <LeadContext.Provider value={null}>
        <View
          style={[
            { marginTop: title ? apart(t, group, 'label') : group },
            lifted && { paddingHorizontal: side },
          ]}
        >
          {lifted ? (
            <View
              pointerEvents="none"
              style={[s.face, { left: side, right: side }]}
            />
          ) : null}
          {head}
          <SectionContext.Provider value={title ? null : ROOT_SECTION}>
            <BleedContext.Provider
              value={inset ? within + t.layout.screenX : within}
            >
              <StackGapContext.Provider value={0}>
                <VisibleStack groups={!title} style={inset && s.inset}>
                  {children}
                </VisibleStack>
              </StackGapContext.Provider>
            </BleedContext.Provider>
          </SectionContext.Provider>
        </View>
      </LeadContext.Provider>
    );
  }
  if (card) {
    return (
      <LeadContext.Provider value={null}>
        <View style={s.card}>
          {head}
          <SectionContext.Provider value={null}>
            {children}
          </SectionContext.Provider>
        </View>
      </LeadContext.Provider>
    );
  }
  const body = titled ? (
    <SectionContext.Provider value={null}>{children}</SectionContext.Provider>
  ) : (
    nodes
  );
  return (
    <LeadContext.Provider value={null}>
      <View style={[s.section, stack && s.stackSection]}>
        {head}
        <BleedContext.Provider value={inset ? bleed + t.layout.screenX : bleed}>
          <StackGapContext.Provider
            value={stacking && !stacked ? t.layout.groupGap : 0}
          >
            {inset || stacking ? (
              <View
                style={[
                  inset && s.inset,
                  stacking && s.stack,
                  stacked && s.stacked,
                ]}
              >
                {body}
              </View>
            ) : (
              body
            )}
          </StackGapContext.Provider>
        </BleedContext.Provider>
      </View>
    </LeadContext.Provider>
  );
}
