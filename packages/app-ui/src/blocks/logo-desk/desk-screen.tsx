import { useRef, type ReactNode } from 'react';
import {
  ActivityIndicator,
  PanResponder,
  ScrollView,
  View,
  type GestureResponderEvent,
} from 'react-native';
import { Text } from '../../components/text/text';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { tintShadow } from '../../utils/color';
import { makeStyles } from '../../utils/styles';
import { DeskGlyph, type DeskIcon } from './desk-icons';
import { DotSurface } from './dot-surface';

export type DeskNav = {
  icon: DeskIcon;
  label: string;
  onPress: () => void;
};

export type DeskScreenProps = {
  topInset?: number;
  bottomInset?: number;
  left?: DeskNav;
  right?: DeskNav;
  footer?: ReactNode;
  scroll?: boolean;
  onPinch?: () => void;
  children?: ReactNode;
};

const PINCH_IN = 0.8;

function spread(e: GestureResponderEvent): number {
  const [a, b] = e.nativeEvent.touches;
  if (!a || !b) return 0;
  return Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
}

function usePinch(onPinch?: () => void) {
  const start = useRef(0);
  const fired = useRef(false);
  const latest = useRef(onPinch);
  latest.current = onPinch;
  return useRef(
    PanResponder.create({
      onStartShouldSetPanResponderCapture: (e) => {
        start.current = spread(e);
        fired.current = false;
        return false;
      },
      onMoveShouldSetPanResponderCapture: (e) =>
        !!latest.current && e.nativeEvent.touches.length === 2,
      onPanResponderGrant: (e) => {
        start.current = spread(e);
        fired.current = false;
      },
      onPanResponderMove: (e) => {
        const now = spread(e);
        if (!start.current) {
          start.current = now;
          return;
        }
        if (!fired.current && now > 0 && now / start.current < PINCH_IN) {
          fired.current = true;
          latest.current?.();
        }
      },
    })
  ).current;
}
const FOOTER = 80;

const useStyles = makeStyles((t) => ({
  nav: {
    height: t.controlSize.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: t.space[1],
    zIndex: 60,
  },
  navButton: {
    width: t.controlSize.sm,
    height: t.controlSize.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1 },
  footer: {
    height: FOOTER,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[5],
    zIndex: 60,
  },
}));

function NavButton({ nav }: { nav?: DeskNav }) {
  const t = useTheme();
  const s = useStyles();
  if (!nav) return <View style={s.navButton} />;
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={nav.label}
      feedback="small"
      onPress={nav.onPress}
      style={s.navButton}
    >
      <DeskGlyph icon={nav.icon} color={t.icon.strong} size={t.iconSize.lg} />
    </PressableBase>
  );
}

export function DeskScreen({
  topInset = 0,
  bottomInset = 0,
  left,
  right,
  footer,
  scroll = false,
  onPinch,
  children,
}: DeskScreenProps) {
  const s = useStyles();
  const pinch = usePinch(onPinch);
  return (
    <DotSurface style={{ paddingTop: topInset, paddingBottom: bottomInset }}>
      <View style={s.nav}>
        <NavButton nav={left} />
        <NavButton nav={right} />
      </View>
      <View style={s.body} {...pinch.panHandlers}>
        {scroll ? <ScrollView>{children}</ScrollView> : children}
      </View>
      {footer ? <View style={s.footer}>{footer}</View> : null}
    </DotSurface>
  );
}

export type DeskButtonProps = {
  kind?: 'quiet' | 'accent' | 'cost';
  icon?: DeskIcon;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

const ACCENT = 60;
const COST_MIN = 116;

const useButtonStyles = makeStyles((t) => ({
  round: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
  },
  cost: {
    alignSelf: 'center',
    height: t.buttonSize.lg,
    minWidth: COST_MIN,
    paddingHorizontal: t.space[6],
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.primary,
  },
}));

export function DeskButton({
  kind = 'quiet',
  icon,
  label,
  onPress,
  disabled = false,
  loading = false,
}: DeskButtonProps) {
  const t = useTheme();
  const s = useButtonStyles();
  const off = disabled || loading;
  const glow = `${t.shadow.float}, ${tintShadow(t.shadow.tint, t.colors.primary)}`;
  if (kind === 'cost') {
    return (
      <PressableBase
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: off, busy: loading }}
        disabled={off}
        feedback="small"
        onPress={onPress}
        style={[
          s.cost,
          { boxShadow: off ? t.shadow.float : glow },
          off && { backgroundColor: t.colors.disabledSurface },
        ]}
      >
        {loading ? (
          <ActivityIndicator color={t.colors.primaryForeground} />
        ) : (
          <Text variant="bodyLg" tone={off ? 'muted' : 'onPrimary'}>
            {label}
          </Text>
        )}
      </PressableBase>
    );
  }
  const accent = kind === 'accent' && !off;
  const size = kind === 'accent' ? ACCENT : t.buttonSize.lg;
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: off, busy: loading }}
      disabled={off}
      feedback="small"
      onPress={onPress}
      style={[
        s.round,
        {
          width: size,
          height: size,
          backgroundColor: accent ? t.colors.primary : t.colors.surface,
          boxShadow: accent ? glow : t.shadow.float,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={accent ? t.colors.primaryForeground : t.colors.primary}
        />
      ) : icon ? (
        <DeskGlyph
          icon={icon}
          color={
            accent ? t.icon.onAccent : off ? t.icon.disabled : t.icon.strong
          }
          size={t.iconSize.lg}
        />
      ) : null}
    </PressableBase>
  );
}

const useSheetStyles = makeStyles((t) => ({
  body: {
    gap: t.space[6],
    paddingTop: t.space[6],
    paddingBottom: t.space[4],
  },
}));

export function DeskSheetBody({ children }: { children: ReactNode }) {
  const s = useSheetStyles();
  return <View style={s.body}>{children}</View>;
}
