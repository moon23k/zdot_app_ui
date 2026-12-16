import { Text as RNText, View } from 'react-native';
import { Text } from '../../components/text/text';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type RoleSwatch = { key: string; label: string; color: string };

export type RoleTabsProps = {
  items: readonly RoleSwatch[];
  value: string;
  onValueChange: (key: string) => void;
};

export type ToneHeadProps = {
  color: string;
  code: string;
  name: string;
  nameKo: string;
};

export type ToneRowProps = {
  title: string;
  items: readonly { key: string; color: string; label: string }[];
  value: string | null;
  onValueChange: (key: string) => void;
};

const DOT = 44;
const HEAD = 88;
const CHIP = 36;

const useStyles = makeStyles((t) => ({
  tabs: { flexDirection: 'row', justifyContent: 'space-between' },
  tab: { alignItems: 'center', gap: t.space[1], flex: 1 },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.line,
  },
  dotOn: { borderWidth: t.lineWidth.selected, borderColor: t.colors.primary },
  head: { flexDirection: 'row', alignItems: 'center', gap: t.space[4] },
  swatch: { width: HEAD, height: HEAD, borderRadius: t.radius.lg },
  nameKo: {
    ...t.typography.title,
    fontFamily: t.fontFamily,
    color: t.colors.title,
  },
  row: { gap: t.space[2] },
  chips: { flexDirection: 'row', gap: t.space[1] },
  chip: { flex: 1, height: CHIP, borderRadius: t.radius.md },
  chipOn: { borderWidth: t.lineWidth.selected, borderColor: t.colors.primary },
}));

export function RoleTabs({ items, value, onValueChange }: RoleTabsProps) {
  const s = useStyles();
  return (
    <View accessibilityRole="tablist" style={s.tabs}>
      {items.map((item) => {
        const on = item.key === value;
        return (
          <PressableBase
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={item.label}
            feedback="small"
            onPress={() => {
              if (!on) haptic('select');
              onValueChange(item.key);
            }}
            style={s.tab}
          >
            <View
              style={[s.dot, on && s.dotOn, { backgroundColor: item.color }]}
            />
            <Text variant="caption" tone={on ? 'primary' : 'muted'}>
              {item.label}
            </Text>
          </PressableBase>
        );
      })}
    </View>
  );
}

export function ToneHead({ color, code, name, nameKo }: ToneHeadProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={s.head}>
      <View style={[s.swatch, { backgroundColor: color }]} />
      <View>
        <Text variant="caption" tone="muted">
          {code}
        </Text>
        <RNText maxFontSizeMultiplier={t.maxFontScale} style={s.nameKo}>
          {nameKo}
        </RNText>
        <Text variant="micro" tone="muted">
          {name}
        </Text>
      </View>
    </View>
  );
}

export function ToneRow({ title, items, value, onValueChange }: ToneRowProps) {
  const s = useStyles();
  return (
    <View style={s.row}>
      <Text variant="caption" tone="muted">
        {title}
      </Text>
      <View accessibilityRole="radiogroup" style={s.chips}>
        {items.map((item) => {
          const on = item.key === value;
          return (
            <PressableBase
              key={item.key}
              accessibilityRole="radio"
              accessibilityLabel={item.label}
              accessibilityState={{ checked: on }}
              feedback="small"
              onPress={() => {
                if (!on) haptic('select');
                onValueChange(item.key);
              }}
              style={[s.chip, on && s.chipOn, { backgroundColor: item.color }]}
            />
          );
        })}
      </View>
    </View>
  );
}
