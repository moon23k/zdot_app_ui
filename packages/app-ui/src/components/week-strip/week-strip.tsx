import { View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronGlyph } from '../../internal/glyphs';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type WeekStripDay<T extends string> = {
  value: T;
  weekday: string;
  day: string | number;
  marked?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
};

export type WeekStripProps<T extends string> = {
  title?: string;
  days: readonly WeekStripDay<T>[];
  value: T | null;
  onValueChange: (value: T) => void;
  onPrev?: () => void;
  onNext?: () => void;
  prevLabel?: string;
  nextLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const CELL = 42;
const CELL_TOP = 8;
const CELL_BOTTOM = 9;
const CELL_RADIUS = 14;
const DAY_SIZE = 16;
const DAY_LEADING = 22;
const MARK = 5;
const ARROW = 18;
const ARROW_BOX = 32;
const HEAD_X = 4;
const HEAD_BOTTOM = 10;
const SOFT = 0.78;

const useStyles = makeStyles((t) => ({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: HEAD_X,
    paddingBottom: HEAD_BOTTOM,
  },
  title: {
    ...t.typography.body,
    flex: 1,
    fontWeight: '600',
    color: t.colors.title,
  },
  arrow: {
    width: ARROW_BOX,
    height: ARROW_BOX,
    alignItems: 'center',
    justifyContent: 'center',
  },
  back: { transform: [{ rotate: '180deg' }] },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  cell: {
    width: CELL,
    alignItems: 'center',
    gap: t.space[1],
    paddingTop: CELL_TOP,
    paddingBottom: CELL_BOTTOM,
    borderRadius: CELL_RADIUS,
  },
  on: { backgroundColor: t.colors.primary },
  weekday: {
    ...t.typography.caption,
    letterSpacing: 0,
    color: t.colors.faint,
  },
  weekdayOn: { color: t.colors.primaryForeground, opacity: SOFT },
  day: {
    fontSize: DAY_SIZE,
    lineHeight: DAY_LEADING,
    fontWeight: '500',
    color: t.colors.title,
  },
  dayOn: { fontWeight: '600', color: t.colors.primaryForeground },
  dayOff: { color: t.colors.disabledForeground },
  mark: { width: MARK, height: MARK, borderRadius: t.radius.full },
  marked: { backgroundColor: t.colors.primaryEdge },
  markedOn: { backgroundColor: t.colors.primaryForeground },
}));

export function WeekStrip<T extends string>({
  title,
  days,
  value,
  onValueChange,
  onPrev,
  onNext,
  prevLabel = '이전 주',
  nextLabel = '다음 주',
  style,
}: WeekStripProps<T>) {
  const t = useTheme();
  const s = useStyles();
  const arrows = onPrev || onNext;
  return (
    <View style={style}>
      {title || arrows ? (
        <View style={s.head}>
          <Text accessibilityRole="header" numberOfLines={1} style={s.title}>
            {title ?? ''}
          </Text>
          {arrows ? (
            <>
              <PressableBase
                accessibilityRole="button"
                accessibilityLabel={prevLabel}
                touchHeight={ARROW_BOX}
                feedback="small"
                disabled={!onPrev}
                onPress={onPrev}
                style={s.arrow}
              >
                <View style={s.back}>
                  <ChevronGlyph size={ARROW} color={t.colors.faint} />
                </View>
              </PressableBase>
              <PressableBase
                accessibilityRole="button"
                accessibilityLabel={nextLabel}
                touchHeight={ARROW_BOX}
                feedback="small"
                disabled={!onNext}
                onPress={onNext}
                style={s.arrow}
              >
                <ChevronGlyph size={ARROW} color={t.colors.faint} />
              </PressableBase>
            </>
          ) : null}
        </View>
      ) : null}
      <View accessibilityRole="radiogroup" style={s.days}>
        {days.map((day) => {
          const selected = day.value === value;
          return (
            <PressableBase
              key={day.value}
              accessibilityRole="radio"
              accessibilityState={{ selected, disabled: !!day.disabled }}
              accessibilityLabel={
                day.accessibilityLabel ?? `${day.weekday} ${day.day}`
              }
              feedback="small"
              disabled={day.disabled}
              disabledStyle={{}}
              onPress={() => {
                if (selected) return;
                haptic('select');
                onValueChange(day.value);
              }}
              style={[s.cell, selected && s.on]}
            >
              <Text
                allowFontScaling={false}
                style={[s.weekday, selected && s.weekdayOn]}
              >
                {day.weekday}
              </Text>
              <Text
                allowFontScaling={false}
                style={[
                  s.day,
                  selected && s.dayOn,
                  day.disabled && !selected && s.dayOff,
                ]}
              >
                {String(day.day)}
              </Text>
              <View
                style={[
                  s.mark,
                  day.marked && (selected ? s.markedOn : s.marked),
                ]}
              />
            </PressableBase>
          );
        })}
      </View>
    </View>
  );
}
