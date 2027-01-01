import { useRef, type ComponentRef, type ReactNode } from 'react';
import {
  Image,
  type ImageSourcePropType,
  KeyboardAvoidingView,
  ScrollView,
  type ScrollViewProps,
  View,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Button, ButtonGhost } from '../../components/button/button';
import { Text } from '../../components/text/text';
import { SplitActions } from '../../internal/split-actions';
import { useBackdrop, useBackdropColor } from '../../internal/backdrop';
import { ChevronGlyph } from '../../internal/glyphs';
import { useScrollReport } from '../../internal/scroll-signal';
import { useReducedMotion } from '../../internal/use-reduced-motion';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { gradientStyle, makeStyles } from '../../utils/styles';
import {
  HeaderIconButton,
  MoreFade,
  Notice,
  type TemplateNotice,
} from '../screen-parts/screen-parts';

export type StepAction = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

export type StepChosen = {
  label: string;
  uri?: string | null;
  source?: ImageSourcePropType;
};

export type StepScreenProps = {
  top?: ReactNode;
  title?: string;
  total?: number;
  current?: number;
  onBack?: () => void;
  backLabel?: string;
  primaryAction?: StepAction;
  floatingAction?: boolean;
  chosen?: StepChosen | null;
  compact?: boolean;
  fill?: boolean;
  secondaryAction?: StepAction;
  actions?: ReactNode;
  notice?: TemplateNotice;
  bottomInset?: number;
  children?: ReactNode;
};

const DOCK = 68;
const DOCK_GO = 112;
const DOCK_RADIUS = 14;
const DOCK_THUMB = 44;
const THUMB_INSET = '14%';
const THUMB_PHOTO = '72%';

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  main: { flex: 1 },
  header: {
    height: t.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: t.space[1],
  },
  count: {
    marginLeft: 'auto',
    paddingRight: t.layout.screenX - t.space[1],
  },
  body: {
    gap: t.layout.titleGap,
    paddingTop: t.layout.screenTop,
    paddingHorizontal: t.layout.screenX,
    paddingBottom: t.layout.footerBottom,
  },
  compact: { gap: t.space[4], paddingTop: t.space[3] },
  fill: {
    flex: 1,
    paddingTop: t.space[2],
    paddingHorizontal: t.layout.screenX,
    paddingBottom: t.space[1],
  },
  fillTitled: { gap: t.layout.titleGap, paddingTop: t.layout.screenTop },
  footer: {
    gap: t.layout.itemGap,
    paddingHorizontal: t.layout.screenX,
    paddingTop: t.layout.footerTop,
    backgroundColor: t.colors.background,
  },
  clear: { backgroundColor: 'transparent' },
  floating: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  wide: { alignItems: 'stretch' },
  docked: { paddingHorizontal: t.space[3] },
  veil: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  pair: { alignSelf: 'stretch' },
  pill: { borderRadius: t.controlSize.lg / 2 },
  alone: { paddingHorizontal: t.space[10] },
  raised: { boxShadow: t.shadow.md },
  backing: {
    borderRadius: t.controlSize.lg / 2,
    backgroundColor: t.colors.background,
  },
  plain: {
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.background,
  },
  dock: {
    height: DOCK,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingLeft: t.space[3],
    paddingRight: t.space[2],
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.raised,
    boxShadow: t.shadow.lift,
  },
  thumb: {
    width: DOCK_THUMB,
    height: DOCK_THUMB,
    borderRadius: DOCK_RADIUS,
    backgroundColor: t.colors.recess,
  },
  thumbPhoto: {
    position: 'absolute',
    left: THUMB_INSET,
    top: THUMB_INSET,
    width: THUMB_PHOTO,
    height: THUMB_PHOTO,
  },
  chosen: { flex: 1 },
  go: { width: DOCK_GO, borderRadius: DOCK_RADIUS },
}));

function Dock({ chosen, action }: { chosen: StepChosen; action: StepAction }) {
  const t = useTheme();
  const s = useStyles();
  const reduced = useReducedMotion();
  const photo = chosen.uri ? { uri: chosen.uri } : chosen.source;
  return (
    <Animated.View
      entering={reduced ? undefined : FadeIn.duration(t.motion.duration.base)}
      style={s.dock}
    >
      <View style={s.thumb}>
        {photo ? (
          <Image source={photo} style={s.thumbPhoto} resizeMode="contain" />
        ) : null}
      </View>
      <Text
        numberOfLines={1}
        variant="callout"
        weight="medium"
        tone="title"
        style={s.chosen}
      >
        {chosen.label}
      </Text>
      <Button
        size="lg"
        onPress={action.onPress}
        disabled={action.disabled}
        loading={action.loading}
        style={s.go}
      >
        {action.label}
      </Button>
    </Animated.View>
  );
}

function StepScroll(props: ScrollViewProps) {
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const { scrollProps } = useScrollReport(scroller);
  return <ScrollView ref={scroller} {...props} {...scrollProps} />;
}

export function StepScreen({
  top,
  title,
  total,
  current = 0,
  onBack,
  backLabel = '뒤로',
  primaryAction,
  floatingAction = false,
  chosen,
  compact = false,
  fill = false,
  secondaryAction,
  actions,
  notice,
  bottomInset = 0,
  children,
}: StepScreenProps) {
  const t = useTheme();
  const s = useStyles();
  const step = total ? Math.min(total, Math.max(1, current + 1)) : 0;
  const footerBottom = t.layout.footerBottom + bottomInset;
  const docked = floatingAction && chosen !== undefined;
  const dock = docked && chosen && primaryAction ? chosen : null;
  const dockBottom = t.space[5] + bottomInset;
  const control = dock ? DOCK : t.controlSize.lg;
  const below = dock ? dockBottom : footerBottom;
  const veil = below + control + t.space[16];
  const solid = Math.round(((veil - below - control / 2) / veil) * 100);
  const desk = useBackdrop() === 'desk';
  const bg = useBackdropColor();
  const paired = !!primaryAction && !!secondaryAction && !dock;
  const primary = (action: StepAction) => (
    <View
      style={
        docked
          ? [s.plain, { backgroundColor: bg }]
          : floatingAction
            ? [s.backing, { backgroundColor: bg }]
            : undefined
      }
    >
      <Button
        size="lg"
        onPress={action.onPress}
        disabled={action.disabled}
        loading={action.loading}
        style={
          floatingAction && !docked
            ? [s.pill, !paired && s.alone, !action.disabled && s.raised]
            : undefined
        }
      >
        {action.label}
      </Button>
    </View>
  );
  const secondary = (action: StepAction) => (
    <Button
      size={paired ? 'lg' : 'md'}
      variant="secondary"
      onPress={action.onPress}
      disabled={action.disabled}
      loading={action.loading}
    >
      {action.label}
    </Button>
  );
  const content = (
    <>
      {top}
      {title ? (
        <Text accessibilityRole="header" variant="screenTitle">
          {title}
        </Text>
      ) : null}
      {children}
    </>
  );
  return (
    <KeyboardAvoidingView behavior="padding" style={[s.root, desk && s.clear]}>
      {onBack || total ? (
        <View style={s.header}>
          {onBack ? (
            <HeaderIconButton
              icon={ChevronGlyph}
              label={backLabel}
              onPress={onBack}
              mirror
            />
          ) : null}
          {total ? (
            <View
              accessible
              accessibilityRole="progressbar"
              accessibilityLabel={`${total}단계 중 ${step}단계`}
              accessibilityValue={{ min: 1, max: total, now: step }}
              style={s.count}
            >
              <Text weight="medium" tone="disabled">
                <Text weight="medium" tone="title">
                  {step}
                </Text>
                {` / ${total}`}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
      <View style={s.main}>
        {fill ? (
          <View style={[s.fill, title ? s.fillTitled : null]}>{content}</View>
        ) : (
          <StepScroll
            contentContainerStyle={[
              s.body,
              compact && s.compact,
              floatingAction && {
                paddingBottom: dock
                  ? dockBottom + DOCK + t.space[3]
                  : footerBottom + t.layout.footerTop * 2 + t.controlSize.lg,
              },
            ]}
            keyboardShouldPersistTaps="handled"
          >
            {content}
          </StepScroll>
        )}
        {notice ? <Notice notice={notice} /> : null}
        <View
          pointerEvents={floatingAction ? 'box-none' : 'auto'}
          style={[
            s.footer,
            (fill || desk) && s.clear,
            floatingAction && s.floating,
            docked && s.wide,
            dock && s.docked,
            { paddingBottom: below },
          ]}
        >
          {docked ? (
            <MoreFade
              always={fill}
              style={[
                s.veil,
                { height: veil },
                gradientStyle(
                  `linear-gradient(180deg, ${withAlpha(bg, 0)}, ${bg} ${solid}%)`
                ),
              ]}
            />
          ) : null}
          {actions}
          {dock && primaryAction ? (
            <Dock chosen={dock} action={primaryAction} />
          ) : null}
          {paired && primaryAction ? (
            <SplitActions
              ghost={ButtonGhost}
              primaryAction={primaryAction}
              secondaryAction={secondaryAction}
              render={(action, second) =>
                second ? secondary(action) : primary(action)
              }
              style={s.pair}
            />
          ) : (
            <>
              {primaryAction && !dock ? primary(primaryAction) : null}
              {secondaryAction ? secondary(secondaryAction) : null}
            </>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
