import type { ReactNode } from 'react';
import {
  Text as RNText,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Text } from '../../components/text/text';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Won } from '../../components/text/figures';
import { Card } from '../internal/card';

export type StatCardProps = {
  label: string;
  meta?: string;
  value: string;
  change?: number | null;
  chart?: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: t.space[3] },
  body: { flex: 1, gap: t.space[1] },
  head: { flexDirection: 'row', justifyContent: 'space-between' },
  value: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: t.space[2],
  },
  down: {
    ...t.typography.body,
    fontFamily: t.fontFamily,
    color: t.colors.info,
  },
}));

export function StatCard({
  label,
  meta,
  value,
  change,
  chart,
  onPress,
  style,
}: StatCardProps) {
  const t = useTheme();
  const s = useStyles();
  const hasChange =
    change !== undefined && change !== null && Number.isFinite(change);
  const flat = hasChange && Math.abs(change) < 0.05;
  const up = hasChange && change > 0;
  const rate = hasChange ? `${Math.abs(change).toFixed(1)}%` : '';
  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${label} ${value}${
        hasChange && !flat ? ` ${rate} ${up ? '증가' : '감소'}` : ''
      }`}
      style={style}
    >
      {meta ? (
        <View style={s.head}>
          <Text tone="muted">{label}</Text>
          <Text tone="muted">{meta}</Text>
        </View>
      ) : null}
      <View style={s.row}>
        <View style={s.body}>
          {meta ? null : <Text tone="muted">{label}</Text>}
          <View style={s.value}>
            <Text variant="title">
              <Won>{value}</Won>
            </Text>
            {hasChange && !flat && !up ? (
              <RNText maxFontSizeMultiplier={t.maxFontScale} style={s.down}>
                {`▼ ${rate}`}
              </RNText>
            ) : hasChange ? (
              <Text tone={flat ? 'muted' : 'danger'}>
                {flat ? '변동 없음' : `▲ ${rate}`}
              </Text>
            ) : null}
          </View>
        </View>
        {chart}
      </View>
    </Card>
  );
}
