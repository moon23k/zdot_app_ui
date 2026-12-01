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
  unit?: string;
  bookedLabel?: string;
  note?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  switchLabel?: string;
  switchDisabled?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

const ROW_Y = 14;
const ROW_X = 18;
const GAP = 14;
const TIME_WIDTH = 62;
const TIME_SIZE = 18;
const TIME_LEADING = 26;
const TIME_TRACKING = -0.3;
const BAR = 5;
const BAR_TOP = 7;
const NOTE_TOP = 5;

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: GAP,
    paddingVertical: ROW_Y,
    paddingHorizontal: ROW_X,
  },
  flush: { paddingHorizontal: 0 },
  time: {
    width: TIME_WIDTH,
    fontSize: TIME_SIZE,
    lineHeight: TIME_LEADING,
    letterSpacing: TIME_TRACKING,
    fontWeight: '500',
    color: t.colors.title,
  },
  timeOff: { color: t.colors.faint },
  body: { flex: 1, minWidth: 0 },
  booked: { ...t.typography.body, color: t.colors.title },
  capacity: { color: t.colors.faint },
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
  note: {
    ...t.typography.eyebrow,
    marginTop: NOTE_TOP,
    fontWeight: '400',
    color: t.colors.faint,
  },
}));

export function SlotRow({
  time,
  booked,
  capacity,
  unit = '명',
  bookedLabel,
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
      accessibilityLabel={`${time}, ${now}${unit} 예약, 정원 ${max}${unit}`}
      feedback="row"
      onPress={onPress}
      style={[s.row, flush && s.flush, style]}
    >
      <Text numberOfLines={1} style={[s.time, !open && s.timeOff]}>
        {time}
      </Text>
      <View style={s.body}>
        <Text numberOfLines={1} style={s.booked}>
          {bookedLabel ?? `${now}${unit} 예약`}
          <Text style={s.capacity}>{` / ${max}${unit}`}</Text>
        </Text>
        <View style={s.track}>
          <View
            style={[s.fill, !open && s.fillOff, { width: `${ratio * 100}%` }]}
          />
        </View>
        {note ? <Text style={s.note}>{note}</Text> : null}
      </View>
      {onOpenChange ? (
        <Switch
          value={open}
          onValueChange={onOpenChange}
          disabled={switchDisabled}
          accessibilityLabel={`${time} ${switchLabel}`}
        />
      ) : null}
    </PressableBase>
  );
}
