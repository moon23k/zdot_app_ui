import { View, type StyleProp, type ViewStyle } from 'react-native';
import { RollText } from '../../internal/roll-text';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';
import { SkeletonText } from '../skeleton/skeleton';
import { Text } from '../text/text';

export type AmountLine = {
  label: string;
  value: string;
  link?: { label: string; onPress: () => void };
};

export type AmountSummaryProps = {
  label: string;
  value: string;
  lines?: readonly AmountLine[];
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type AmountSummaryLoadingProps = {
  loading: true;
  label: string;
  lines?: readonly { label: string; link?: { label: string } }[];
  style?: StyleProp<ViewStyle>;
};

const UNDER = 1;

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[3] },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[3],
  },
  value: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.title.fontSize,
    letterSpacing: t.typography.title.letterSpacing,
    lineHeight: t.typography.title.lineHeight,
    fontWeight: t.weight.medium,
    color: t.colors.title,
  },
  lines: { gap: t.space[2] },
  lineHead: { flexDirection: 'row', alignItems: 'center', gap: t.space[2] },
  link: {
    paddingBottom: UNDER,
    borderBottomWidth: 1,
    borderBottomColor: t.colors.input,
  },
  total: {
    paddingTop: t.space[3],
    borderTopWidth: 1,
    borderTopColor: t.colors.muted,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: t.space[3],
  },
  lineValue: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.label.fontSize,
    letterSpacing: t.typography.label.letterSpacing,
    lineHeight: t.typography.label.lineHeight,
    color: t.colors.foreground,
  },
}));

export function AmountSummary(
  props: AmountSummaryProps | AmountSummaryLoadingProps
) {
  if (props.loading) return <AmountSummaryLoading {...props} />;
  return <AmountSummaryView {...props} />;
}

function AmountSummaryLoading({
  label,
  lines = [],
  style,
}: AmountSummaryLoadingProps) {
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      {lines.length ? (
        <View style={s.lines}>
          {lines.map((line) => (
            <View key={line.label} style={s.line}>
              <View style={s.lineHead}>
                <Text variant="label" tone="muted">
                  {line.label}
                </Text>
                {line.link ? (
                  <View style={s.link}>
                    <Text variant="label" tone="muted">
                      {line.link.label}
                    </Text>
                  </View>
                ) : null}
              </View>
              <SkeletonText variant="label" span="short" />
            </View>
          ))}
        </View>
      ) : null}
      <View style={[s.head, lines.length > 0 && s.total]}>
        <Text tone="title" weight="medium">
          {label}
        </Text>
        <SkeletonText variant="title" span="short" />
      </View>
    </View>
  );
}

function AmountSummaryView({
  label,
  value,
  lines = [],
  style,
}: AmountSummaryProps) {
  const s = useStyles();
  const head = (
    <View
      style={[s.head, lines.length > 0 && s.total]}
      accessible
      accessibilityLabel={`${label} ${value}`}
    >
      <Text tone="title" weight="medium">
        {label}
      </Text>
      <RollText style={s.value} money>
        {value}
      </RollText>
    </View>
  );
  return (
    <View style={[s.root, style]}>
      {lines.length ? (
        <View style={s.lines}>
          {lines.map((line) => (
            <View key={line.label} style={s.line}>
              <View style={s.lineHead}>
                <Text variant="label" tone="muted">
                  {line.label}
                </Text>
                {line.link ? (
                  <PressableBase
                    accessibilityRole="button"
                    accessibilityLabel={line.link.label}
                    onPress={line.link.onPress}
                  >
                    <View style={s.link}>
                      <Text variant="label" tone="muted">
                        {line.link.label}
                      </Text>
                    </View>
                  </PressableBase>
                ) : null}
              </View>
              <RollText style={s.lineValue} flash money>
                {line.value}
              </RollText>
            </View>
          ))}
        </View>
      ) : null}
      {head}
    </View>
  );
}
