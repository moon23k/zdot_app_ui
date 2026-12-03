import { useContext } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { FlushRowContext, useRowEdge } from '../../internal/flush-row';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Switch } from '../switch/switch';
import { Text } from '../text/text';

export type DayHoursRowProps = {
  label: string;
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  start?: string;
  end?: string;
  onStartPress?: () => void;
  onEndPress?: () => void;
  closedLabel?: string;
  startLabel?: string;
  endLabel?: string;
  switchLabel?: string;
  switchDisabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: t.listRow.oneLine,
    paddingVertical: t.space[2],
    paddingHorizontal: t.layout.screenX,
  },
  flush: { paddingHorizontal: 0 },
  day: { minWidth: t.space[6] },
  fill: { flex: 1 },
  times: { flexDirection: 'row', alignItems: 'center', gap: t.space[2] },
  cell: {
    minWidth: t.space[16],
    height: t.controlSize.md,
    paddingHorizontal: t.space[3],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.tile,
  },
}));

export function DayHoursRow({
  label,
  open,
  onOpenChange,
  start,
  end,
  onStartPress,
  onEndPress,
  closedLabel = '휴무',
  startLabel = '시작',
  endLabel = '종료',
  switchLabel = '영업',
  switchDisabled = false,
  style,
}: DayHoursRowProps) {
  const t = useTheme();
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  useRowEdge(t.space[1]);
  const cell = (side: string, time: string, onPress?: () => void) => (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={`${label} ${side} ${time}`}
      disabled={!onPress}
      feedback="small"
      onPress={onPress}
      style={s.cell}
    >
      <Text variant="bodyLg" tone="title">
        {time}
      </Text>
    </PressableBase>
  );
  return (
    <View style={[s.row, flush && s.flush, style]}>
      <Text tone={open ? 'title' : 'muted'} style={s.day}>
        {label}
      </Text>
      {onOpenChange ? (
        <Switch
          value={open}
          onValueChange={onOpenChange}
          disabled={switchDisabled}
          accessibilityLabel={`${label} ${switchLabel}`}
        />
      ) : null}
      <View style={s.fill} />
      {open && start && end ? (
        <View style={s.times}>
          {cell(startLabel, start, onStartPress)}
          <Text tone="disabled">–</Text>
          {cell(endLabel, end, onEndPress)}
        </View>
      ) : (
        <Text tone="muted">{closedLabel}</Text>
      )}
    </View>
  );
}
