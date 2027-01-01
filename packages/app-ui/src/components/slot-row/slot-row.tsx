import { useContext } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { FlushRowContext, useRowEdge } from '../../internal/flush-row';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Switch } from '../switch/switch';
import { Text } from '../text/text';

export type SlotRowProps = {
  time: string;
  booked: number;
  capacity: number;
  note?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  switchLabel?: string;
  switchDisabled?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

const UNIT = '명';
const TIME_WIDTH = 62;
const TIME_TRACKING = -0.3;
const BAR = 5;
const BAR_TOP = 7;
const NOTE_TOP = 5;

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingVertical: t.layout.rowY,
    paddingHorizontal: t.layout.screenX,
  },
  flush: { paddingHorizontal: 0 },
  time: { width: TIME_WIDTH, letterSpacing: TIME_TRACKING },
  body: { flex: 1, minWidth: 0 },
  track: {
    height: BAR,
    marginTop: BAR_TOP,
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
  note: { marginTop: NOTE_TOP },
  end: { width: t.switchSize.md.width },
}));

export function SlotRow({
  time,
  booked,
  capacity,
  note,
  open = true,
  onOpenChange,
  switchLabel = '판매',
  switchDisabled = false,
  onPress,
  style,
}: SlotRowProps) {
  const t = useTheme();
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  useRowEdge(t.space[1]);
  const max = Math.max(0, capacity);
  const now = Math.min(Math.max(0, booked), max);
  const ratio = max > 0 ? now / max : 0;
  return (
    <PressableBase
      accessibilityRole={onPress ? 'button' : undefined}
      accessible={!!onPress}
      accessibilityLabel={`${time}, ${now}${UNIT} 예약, 정원 ${max}${UNIT}`}
      feedback="row"
      onPress={onPress}
      style={[s.row, flush && s.flush, style]}
    >
      <Text
        numberOfLines={1}
        variant="question"
        tone={open ? 'title' : 'disabled'}
        weight="medium"
        style={s.time}
      >
        {time}
      </Text>
      <View style={s.body}>
        <Text numberOfLines={1} tone="title">
          {String(now)}
          <Text tone="muted">{` / ${max}${UNIT}`}</Text>
        </Text>
        <View style={s.track}>
          <View
            style={[s.fill, !open && s.fillOff, { width: `${ratio * 100}%` }]}
          />
        </View>
        {note ? (
          <Text variant="eyebrow" tone="muted" weight="regular" style={s.note}>
            {note}
          </Text>
        ) : null}
      </View>
      <View style={s.end}>
        {onOpenChange ? (
          <Switch
            value={open}
            onValueChange={onOpenChange}
            disabled={switchDisabled}
            accessibilityLabel={`${time} ${switchLabel}`}
          />
        ) : null}
      </View>
    </PressableBase>
  );
}
