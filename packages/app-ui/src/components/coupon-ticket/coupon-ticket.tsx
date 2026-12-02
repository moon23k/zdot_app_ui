import {
  Text as RNText,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { CopyGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type CouponTicketProps = {
  value: string;
  unit?: string;
  kind: string;
  title: string;
  condition?: string;
  code?: string;
  onCopyCode?: () => void;
  used?: number;
  issued?: number;
  usageLabel?: string;
  ended?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

const STUB = 104;
const NOTCH = 14;
const RADIUS = 18;
const DASH = 4;
const DASH_GAP = 3;
const DASHES = 40;
const DASH_WIDTH = 1.5;
const VALUE_SIZE = 22;
const VALUE_LEADING = 28;
const VALUE_TRACKING = -0.4;
const STUB_Y = 16;
const STUB_X = 6;
const BODY_Y = 14;
const CODE_HEIGHT = 24;
const CODE_TRACKING = 0.3;
const COPY = 13;
const BAR = 5;
const BAR_TOP = 10;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    overflow: 'hidden',
    borderRadius: RADIUS,
    backgroundColor: t.colors.surface,
  },
  stub: {
    width: STUB,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: STUB_Y,
    paddingHorizontal: STUB_X,
  },
  stubOff: { backgroundColor: t.colors.recess },
  value: {
    fontFamily: t.fontFamily,
    fontSize: VALUE_SIZE,
    lineHeight: VALUE_LEADING,
    letterSpacing: VALUE_TRACKING,
    fontWeight: t.weight.medium,
    color: t.colors.title,
  },
  unit: {
    ...t.typography.eyebrow,
    fontFamily: t.fontFamily,
    letterSpacing: 0,
    color: t.colors.title,
  },
  off: { color: t.colors.disabledForeground },
  flat: { letterSpacing: 0 },
  dashes: {
    position: 'absolute',
    top: NOTCH / 2,
    bottom: NOTCH / 2,
    left: STUB - DASH_WIDTH / 2,
    width: DASH_WIDTH,
    overflow: 'hidden',
    gap: DASH_GAP,
  },
  dash: { width: DASH_WIDTH, height: DASH, backgroundColor: t.colors.line },
  notch: {
    position: 'absolute',
    left: STUB - NOTCH / 2,
    width: NOTCH,
    height: NOTCH,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.background,
  },
  body: {
    flex: 1,
    minWidth: 0,
    paddingVertical: BODY_Y,
    paddingHorizontal: t.space[4],
  },
  code: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    height: CODE_HEIGHT,
    marginTop: t.space[2],
    paddingHorizontal: t.space[2] + 2,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.background,
  },
  codeLabel: { letterSpacing: CODE_TRACKING },
  usage: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    marginTop: BAR_TOP,
  },
  track: {
    flex: 1,
    height: BAR,
    overflow: 'hidden',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.recess,
  },
  fill: {
    height: BAR,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primaryEdge,
  },
  fillOff: { backgroundColor: t.colors.arcMuted },
}));

export function CouponTicket({
  value,
  unit,
  kind,
  title,
  condition,
  code,
  onCopyCode,
  used,
  issued,
  usageLabel,
  ended = false,
  onPress,
  style,
}: CouponTicketProps) {
  const t = useTheme();
  const s = useStyles();
  const total = issued ?? 0;
  const count = Math.min(Math.max(0, used ?? 0), total);
  const ratio = total > 0 ? count / total : 0;
  const label = usageLabel ?? `${count}장 사용 · ${total}장 발급`;
  const content = (
    <>
      <View style={[s.stub, ended && s.stubOff]}>
        <RNText
          numberOfLines={1}
          maxFontSizeMultiplier={t.maxFontScale}
          style={[s.value, ended && s.off]}
        >
          {value}
          {unit ? (
            <RNText style={[s.unit, ended && s.off]}>{unit}</RNText>
          ) : null}
        </RNText>
        <Text numberOfLines={1} variant="caption" tone="muted" style={s.flat}>
          {kind}
        </Text>
      </View>
      <View pointerEvents="none" style={s.dashes}>
        {Array.from({ length: DASHES }, (_, i) => (
          <View key={i} style={s.dash} />
        ))}
      </View>
      <View pointerEvents="none" style={[s.notch, { top: -NOTCH / 2 }]} />
      <View pointerEvents="none" style={[s.notch, { bottom: -NOTCH / 2 }]} />
      <View style={s.body}>
        <Text
          numberOfLines={1}
          weight="medium"
          tone={ended ? 'disabled' : 'title'}
        >
          {title}
        </Text>
        {condition ? (
          <Text
            numberOfLines={1}
            variant="eyebrow"
            weight="regular"
            tone="muted"
          >
            {condition}
          </Text>
        ) : null}
        {code ? (
          <PressableBase
            accessibilityRole="button"
            accessibilityLabel={`${code} 복사`}
            touchHeight={CODE_HEIGHT}
            feedback="small"
            onPress={onCopyCode}
            style={s.code}
          >
            <Text variant="caption" tone="muted" style={s.codeLabel}>
              {code}
            </Text>
            {onCopyCode ? (
              <CopyGlyph size={COPY} color={t.icon.default} />
            ) : null}
          </PressableBase>
        ) : null}
        {total > 0 ? (
          <View style={s.usage}>
            <View style={s.track}>
              <View
                style={[
                  s.fill,
                  ended && s.fillOff,
                  { width: `${ratio * 100}%` },
                ]}
              />
            </View>
            <Text variant="eyebrow" weight="regular" tone="muted">
              {label}
            </Text>
          </View>
        ) : null}
      </View>
    </>
  );
  if (!onPress) return <View style={[s.root, style]}>{content}</View>;
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${value}${unit ?? ''} ${kind}`}
      feedback="surface"
      onPress={onPress}
      style={[s.root, style]}
    >
      {content}
    </PressableBase>
  );
}
