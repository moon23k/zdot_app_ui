import { View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronGlyph } from '../../internal/glyphs';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { useSelectMarker } from '../../internal/select-marker';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type WeekStripDay<T extends string> = {
  value: T;
  weekday: string;
  day: string | number;
  marked?: boolean;
  count?: number;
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
const MARK = 5;
const COUNT_BOTTOM = 2;
const HEAD_BOTTOM = 10;

const useStyles = makeStyles((t) => ({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: HEAD_BOTTOM,
  },
  title: { flex: 1 },
  arrow: {
    width: t.buttonSize.sm,
    height: t.buttonSize.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  back: { transform: [{ rotate: '180deg' }] },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  cell: {
    width: CELL,
    alignItems: 'center',
    paddingTop: CELL_TOP,
    paddingBottom: CELL_BOTTOM,
    borderRadius: CELL_RADIUS,
    borderWidth: t.lineWidth.focus,
    borderColor: 'transparent',
  },
  counted: { paddingBottom: COUNT_BOTTOM },
  date: { alignItems: 'center', gap: t.space[1] },
  weekday: { letterSpacing: 0 },
  mark: {
    width: MARK,
    height: MARK,
    marginTop: t.space[1],
    borderRadius: MARK / 2,
  },
  count: { minHeight: t.typography.eyebrow.lineHeight, letterSpacing: 0 },
  marked: { backgroundColor: t.colors.primaryEdge },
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
  const pick = useSelectMarker();
  const arrows = onPrev || onNext;
  const counted = days.some((day) => day.count !== undefined);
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
                touchHeight={t.buttonSize.sm}
                feedback="small"
                disabled={!onPrev}
                onPress={onPrev}
                style={s.arrow}
              >
                <View style={s.back}>
                  <ChevronGlyph size={t.iconSize.md} color={t.icon.default} />
                </View>
              </PressableBase>
              <PressableBase
                accessibilityRole="button"
                accessibilityLabel={nextLabel}
                touchHeight={t.buttonSize.sm}
                feedback="small"
                disabled={!onNext}
                onPress={onNext}
                style={s.arrow}
              >
                <ChevronGlyph size={t.iconSize.md} color={t.icon.default} />
              </PressableBase>
            </>
          ) : null}
        </View>
      ) : null}
      <View accessibilityRole="radiogroup" style={s.days}>
        {days.map((day) => {
          const selected = day.value === value;
          const count = day.count ?? 0;
          const name = day.accessibilityLabel ?? `${day.weekday} ${day.day}`;
          return (
            <PressableBase
              key={day.value}
              accessibilityRole="radio"
              accessibilityState={{ selected, disabled: !!day.disabled }}
              accessibilityLabel={
                counted && count > 0 ? `${name}, ${count}건` : name
              }
              feedback="small"
              disabled={day.disabled}
              disabledStyle={{}}
              onPress={() => {
                if (selected) return;
                haptic('select');
                onValueChange(day.value);
              }}
              style={[s.cell, counted && s.counted, selected && pick.on]}
            >
              <View style={s.date}>
                <Text
                  allowFontScaling={false}
                  variant="caption"
                  tone={selected ? 'primary' : 'muted'}
                  style={s.weekday}
                >
                  {day.weekday}
                </Text>
                <Text
                  allowFontScaling={false}
                  variant="callout"
                  weight="medium"
                  tone={
                    selected ? 'primary' : day.disabled ? 'disabled' : 'title'
                  }
                >
                  {String(day.day)}
                </Text>
              </View>
              {counted ? (
                <Text
                  testID="week-strip-count"
                  allowFontScaling={false}
                  variant="eyebrow"
                  tone={selected ? 'primary' : 'muted'}
                  style={s.count}
                >
                  {count > 0 ? String(count) : ''}
                </Text>
              ) : (
                <View style={[s.mark, day.marked && s.marked]} />
              )}
            </PressableBase>
          );
        })}
      </View>
    </View>
  );
}
