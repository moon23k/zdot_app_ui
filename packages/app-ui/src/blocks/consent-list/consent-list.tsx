import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '../../components/text/text';
import Animated from 'react-native-reanimated';
import { DrawnCheck } from '../../internal/drawn-check';
import { CheckGlyph } from '../../internal/glyphs';
import { LeadSlot } from '../../internal/lead-slot';
import { FILL_FROM, usePop } from '../../internal/motion';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type ConsentItem = {
  key: string;
  label: string;
  required: boolean;
  checked: boolean;
  onView?: () => void;
};

export type ConsentListProps = {
  items: readonly ConsentItem[];
  onChange: (key: string, checked: boolean) => void;
  onChangeAll: (checked: boolean) => void;
  allLabel?: string;
  viewLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[4] },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    minHeight: t.iconSize.md,
  },
  label: { flex: 1 },
  circle: {
    width: t.iconSize.md,
    height: t.iconSize.md,
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.focus,
    borderColor: t.colors.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleOn: {
    backgroundColor: t.colors.primary,
    borderColor: t.colors.primary,
  },
  plain: { width: t.iconSize.md, alignItems: 'center' },
  view: { textDecorationLine: 'underline' },
}));

export function ConsentList({
  items,
  onChange,
  onChangeAll,
  allLabel = '약관 전체 동의',
  viewLabel = '보기',
  style,
}: ConsentListProps) {
  const t = useTheme();
  const s = useStyles();
  const ordered = [
    ...items.filter((i) => i.required),
    ...items.filter((i) => !i.required),
  ];
  const all = items.every((i) => i.checked);
  const pop = usePop(all, FILL_FROM);
  return (
    <View style={[s.root, style]}>
      <PressableBase
        feedback="row"
        accessibilityRole="checkbox"
        accessibilityState={{ checked: all }}
        onPress={() => onChangeAll(!all)}
        touchHeight={t.iconSize.md}
        style={s.row}
      >
        <LeadSlot variant="bodyLg">
          <Animated.View style={[s.circle, all && s.circleOn, pop]}>
            <DrawnCheck
              on={all}
              color={t.colors.primaryForeground}
              size={t.iconSize.sm}
            />
          </Animated.View>
        </LeadSlot>
        <Text variant="bodyLg" weight="medium" style={s.label}>
          {allLabel}
        </Text>
      </PressableBase>
      {ordered.map((item) => {
        const label = `${item.required ? '[필수]' : '[선택]'} ${item.label}`;
        return (
          <PressableBase
            feedback="row"
            key={item.key}
            accessibilityRole="checkbox"
            accessibilityLabel={label}
            accessibilityState={{ checked: item.checked }}
            onPress={() => onChange(item.key, !item.checked)}
            touchHeight={t.iconSize.md}
            style={s.row}
          >
            <LeadSlot style={s.plain}>
              <CheckGlyph
                color={item.checked ? t.colors.primary : t.colors.input}
                size={t.iconSize.md}
              />
            </LeadSlot>
            <Text style={s.label}>{label}</Text>
            {item.onView ? (
              <PressableBase
                onPress={item.onView}
                accessibilityRole="button"
                accessibilityLabel={`${item.label} ${viewLabel}`}
              >
                <Text variant="label" tone="muted" style={s.view}>
                  {viewLabel}
                </Text>
              </PressableBase>
            ) : null}
          </PressableBase>
        );
      })}
    </View>
  );
}
