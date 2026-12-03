import { useContext, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import {
  Button,
  type ButtonSize,
  type ButtonVariant,
} from '../components/button/button';
import { Text } from '../components/text/text';
import { AlertGlyph } from '../internal/glyphs';
import { renderIcon, type IconSlot } from '../internal/icon';
import { PressableBase } from '../internal/pressable-base';
import { SectionHead } from '../internal/section-head';
import {
  BleedContext,
  SectionContext,
  useSectionMark,
  useSectionSlots,
  useSurface,
} from '../internal/surface';
import { useTheme } from '../theme/theme-provider';
import { gradientStyle, makeStyles } from '../utils/styles';
import { withAlpha } from '../utils/color';

export type TemplateAction = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  done?: boolean;
  onBlocked?: () => void;
  icon?: IconSlot;
  outline?: boolean;
  beside?: boolean;
  quiet?: boolean;
  cost?: number | null;
  was?: number | null;
};

export type NoticeReason = 'error' | 'money' | 'irreversible' | 'legal';

export type TemplateNotice = { reason: NoticeReason; text: string };

const useStyles = makeStyles((t) => ({
  bar: {
    gap: t.layout.itemGap,
    paddingHorizontal: t.layout.screenX,
    paddingTop: t.layout.footerTop,
    backgroundColor: t.colors.background,
  },
  plainBar: { backgroundColor: t.colors.surface },
  veil: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -t.space[5],
    height: t.space[5],
  },
  pair: { flexDirection: 'row' },
  half: { flex: 1 },
  quiet: { backgroundColor: t.colors.tile },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.space[2],
    marginHorizontal: t.layout.screenX,
    paddingVertical: t.space[3],
    paddingHorizontal: t.space[4],
    borderRadius: t.radius.md,
    backgroundColor: t.colors.muted,
  },
  noticeText: { flex: 1 },
  section: { paddingBottom: t.space[2] },
  sectionHead: {
    paddingTop: t.space[4],
    paddingBottom: t.space[2],
    paddingHorizontal: t.layout.screenX,
  },
  plainHead: {
    paddingTop: t.space[5],
    paddingBottom: t.space[1] + t.space[1] / 2,
    paddingHorizontal: t.layout.screenX,
  },
  band: { height: t.layout.groupGap, backgroundColor: t.colors.background },
  inset: { paddingHorizontal: t.layout.screenX },
  stackSection: { paddingBottom: t.layout.groupGap },
  stack: { gap: t.layout.groupGap },
  stacked: { gap: 0 },
  card: {
    marginTop: t.space[2],
    paddingBottom: t.space[2],
    overflow: 'hidden',
    backgroundColor: t.colors.surface,
  },
  flatCard: { paddingBottom: t.space[2], backgroundColor: t.colors.surface },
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
  size,
  color,
  mirror = false,
}: {
  icon: IconSlot;
  label: string;
  onPress: () => void;
  size?: number;
  color?: string;
  mirror?: boolean;
}) {
  const t = useTheme();
  const s = useStyles();
  const glyph = renderIcon(icon, {
    color: color ?? t.icon.strong,
    size: size ?? t.iconSize.md,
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
      icon={action.icon}
    >
      {action.label}
    </Button>
  );
}

export function BottomBar({
  primaryAction,
  secondaryAction,
  bottomInset = 0,
  split = false,
}: {
  primaryAction: TemplateAction;
  secondaryAction?: TemplateAction;
  bottomInset?: number;
  split?: boolean;
}) {
  const t = useTheme();
  const s = useStyles();
  const plain = useSurface() === 'plain';
  const fill = plain ? t.colors.surface : t.colors.background;
  const veil = plain ? (
    <View
      pointerEvents="none"
      style={[
        s.veil,
        gradientStyle(
          `linear-gradient(180deg, ${withAlpha(fill, 0)}, ${fill})`
        ),
      ]}
    />
  ) : null;
  const bar = [
    s.bar,
    plain && s.plainBar,
    { paddingBottom: t.layout.footerBottom + bottomInset },
  ];
  if (split || secondaryAction?.outline || secondaryAction?.beside) {
    return (
      <View style={[bar, s.pair]}>
        {veil}
        {secondaryAction ? (
          <View style={s.half}>
            <ActionButton
              action={secondaryAction}
              variant="secondary"
              style={s.quiet}
            />
          </View>
        ) : null}
        <View style={s.half}>
          <ActionButton action={primaryAction} />
        </View>
      </View>
    );
  }
  return (
    <View style={bar}>
      {veil}
      <ActionButton action={primaryAction} />
      {secondaryAction ? (
        <ActionButton action={secondaryAction} variant="ghost" size="md" />
      ) : null}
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
  inset,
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
  const plain = useSurface() === 'plain';
  const titled = !!title || !!card;
  const band = useSectionMark(titled);
  const { stacked, nodes } = useSectionSlots(titled ? null : children);
  const head = title ? (
    <SectionHead
      title={title}
      count={count}
      aside={action}
      style={card ? s.cardHead : plain ? s.plainHead : s.sectionHead}
    />
  ) : null;
  const edge = band ? (
    <View style={[s.band, { marginHorizontal: -bleed }]} />
  ) : null;
  if (card) {
    return (
      <View
        style={[
          plain ? s.flatCard : s.card,
          plain && { marginHorizontal: -bleed },
        ]}
      >
        {edge}
        {head}
        <SectionContext.Provider value={null}>
          {children}
        </SectionContext.Provider>
      </View>
    );
  }
  const body = titled ? (
    <SectionContext.Provider value={null}>{children}</SectionContext.Provider>
  ) : (
    nodes
  );
  return (
    <View style={[s.section, stack && s.stackSection]}>
      {edge}
      {head}
      <BleedContext.Provider value={inset ? bleed + t.layout.screenX : bleed}>
        {inset || stack ? (
          <View
            style={[inset && s.inset, stack && s.stack, stacked && s.stacked]}
          >
            {body}
          </View>
        ) : (
          body
        )}
      </BleedContext.Provider>
    </View>
  );
}
