import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '../components/text/text';
import { CheckGlyph, ChevronGlyph } from '../internal/glyphs';
import { PressableBase } from '../internal/pressable-base';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import { ProgressRing } from './progress-ring';

export type ProgressCapsuleStep = {
  key: string;
  label: string;
  value: number;
};

export type ProgressCapsuleProps = {
  value: number;
  steps: readonly ProgressCapsuleStep[];
  done?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const RING = 40;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: t.controlSize.lg + t.space[2],
    paddingLeft: t.space[3],
    paddingRight: t.space[4],
    borderRadius: t.radius.full,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.lift,
  },
  ring: {
    width: RING,
    height: RING,
    alignItems: 'center',
    justifyContent: 'center',
  },
  figure: { position: 'absolute', fontVariant: ['tabular-nums'] },
  check: {
    width: RING,
    height: RING,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.primary,
  },
  steps: { flex: 1, flexDirection: 'row', gap: t.space[2] },
  step: { flex: 1, gap: t.space[1] },
  track: {
    height: t.space[1] - 1,
    borderRadius: t.radius.full,
    overflow: 'hidden',
    backgroundColor: t.colors.border,
  },
  fill: {
    height: '100%',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primary,
  },
}));

export function ProgressCapsule({
  value,
  steps,
  done,
  onPress,
  accessibilityLabel,
  style,
}: ProgressCapsuleProps) {
  const t = useTheme();
  const s = useStyles();
  const percent = Math.round(clamp(value) * 100);
  const label = accessibilityLabel ?? `${percent}%`;
  const body = (
    <>
      {done ? (
        <View style={s.check}>
          <CheckGlyph color={t.colors.primaryForeground} size={t.iconSize.md} />
        </View>
      ) : (
        <View style={s.ring}>
          <ProgressRing value={clamp(value)} size={RING} />
          <Text variant="caption" weight="semibold" style={s.figure}>
            {String(percent)}
          </Text>
        </View>
      )}
      <View style={s.steps}>
        {steps.map((step) => {
          const ratio = clamp(step.value);
          return (
            <View key={step.key} style={s.step}>
              <View style={s.track}>
                <View style={[s.fill, { width: `${ratio * 100}%` }]} />
              </View>
              <Text
                variant="caption"
                numberOfLines={1}
                style={{
                  color: ratio > 0 ? t.colors.title : t.colors.faint,
                }}
              >
                {step.label}
              </Text>
            </View>
          );
        })}
      </View>
      {done ? (
        <ChevronGlyph color={t.colors.primary} size={t.iconSize.md} />
      ) : null}
    </>
  );
  if (onPress) {
    return (
      <PressableBase
        onPress={onPress}
        accessibilityLabel={label}
        feedback="small"
        style={[s.root, style]}
      >
        {body}
      </PressableBase>
    );
  }
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={[s.root, style]}
    >
      {body}
    </View>
  );
}
