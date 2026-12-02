import { View, type StyleProp, type ViewStyle } from 'react-native';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type WizardStepsProps = {
  steps: readonly string[];
  current: number;
  labeled?: boolean;
  onStepPress?: (index: number) => void;
  style?: StyleProp<ViewStyle>;
};

const RULE = 3;

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[2] },
  bar: { flexDirection: 'row', gap: t.space[1] },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.muted,
  },
  done: { backgroundColor: t.colors.primary },
  tabs: { flexDirection: 'row', gap: t.space[1] + t.space[1] / 2 },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingTop: t.space[2] + 1,
    borderTopWidth: RULE,
    borderTopColor: t.colors.line,
  },
  tabOn: { borderTopColor: t.colors.primary },
}));

export function WizardSteps({
  steps,
  current,
  labeled = false,
  onStepPress,
  style,
}: WizardStepsProps) {
  const t = useTheme();
  const s = useStyles();
  const index = Math.min(Math.max(current, 0), steps.length - 1);
  const a11y = {
    accessible: true,
    accessibilityRole: 'progressbar' as const,
    accessibilityLabel: `${steps.length}단계 중 ${index + 1}단계, ${steps[index] ?? ''}`,
    accessibilityValue: { min: 1, max: steps.length, now: index + 1 },
  };
  if (labeled) {
    const label = (step: string, i: number) => (
      <Text
        numberOfLines={1}
        variant="eyebrow"
        weight="regular"
        tone={i === index ? 'primary' : i < index ? 'muted' : 'disabled'}
      >
        {step}
      </Text>
    );
    if (onStepPress) {
      return (
        <View style={[s.tabs, style]}>
          {steps.map((step, i) => (
            <PressableBase
              key={step}
              accessibilityRole="button"
              accessibilityLabel={`${steps.length}단계 중 ${i + 1}단계, ${step}`}
              accessibilityState={{ selected: i === index }}
              feedback="none"
              hitSlop={{ top: t.space[2], bottom: t.space[2] }}
              onPress={i === index ? undefined : () => onStepPress(i)}
              style={[s.tab, i <= index && s.tabOn]}
            >
              {label(step, i)}
            </PressableBase>
          ))}
        </View>
      );
    }
    return (
      <View style={[s.tabs, style]} {...a11y}>
        {steps.map((step, i) => (
          <View key={step} style={[s.tab, i <= index && s.tabOn]}>
            {label(step, i)}
          </View>
        ))}
      </View>
    );
  }
  return (
    <View style={[s.root, style]} {...a11y}>
      <View style={s.bar}>
        {steps.map((step, i) => (
          <View key={step} style={[s.segment, i <= index && s.done]} />
        ))}
      </View>
      <Text variant="caption" tone="muted">
        {index + 1}/{steps.length} ·{' '}
        <Text variant="caption" tone="title" weight="medium">
          {steps[index]}
        </Text>
      </Text>
    </View>
  );
}
