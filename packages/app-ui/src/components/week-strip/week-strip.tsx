import {
  Text as RNText,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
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
const HEAD_BOTTOM = 10;
const SOFT = 0.78;

const useStyles = makeStyles((t) => ({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: HEAD_BOTTOM,
  },
  title: { flex: 1 },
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
  weekday: { letterSpacing: 0 },
  weekdayOn: { opacity: SOFT },
  day: {
    fontFamily: t.fontFamily,
    fontSize: DAY_SIZE,
    lineHeight: DAY_LEADING,
    fontWeight: t.weight.medium,
    color: t.colors.title,
  },
  dayOn: { color: t.colors.primaryForeground },
  dayOff: { color: t.colors.disabledForeground },
  mark: { width: MARK, height: MARK, borderRadius: MARK / 2 },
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
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            tone="title"
            weight="medium"
            style={s.title}
          >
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
                  <ChevronGlyph size={ARROW} color={t.icon.default} />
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
                <ChevronGlyph size={ARROW} color={t.icon.default} />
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
                variant="caption"
                tone={selected ? 'onPrimary' : 'muted'}
                style={[s.weekday, selected && s.weekdayOn]}
              >
                {day.weekday}
              </Text>
              <RNText
                allowFontScaling={false}
                style={[
                  s.day,
                  selected && s.dayOn,
                  day.disabled && !selected && s.dayOff,
                ]}
              >
                {String(day.day)}
              </RNText>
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
